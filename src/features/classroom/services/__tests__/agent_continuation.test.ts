import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { postStreamRequest } from '@/core/apis/api_helpers';
import { audioPlayerService } from '../audio_player.service';
import { classroomService } from '../classroom.service';

vi.mock('@/core/apis/api_helpers', () => ({postStreamRequest: vi.fn(), formatApiUrl: (path: string) => path}));
vi.mock('../audio_player.service', () => ({audioPlayerService: {stopAndClear: vi.fn(), playBase64Audio: vi.fn(), waitForPlaybackToFinish: vi.fn().mockResolvedValue(undefined)}}));
vi.mock('@/core/shared/alert', () => ({showAlert: {error: vi.fn()}}));
vi.mock('@/core/store/tokenBudgetStore', () => ({useTokenBudgetStore: {getState: () => ({fetchBudget: vi.fn().mockResolvedValue(undefined), setBudgetInfo: vi.fn()})}}));

function deferredResponse() {
  let resolve!: (value: Response) => void;
  const promise = new Promise<Response>((done) => {resolve = done;});
  return {promise, resolve};
}
function completedResponse() {
  return new Response(new ReadableStream({start(controller) {
    controller.enqueue(new TextEncoder().encode('data: {"type":"turn_complete"}\n\n'));
    controller.close();
  }}));
}

describe('agent request ownership and browser repair', () => {
  it('sends continue explaining while a detached simulation is generating', async () => {
    vi.mocked(postStreamRequest).mockResolvedValue(completedResponse());
    const initial = new Response(new ReadableStream({start(controller) {
      controller.enqueue(new TextEncoder().encode(
        'data: {"type":"agent_pipeline_log","step":"tool_generation","tool_name":"render_simulation","label":"Building simulation"}\n\n' +
        'data: {"type":"turn_complete"}\n\n'
      ));
      controller.close();
    }}));
    vi.mocked(postStreamRequest).mockResolvedValueOnce(initial);
    await classroomService.sendUserText('Build bubble sort in the background and continue explaining');
    await classroomService.sendUserText('Continue explaining');
    expect(postStreamRequest).toHaveBeenCalledTimes(2);
    expect(vi.mocked(postStreamRequest).mock.calls[1][0]).toBe('/classroom/test-session/chat');
    expect(vi.mocked(postStreamRequest).mock.calls[1][1]).toMatchObject({message: 'Continue explaining'});
  });
  beforeEach(() => {
    vi.clearAllMocks();
    classroomService.initializeLiveSession('test-session');
  });
  afterEach(() => classroomService.cleanup());

  it('does not hijack user chat stream when simulation is ready', async () => {
    const pending = deferredResponse();
    vi.mocked(postStreamRequest).mockReturnValueOnce(pending.promise).mockResolvedValue(completedResponse());
    const work = classroomService.sendUserText('Continue the lesson');
    classroomService.recordSimulationRuntime('Bubble sort', 'running', '', 'lesson-1');
    classroomService.queueSimulationIntroduction('Bubble sort', 'Compare neighbors', ['Next step', 'Speed'], 'lesson-1');
    classroomService.updateSimulationObservation('Bubble sort', 'Compare 5 and 2: swap these neighbors', 'lesson-1');
    pending.resolve(completedResponse());
    await work;
    // Only the user request should have been dispatched to the stream
    expect(postStreamRequest).toHaveBeenCalledTimes(1);
    expect(vi.mocked(postStreamRequest).mock.calls[0][1]).toMatchObject({message: 'Continue the lesson'});
  });

  it('preserves user requests without synthetic interruptions', async () => {
    vi.mocked(postStreamRequest).mockResolvedValue(completedResponse());
    classroomService.interruptCurrentResponse();
    classroomService.recordSimulationRuntime('Model', 'running');
    classroomService.queueSimulationIntroduction('Model', '', ['Next step']);
    await Promise.resolve();
    expect(postStreamRequest).not.toHaveBeenCalled();
    await classroomService.sendUserText('Continue explaining');
    expect(postStreamRequest).toHaveBeenCalledTimes(1);
    expect(vi.mocked(postStreamRequest).mock.calls[0][1]).toMatchObject({message: 'Continue explaining'});
  });

  it('does not send requests after session cleanup', async () => {
    let finishSpeech!: () => void;
    vi.mocked(audioPlayerService.waitForPlaybackToFinish).mockReturnValueOnce(new Promise<void>(resolve => {finishSpeech=resolve;}));
    classroomService.recordSimulationRuntime('Model', 'running');
    classroomService.queueSimulationIntroduction('Model', '', []);
    await Promise.resolve();
    classroomService.cleanup();
    finishSpeech();
    await Promise.resolve(); await Promise.resolve();
    expect(postStreamRequest).not.toHaveBeenCalled();
  });

  it('skips idle pings throughout an active agent request', async () => {
    const pending = deferredResponse();
    vi.mocked(postStreamRequest).mockReturnValueOnce(pending.promise);
    const work = classroomService.sendUserText('Build this model');
    const signal = vi.mocked(postStreamRequest).mock.calls[0][2];
    await classroomService.sendIdlePing();
    expect(postStreamRequest).toHaveBeenCalledTimes(1);
    expect(signal?.aborted).toBe(false);
    pending.resolve(completedResponse());
    await work;
  });

  it('does not let an older idle request clear the newer agent stream', async () => {
    const idle = deferredResponse(), active = deferredResponse();
    vi.mocked(postStreamRequest).mockReturnValueOnce(idle.promise).mockReturnValueOnce(active.promise);
    const ping = classroomService.sendIdlePing();
    const work = classroomService.sendUserText('Continue the requested task');
    idle.resolve(completedResponse());
    await ping;
    expect(classroomService.isAgentWorking()).toBe(true);
    active.resolve(completedResponse());
    await work;
    expect(classroomService.isAgentWorking()).toBe(false);
  });

  it('records simulation runtime failure without interrupting active user chat', async () => {
    const pending = deferredResponse();
    vi.mocked(postStreamRequest).mockReturnValueOnce(pending.promise).mockResolvedValue(completedResponse());
    const work = classroomService.sendUserText('Create an interactive model');
    classroomService.recordSimulationRuntime('Model', 'error', 'The canvas is blank');
    await Promise.resolve();
    expect(postStreamRequest).toHaveBeenCalledTimes(1);
    pending.resolve(completedResponse());
    await work;
    // Runtime errors must NOT inject fake user messages that hijack the chat stream
    expect(postStreamRequest).toHaveBeenCalledTimes(1);
    expect(vi.mocked(postStreamRequest).mock.calls[0][1]).toMatchObject({message: 'Create an interactive model'});
  });
});


