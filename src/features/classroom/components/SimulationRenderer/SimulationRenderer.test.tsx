import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { classroomService } from '../../services/classroom.service';
import { SimulationRenderer } from './SimulationRenderer';

vi.mock('../../services/classroom.service', () => ({classroomService: {recordSimulationRuntime: vi.fn(), queueSimulationIntroduction: vi.fn(), updateSimulationObservation: vi.fn(), explainSimulation: vi.fn()}}));
const payload = JSON.stringify({title: 'Bubble sort', code: 'function draw(){ctx.fillText("model",30,30)}', parameters: [{name:'Speed',key:'speed',type:'slider',min:.25,max:2,default:1}]});

function message(iframe: HTMLIFrameElement, data: object) {
  act(() => window.dispatchEvent(new MessageEvent('message', {source:iframe.contentWindow, data})));
}

describe('simulation visibility gate', () => {
  it('uses runtime capability to hide static playback while keeping Reset available', () => {
    const {container} = render(<SimulationRenderer content={payload} />);
    message(container.querySelector('iframe')!, {type:'SIM_RUNNING',hasAnimation:false});
    expect(screen.queryByRole('button', {name:'Play'})).toBeNull();
    expect(screen.getByRole('button', {name:'Reset'})).toBeTruthy();
  });

  afterEach(() => vi.unstubAllGlobals());
  it('routes play, pause and restart action controls through the host', () => {
    const actions = ['play','pause','restart'].map(key => ({name:key,key,type:'action'}));
    const {container} = render(<SimulationRenderer content={JSON.stringify({title:'Cars',code:'function draw(){ctx.fillText("cars",20,20);}',parameters:actions})} />);
    const iframe = container.querySelector('iframe')!;
    const post = vi.spyOn(iframe.contentWindow!, 'postMessage');
    message(iframe, {type:'SIM_IFRAME_READY'});
    message(iframe, {type:'SIM_RUNNING'});
    fireEvent.click(screen.getByRole('button', {name:'play'}));
    expect(post).toHaveBeenCalledWith({type:'SET_PLAYING',isPlaying:true}, '*');
    fireEvent.click(screen.getByRole('button', {name:'pause'}));
    expect(post).toHaveBeenLastCalledWith({type:'SET_PLAYING',isPlaying:false}, '*');
    fireEvent.click(screen.getByRole('button', {name:'restart'}));
    expect(post).toHaveBeenCalledWith(expect.objectContaining({type:'RESET',isPlaying:false}), '*');
  });
  it('shows preparation until a visible frame is confirmed, even if lesson metadata arrives first', () => {
    const {container} = render(<SimulationRenderer content={payload} />);
    const iframe = container.querySelector('iframe')!;
    expect(screen.getByRole('status').textContent).toContain('Preparing');
    expect(screen.queryByRole('slider')).toBeNull();
    expect(screen.queryByRole('button', {name:'Play Simulation'})).toBeNull();
    message(iframe, {type:'SIM_LESSON_STATE',lesson:{phase:'Ready',explanation:'Compare two values',metrics:{}}});
    expect(screen.queryByText('Compare two values')).toBeNull();
    message(iframe, {type:'SIM_RUNNING'});
    expect(screen.queryByRole('status')).toBeNull();
    expect(screen.getByRole('slider')).toBeTruthy();
    expect(screen.getByText('Compare two values')).toBeTruthy();
  });

  it('waits for worker readiness rather than initializing on native iframe load', () => {
    const {container} = render(<SimulationRenderer content={payload} />);
    const iframe = container.querySelector('iframe')!;
    const post = vi.spyOn(iframe.contentWindow!, 'postMessage');
    fireEvent.load(iframe);
    expect(post).not.toHaveBeenCalledWith(expect.objectContaining({type:'INIT'}), '*');
    message(iframe, {type:'SIM_IFRAME_READY'});
    expect(post).toHaveBeenCalledWith(expect.objectContaining({type:'INIT',code:expect.stringContaining('model')}), '*');
  });

  it('opens saved code without starting a tutor conversation', () => {
    vi.clearAllMocks();
    const status = vi.fn();
    const {container} = render(<SimulationRenderer content={payload} itemId="saved-1" tutorEnabled={false} onRuntimeStatus={status} />);
    message(container.querySelector('iframe')!, {type:'SIM_RUNNING'});
    expect(status).toHaveBeenLastCalledWith('running');
    expect(classroomService.queueSimulationIntroduction).not.toHaveBeenCalled();
    expect(classroomService.recordSimulationRuntime).not.toHaveBeenCalled();
    expect(screen.queryByRole('button', {name:'Explain this step'})).toBeNull();
    expect(screen.getByRole('slider')).toBeTruthy();
  });

  it('opens saved HTML simulation payloads through the HTML preview without compiling markup as canvas code', () => {
    const html = JSON.stringify({title:'Wobble Sort Simulator',language:'html',code:'<canvas width="750"></canvas>',js:'window.loaded=true'});
    const {container} = render(<SimulationRenderer content={html} tutorEnabled={false} />);
    expect(container.querySelector('iframe')?.title).toBe('Live Preview');
    expect(screen.getByText('Wobble Sort Simulator')).toBeTruthy();
    expect(container.querySelector('[data-simulation-shell]')).toBeNull();
  });

  it('reports saved HTML readiness from the preview handshake rather than iframe load', () => {
    const status = vi.fn();
    const html = JSON.stringify({title:'Wobble Sort Simulator',language:'html',code:'<canvas></canvas>'});
    const {container} = render(<SimulationRenderer content={html} tutorEnabled={false} onRuntimeStatus={status} />);
    const iframe = container.querySelector('iframe')!;
    fireEvent.load(iframe);
    expect(status).not.toHaveBeenCalledWith('running');
    message(iframe, {type:'HTML_PREVIEW_READY'});
    expect(status).toHaveBeenLastCalledWith('running');
  });

  it('mounts a single mobile simulation in a bottom sheet only after pressing Preview', () => {
    vi.stubGlobal('matchMedia', () => ({matches:true,addEventListener:vi.fn(),removeEventListener:vi.fn()}));
    render(<SimulationRenderer content={payload} />);
    expect(document.querySelector('iframe')).toBeNull();
    act(() => screen.getByRole('button',{name:/Preview simulation/}).click());
    expect(screen.getByRole('dialog',{name:'Bubble sort'})).toBeTruthy();
    expect(document.querySelectorAll('iframe')).toHaveLength(1);
    act(() => screen.getByRole('button',{name:'Close simulation'}).click());
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.querySelector('iframe')).toBeNull();
  });

  it('keeps full views inside their existing dialog rather than nesting a preview', () => {
    vi.stubGlobal('matchMedia', () => ({matches:true,addEventListener:vi.fn(),removeEventListener:vi.fn()}));
    const {container} = render(<SimulationRenderer content={payload} mode="full" />);
    expect(container.querySelector('iframe')).toBeTruthy();
    expect(screen.queryByRole('button',{name:/Preview simulation/})).toBeNull();
  });

  it.each([true, false])('keeps Play and Pause usable in the mobile sheet with sliders=%s', (sliders) => {
    vi.stubGlobal('matchMedia', () => ({matches:true,addEventListener:vi.fn(),removeEventListener:vi.fn()}));
    const content = sliders ? payload : JSON.stringify({title:'Falling objects',code:'function draw(){ctx.fillText("model",30,30)}',parameters:[]});
    render(<SimulationRenderer content={content} />);
    fireEvent.click(screen.getByRole('button', {name:/Preview simulation/}));
    const iframe = document.querySelector('iframe')!;
    const post = vi.spyOn(iframe.contentWindow!, 'postMessage');
    message(iframe, {type:'SIM_IFRAME_READY'});
    message(iframe, {type:'SIM_RUNNING'});
    fireEvent.click(screen.getByRole('button', {name:'Play'}));
    expect(screen.getByRole('button', {name:'Pause'})).toBeTruthy();
    expect(post).toHaveBeenCalledWith(expect.objectContaining({type:'SET_PLAYING',isPlaying:true}), '*');
    fireEvent.click(screen.getByRole('button', {name:'Pause'}));
    expect(screen.getByRole('button', {name:'Play'})).toBeTruthy();
    expect(post).toHaveBeenCalledWith(expect.objectContaining({type:'SET_PLAYING',isPlaying:false}), '*');
    fireEvent.click(screen.getByRole('button', {name:'Close simulation'}));
  });

  it('uses the tutor to explain the visible current step', () => {
    const {container} = render(<SimulationRenderer content={payload} itemId="lesson-1" />);
    message(container.querySelector('iframe')!, {type:'SIM_RUNNING'});
    act(() => screen.getByRole('button', {name:'Explain this step'}).click());
    expect(classroomService.explainSimulation).toHaveBeenCalledWith('Bubble sort', 'lesson-1');
    expect(classroomService.queueSimulationIntroduction).toHaveBeenCalledWith('Bubble sort', '', ['Speed'], 'lesson-1');
  });

  it('keeps failed simulations hidden and retries through preparation on the same iframe', () => {
    const {container} = render(<SimulationRenderer content={payload} />);
    const iframe = container.querySelector('iframe')!;
    message(iframe, {type:'SIM_ERROR',message:'Blank canvas'});
    expect(screen.getByRole('alert').textContent).toContain('couldn’t prepare');
    expect(screen.queryByRole('slider')).toBeNull();
    act(() => screen.getByRole('button',{name:'Retry'}).click());
    expect(screen.getByRole('status').textContent).toContain('Preparing');
    expect(container.querySelector('iframe')).toBe(iframe);
  });

  it('hides Play for static conversion graphs and keeps Reset and parameter controls', () => {
    const conversionGraphPayload = JSON.stringify({
      title: 'Conversion Graph Explorer: Pints to Litres',
      simulation_type: 'math',
      description: 'Interactive conversion graph',
      code: 'function draw(ctx, width, height, time, params){ ctx.beginPath(); ctx.lineTo(width, height * params.ratio); ctx.stroke(); }',
      parameters: [
        { name: 'Conversion Ratio', key: 'ratio', type: 'slider', min: 0.1, max: 3, default: 1.5 },
        { name: 'Show Key Points', key: 'showPoints', type: 'switch', default: false }
      ]
    });
    const { container } = render(<SimulationRenderer content={conversionGraphPayload} mode="full" />);
    const iframe = container.querySelector('iframe')!;
    message(iframe, { type: 'SIM_RUNNING' });

    // Static models have no playback; Reset restores their input defaults.
    expect(screen.queryByRole('button', { name: 'Play' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Play Simulation' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Reset' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Reset Simulation' })).toBeNull();

    // Controls must still be active and visible
    expect(screen.getByRole('slider')).toBeTruthy();
    expect(screen.getByRole('switch')).toBeTruthy();

    // Footer hint should adapt
    expect(screen.getByText('Adjust controls to explore.')).toBeTruthy();
  });
});