describe('automatic simulation repair', () => {
  beforeEach(() => {
    vi.useFakeTimers(); vi.clearAllMocks();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ok: true}));
    classroomService.initializeLiveSession('repair-session');
    vi.mocked(postStreamRequest).mockResolvedValue(completedResponse());
  });
  afterEach(() => {classroomService.cleanup(); vi.useRealTimers(); vi.unstubAllGlobals();});

  it('waits for active work, then sends the browser failure', async () => {
    const pending = deferredResponse();
    vi.mocked(postStreamRequest).mockReturnValueOnce(pending.promise);
    const work = classroomService.sendUserText('Create a simulation');
    classroomService.recordSimulationRuntime('Waves', 'error', 'frequency is undefined');
    await vi.advanceTimersByTimeAsync(1000);
    expect(postStreamRequest).toHaveBeenCalledTimes(1);
    pending.resolve(completedResponse()); await work;
    await vi.advanceTimersByTimeAsync(1000);
    expect(postStreamRequest).toHaveBeenCalledTimes(2);
    expect(vi.mocked(postStreamRequest).mock.calls[1][1]).toMatchObject({
      message: expect.stringContaining('Repair the failed simulation'),
      simulation_feedback: [expect.objectContaining({status: 'error', message: 'frequency is undefined'})],
    });
  });

  it('bounds repairs across replacement ids and cancels work at cleanup', async () => {
    for(let i=0;i<3;i++){
      classroomService.recordSimulationRuntime('Waves','error','bad model','version-'+i);
      await vi.advanceTimersByTimeAsync(1000);
    }
    expect(postStreamRequest).toHaveBeenCalledTimes(2);
    classroomService.recordSimulationRuntime('Other','error','bad model');
    classroomService.cleanup();
    await vi.advanceTimersByTimeAsync(1000);
    expect(postStreamRequest).toHaveBeenCalledTimes(2);
  });

  it('does not regenerate code for an unsupported browser or a recovered simulation', async () => {
    classroomService.recordSimulationRuntime('Waves','error','This browser cannot run isolated canvas simulations. Update the browser and try again.');
    await vi.advanceTimersByTimeAsync(1000);
    expect(postStreamRequest).not.toHaveBeenCalled();
    classroomService.recordSimulationRuntime('Waves','error','bad model');
    classroomService.recordSimulationRuntime('Waves','running');
    await vi.advanceTimersByTimeAsync(1000);
    expect(postStreamRequest).not.toHaveBeenCalled();
  });
});
