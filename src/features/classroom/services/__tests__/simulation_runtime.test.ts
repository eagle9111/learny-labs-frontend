import { describe, expect, it, vi } from 'vitest';
import { runInNewContext } from 'node:vm';
import { simulationRuntime } from '../../components/SimulationRenderer/services/simulation-runtime';
import { simulationHostRuntime } from '../../components/SimulationRenderer/services/simulation-worker';

function runtime() {
  const listeners = new Map<string, (event: { source: object; data: object }) => void>();
  const frames = new Map<number, (time: number) => void>();
  let nextId = 0;
  const paints: string[] = [];
  const ctx = { fillStyle: '', setTransform: vi.fn(), clearRect: vi.fn(), fillRect: vi.fn(function(this: {fillStyle: string}) { paints.push(this.fillStyle); }), save: vi.fn(), restore: vi.fn(), fillText: vi.fn(), beginPath: vi.fn(), moveTo: vi.fn(), lineTo: vi.fn(), stroke: vi.fn(), fill: vi.fn(), roundRect: vi.fn() };
  const canvas = { width: 0, height: 0, getContext: () => ctx };
  const parent = { postMessage: vi.fn() };
  const globals = {
    innerWidth: 360, innerHeight: 360, devicePixelRatio: 2,
    document: { getElementById: () => canvas, createElement: () => ({getContext: () => ({drawImage: vi.fn(), getImageData: () => ({data: ctx.fillText.mock.calls.length ? [255,255,255,255,0,0,0,255] : [255,255,255,255,255,255,255,255]})})}) }, parent,
    addEventListener: (name: string, callback: (event: { source: object; data: object }) => void) => listeners.set(name, callback),
    requestAnimationFrame: (callback: (time: number) => void) => { frames.set(++nextId, callback); return nextId; },
    cancelAnimationFrame: (id: number) => frames.delete(id),
    state: {} as {
      steps: number; inits: number; dt: number; width: number; speed: number;
      index: number;
      lesson?: {phase: string; metrics?: Record<string, number>; total?: number; complete: boolean};
      entity?: {x: number; v: number; color: string};
      updates?: number;
    },
  };
  const context = { ...globals, window: globals };
  runInNewContext(simulationRuntime, context);
  return {
    ctx, canvas, parent, globals, frames, paints,
    resize(width: number, height: number) {
      context.innerWidth = width; context.innerHeight = height;
      globals.innerWidth = width; globals.innerHeight = height;
      listeners.get('resize')?.({source: parent, data: {}});
    },
    send(data: object, source: object = parent) { listeners.get('message')?.({ source, data }); },
    frame(time: number) {
      const entry = frames.entries().next().value;
      if (entry) { frames.delete(entry[0]); entry[1](time); }
    },
  };
}

const statefulCode = `
function init(params,state) { state.inits=(state.inits || 0)+1; state.steps=0; }
function onAction(action,params,state) { if(action==='step')state.steps++; }
function draw(ctx,width,height,time,params,dt) {
  state.speed=params.speed; state.width=width; state.dt=dt;
  ctx.fillText(String(state.steps),width/2,height/2);
}`;

describe('simulation runtime behavior', () => {
  it('reports animation capability instead of offering inert playback for a static model', () => {
    const sim = runtime();
    sim.send({type:'INIT',code:'function draw(){ctx.fillText("Static model",20,20);}',isPlaying:false});
    expect(sim.parent.postMessage).toHaveBeenCalledWith({type:'SIM_RUNNING',hasAnimation:false}, '*');
    sim.send({type:'INIT',code:'function update(dt,p,s){s.x=(s.x||0)+dt;} function draw(){ctx.fillText("Moving",20,20);}',isPlaying:false});
    expect(sim.parent.postMessage).toHaveBeenCalledWith({type:'SIM_RUNNING',hasAnimation:true}, '*');
  });

  it('reports initialization failures instead of exposing a partially initialized model', () => {
    const sim = runtime();
    sim.send({type:'INIT',code:'function init(){throw new Error("Missing initial state");} function draw(){ctx.fillText("Incomplete",20,20);}',isPlaying:false});
    expect(sim.parent.postMessage).toHaveBeenCalledWith({type:'SIM_ERROR',message:'Missing initial state'}, '*');
    expect(sim.parent.postMessage).not.toHaveBeenCalledWith(expect.objectContaining({type:'SIM_RUNNING'}), '*');
    expect(sim.frames.size).toBe(0);
  });

  it('initializes visual state before play, advances continuous model, pauses, updates parameters and resets', () => {
    const sim = runtime();
    const dynamicCode = `
function init(params, state) {
  state.entity = { x: 2, v: params.speed || 2, color: '#ef4444' };
  state.updates = 0;
}
function onParamsChange(params, state) {
  state.entity.v = params.speed;
}
function update(dt, params, state) {
  state.entity.x += state.entity.v * dt;
  state.updates++;
}
function draw(ctx, width, height, time, params, dt) {
  ctx.fillStyle = state.entity.color;
  ctx.fillRect(state.entity.x, height / 2, 20, 20);
  ctx.fillText('pos=' + state.entity.x, 20, 20);
}`;
    sim.send({type:'INIT', code: dynamicCode, params:{speed: 2}, isPlaying:false});
    expect(sim.paints).toContain('#ef4444');
    expect(sim.parent.postMessage).toHaveBeenCalledWith(expect.objectContaining({type:'SIM_RUNNING'}), '*');
    expect(sim.globals.state.entity?.x).toBe(2);
    expect(sim.frames.size).toBe(0);

    sim.send({type:'SET_PLAYING', isPlaying:true});
    for(let i=0; i<=40; i++) sim.frame(i*50);
    expect(sim.globals.state.updates).toBeGreaterThan(0);
    const advancedX = sim.globals.state.entity?.x ?? 0;
    expect(advancedX).toBeGreaterThan(2);

    sim.send({type:'SET_PLAYING', isPlaying:false});
    sim.frame(9000);
    expect(sim.globals.state.entity?.x).toBe(advancedX);

    sim.send({type:'UPDATE_PARAMS', params:{speed: 5}});
    expect(sim.globals.state.entity?.v).toBe(5);

    sim.send({type:'RESET', code: dynamicCode, params:{speed: 2}, isPlaying:false});
    expect(sim.globals.state.entity?.x).toBe(2);
    expect(sim.globals.state.updates).toBe(0);
  });

  it('passes state and numeric dt to a seven-argument draw with a default dt', () => {
    const sim = runtime();
    sim.send({type:'INIT',code:'function draw(ctx,width,height,time,params,state,dt=0){state.dt=dt;ctx.fillText("car",20,20);}',isPlaying:true});
    sim.frame(1000); sim.frame(1016);
    expect(sim.globals.state.dt).toBeCloseTo(.016);
    expect(sim.parent.postMessage).not.toHaveBeenCalledWith(expect.objectContaining({type:'SIM_ERROR'}),'*');
  });
  it('autoplays legacy action-only code slowly, pauses, and resets cleanly', () => {
    const sim=runtime();
    const code=`function init(p,s){s.steps=0;} function onAction(action,p,s){if(action==='next_step')s.steps++;} function draw(){ctx.fillText(String(state.steps),20,20);}`;
    sim.send({type:'INIT',code,stepAction:'next_step',params:{speed:1},isPlaying:false});
    sim.send({type:'SET_PLAYING',isPlaying:true});
    for(let i=0;i<=30;i++)sim.frame(i*50);
    expect(sim.globals.state.steps).toBe(0);
    for(let i=31;i<=40;i++)sim.frame(i*50);
    expect(sim.globals.state.steps).toBe(1);
    sim.send({type:'SET_PLAYING',isPlaying:false});
    expect(sim.frames.size).toBe(0);
    sim.send({type:'ACTION',action:'next_step'});
    expect(sim.globals.state.steps).toBe(2);
    sim.send({type:'RESET',code,stepAction:'next_step',params:{speed:1},isPlaying:false});
    expect(sim.globals.state.steps).toBe(0);
    expect(sim.frames.size).toBe(0);
  });

  it('honors explicit step playback, speed, and completion without a second clock', () => {
    const sim=runtime();
    const code=`const playback={mode:'steps',action:'step'}; function init(p,s){s.steps=0;} function onAction(action,p,s){if(action==='step'){s.steps++;s.lesson={phase:'Step',explanation:String(s.steps),metrics:{},complete:s.steps===2};}} function draw(ctx,w,h,time,p,dt){ctx.fillText(String(state.steps),20,20);}`;
    sim.send({type:'INIT',code,params:{speed:2},isPlaying:true});
    for(let i=0;i<=19;i++)sim.frame(i*50);
    expect(sim.globals.state.steps).toBe(1);
    for(let i=20;i<=40;i++)sim.frame(i*50);
    expect(sim.globals.state.steps).toBe(2);
    expect(sim.frames.size).toBe(0);
    expect(sim.parent.postMessage).toHaveBeenCalledWith({type:'SIM_COMPLETE'},'*');
  });

  it('does not host-step continuous animations even if they expose a step action', () => {
    const sim=runtime();
    sim.send({type:'INIT',code:statefulCode,stepAction:'step',params:{speed:1},isPlaying:true});
    for(let i=0;i<=80;i++)sim.frame(i*50);
    expect(sim.globals.state.steps).toBe(0);
    expect(sim.globals.state.dt).toBeCloseTo(.05);
  });

  it('waits for usable layout before validating a paused simulation and then renders', () => {
    const sim = runtime();
    sim.resize(0, 0);
    sim.send({type:'INIT', code:statefulCode, params:{speed:1}, isPlaying:false});
    for (let i=0; i<95; i++) sim.frame(i*16);
    expect(sim.parent.postMessage).not.toHaveBeenCalledWith(expect.objectContaining({type:'SIM_ERROR'}), '*');
    expect(sim.parent.postMessage).not.toHaveBeenCalledWith(expect.objectContaining({type:'SIM_RUNNING'}), '*');
    sim.resize(360, 260);
    expect(sim.parent.postMessage).toHaveBeenCalledWith(expect.objectContaining({type:'SIM_RUNNING'}), '*');
    expect(sim.globals.state.dt).toBe(0);
    expect(sim.frames.size).toBe(0);
  });

  it('never publishes lesson controls for a genuinely blank paused canvas', () => {
    const sim = runtime();
    sim.send({type:'INIT', code:`function draw(){state.lesson={phase:'Ready',explanation:'Incomplete',metrics:{}};}`, isPlaying:false});
    for (let i=0; i<95; i++) sim.frame(i*16);
    expect(sim.parent.postMessage).not.toHaveBeenCalledWith(expect.objectContaining({type:'SIM_LESSON_STATE'}), '*');
    expect(sim.parent.postMessage).toHaveBeenCalledWith(expect.objectContaining({type:'SIM_ERROR'}), '*');
    expect(sim.frames.size).toBe(0);
  });
  it('preserves state and initialization when sliders change and steps are clicked', () => {
    const sim=runtime();
    sim.send({type:'INIT',code:statefulCode,params:{speed:1},isPlaying:false});
    sim.send({type:'ACTION',action:'step'});
    sim.send({type:'UPDATE_PARAMS',params:{speed:8}});
    expect(sim.globals.state.steps).toBe(1);
    expect(sim.globals.state.speed).toBe(8);
    expect(sim.globals.state.inits).toBe(1);
    sim.send({type:'ACTION',action:'step'});
    expect(sim.globals.state.steps).toBe(2);
    expect(sim.frames.size).toBe(0);
  });
  it('uses elapsed seconds and preserves time when paused', () => {
    const sim=runtime();
    sim.send({type:'INIT',code:statefulCode,params:{speed:1}});
    sim.frame(1000); sim.frame(1016);
    expect(sim.globals.state.dt).toBeCloseTo(0.016);
    sim.send({type:'SET_PLAYING',isPlaying:false});
    expect(sim.globals.state.dt).toBe(0);
    expect(sim.frames.size).toBe(0);
  });
  it('updates captured parameters without replacing their object and resizes captured dimensions', () => {
    const sim=runtime();
    sim.send({type:'INIT',code:`function draw(){ state.speed=params.speed; state.width=width; ctx.fillText('model',width/2,height/2); }`,params:{speed:1},isPlaying:false});
    sim.send({type:'UPDATE_PARAMS',params:{speed:4}});
    expect(sim.globals.state.speed).toBe(4);
    // Window-level dimension changes are picked up on the next draw.
    sim.send({type:'RESET',code:statefulCode,params:{speed:4},isPlaying:false});
    expect(sim.globals.state.width).toBe(360);
    expect(sim.canvas.width).toBe(720);
  });
  it('reports syntax and execution failures, stops scheduling, and accepts a corrected payload', () => {
    const sim=runtime();
    sim.send({type:'INIT',code:'function draw( {'});
    expect(sim.parent.postMessage).toHaveBeenCalledWith(expect.objectContaining({type:'SIM_ERROR'}),'*');
    expect(sim.frames.size).toBe(0);
    sim.send({type:'INIT',code:'function draw(){throw new Error("broken model");}'});
    expect(sim.parent.postMessage).toHaveBeenCalledWith(expect.objectContaining({type:'SIM_ERROR',message:'broken model'}),'*');
    expect(sim.frames.size).toBe(0);
    sim.send({type:'INIT',code:statefulCode,params:{speed:1}});
    expect(sim.parent.postMessage).toHaveBeenCalledWith(expect.objectContaining({type:'SIM_RUNNING'}),'*');
  });
  it('rejects code that runs without producing visible output', () => {
    const sim=runtime();
    sim.send({type:'INIT',code:'function draw(){state.x=1;}'});
    for(let i=0;i<95;i++)sim.frame(i*16);
    expect(sim.parent.postMessage).not.toHaveBeenCalledWith(expect.objectContaining({type:'SIM_RUNNING'}),'*');
    expect(sim.parent.postMessage).toHaveBeenCalledWith(expect.objectContaining({type:'SIM_ERROR',message:expect.stringContaining('blank canvas')}),'*');
    expect(sim.frames.size).toBe(0);
  });
  it('ignores messages from a different window', () => {
    const sim=runtime();
    sim.send({type:'INIT',code:statefulCode},{});
    expect(sim.ctx.fillText).not.toHaveBeenCalled();
  });
});

const stepLessonCode = `
function init(params, state) {
  state.index = 0;
  state.steps = [
    { phase: 'Phase A' },
    { phase: 'Phase B' },
    { phase: 'Phase C' },
  ];
  updateLesson(state);
}
function updateLesson(state) {
  const cur = state.steps[state.index] || state.steps[0];
  state.lesson = {
    phase: cur.phase,
    total: state.steps.length - 1,
    complete: state.index >= state.steps.length - 1,
  };
}
function onAction(action, params, state) {
  if (action === 'step') {
    state.index = Math.min(state.index + 1, state.steps.length - 1);
  } else if (action === 'reset') {
    state.index = 0;
  }
  updateLesson(state);
}
function onParamsChange(params, state) {
  if (typeof params.progress === 'number') {
    state.index = Math.min(Math.max(0, params.progress), state.steps.length - 1);
    updateLesson(state);
  }
}
function draw(ctx, width, height, time, params, dt) {
  ctx.fillText(state.lesson.phase, 20, 20);
}`;

describe('guided interactive simulation lesson lifecycle', () => {
  it('forwards lesson state and completion across the worker and iframe bridge', () => {
    let worker: {onmessage?: (event: {data: object}) => void} = {};
    class TestWorker {
      postMessage = vi.fn();
      terminate = vi.fn();
      constructor() { registerWorker(this); }
      onmessage?: (event: {data: object}) => void;
    }
    const registerWorker = (instance: TestWorker) => { worker = instance; };
    const parent = {postMessage: vi.fn()};
    runInNewContext(simulationHostRuntime, {
      window: {Worker: TestWorker}, Worker: TestWorker,
      HTMLCanvasElement: {prototype: {transferControlToOffscreen: vi.fn()}},
      document: {getElementById: () => ({replaceWith: vi.fn()}), createElement: () => ({transferControlToOffscreen: () => ({})})},
      parent, performance: {now: () => 0},
      URL: {createObjectURL: () => 'worker-url', revokeObjectURL: vi.fn()}, Blob: class {},
      addEventListener: vi.fn(), setInterval: vi.fn(), innerWidth: 360, innerHeight: 300, devicePixelRatio: 1,
    });
    const lesson = {phase: 'Phase A', explanation: 'Starting step', metrics: {Swaps: 0}};
    worker.onmessage?.({data: {type: 'SIM_LESSON_STATE', lesson}});
    worker.onmessage?.({data: {type: 'SIM_COMPLETE'}});
    worker.onmessage?.({data: {type: 'SIM_RUNNING', hasAnimation: false}});
    expect(parent.postMessage).toHaveBeenCalledWith({type: 'SIM_RUNNING', hasAnimation: false}, '*');
    expect(parent.postMessage).toHaveBeenCalledWith({type: 'SIM_LESSON_STATE', lesson}, '*');
    expect(parent.postMessage).toHaveBeenCalledWith({type: 'SIM_COMPLETE'}, '*');
  });
  it('queues early initialization until the worker is ready and repeats a missed handshake', () => {
    const listeners: Record<string, (event: {source: object, data: object}) => void> = {};
    let tick = () => {};
    let worker!: {postMessage: ReturnType<typeof vi.fn>, onmessage?: (event: {data: object}) => void};
    class TestWorker {
      postMessage = vi.fn(); terminate = vi.fn();
      constructor() { registerWorker(this); }
      onmessage?: (event: {data: object}) => void;
    }
    const registerWorker = (instance: TestWorker) => { worker = instance; };
    const parent = {postMessage: vi.fn()};
    runInNewContext(simulationHostRuntime, {
      window:{Worker:TestWorker}, Worker:TestWorker,
      HTMLCanvasElement:{prototype:{transferControlToOffscreen:vi.fn()}},
      document:{getElementById:()=>({replaceWith:vi.fn()}),createElement:()=>({transferControlToOffscreen:()=>({})})},
      parent, performance:{now:()=>0}, URL:{createObjectURL:()=>'',revokeObjectURL:vi.fn()}, Blob:class {},
      addEventListener:(name: string, callback: typeof listeners[string])=>{listeners[name]=callback;},
      setInterval:(callback:()=>void)=>{tick=callback;},innerWidth:600,innerHeight:300,devicePixelRatio:1,
    });
    worker.onmessage?.({data:{type:'SIM_IFRAME_READY'}});
    parent.postMessage.mockClear(); tick();
    expect(parent.postMessage).toHaveBeenCalledWith({type:'SIM_IFRAME_READY'},'*');
    // Restart after an error; INIT is queued behind the new worker's setup.
    const staleWorker = worker;
    worker.onmessage?.({data:{type:'SIM_ERROR',message:'failed'}});
    listeners.message({source:parent,data:{type:'INIT',code:'saved code'}});
    parent.postMessage.mockClear();
    staleWorker.onmessage?.({data:{type:'SIM_ERROR',message:'late error from old worker'}});
    expect(parent.postMessage).not.toHaveBeenCalled();
    expect(worker.postMessage).not.toHaveBeenCalledWith({type:'INIT',code:'saved code'});
    worker.onmessage?.({data:{type:'SIM_IFRAME_READY'}});
    expect(worker.postMessage).toHaveBeenCalledWith({type:'INIT',code:'saved code'});
    parent.postMessage.mockClear(); tick();
    expect(parent.postMessage).not.toHaveBeenCalledWith({type:'SIM_IFRAME_READY'},'*');
  });

  it('maintains lesson phase progression and freezes on pause', () => {
    const sim = runtime();
    sim.send({type: 'INIT', code: stepLessonCode, params: {progress: 0, speed: 1}, isPlaying: false});
    expect(sim.globals.state.index).toBe(0);
    expect(sim.globals.state.lesson?.phase).toBe('Phase A');
    expect(sim.frames.size).toBe(0);

    sim.send({type: 'ACTION', action: 'step'});
    expect(sim.globals.state.index).toBe(1);
    expect(sim.globals.state.lesson?.phase).toBe('Phase B');

    sim.send({type: 'SET_PLAYING', isPlaying: false});
    sim.frame(9000);
    expect(sim.globals.state.index).toBe(1);
  });

  it('dispatches step actions and supports seeking through progress params', () => {
    const sim = runtime();
    sim.send({type: 'INIT', code: stepLessonCode, params: {progress: 0}, isPlaying: false});
    sim.send({type: 'ACTION', action: 'step'});
    expect(sim.globals.state.index).toBe(1);

    sim.send({type: 'UPDATE_PARAMS', params: {progress: 0}});
    expect(sim.globals.state.index).toBe(0);
    expect(sim.globals.state.lesson?.phase).toBe('Phase A');
  });

  it('detects lesson completion, posts SIM_COMPLETE and resets baseline cleanly', () => {
    const sim = runtime();
    sim.send({type: 'INIT', code: stepLessonCode, params: {progress: 0}, isPlaying: true});
    sim.send({type: 'UPDATE_PARAMS', params: {progress: 2}});
    expect(sim.globals.state.lesson?.complete).toBe(true);
    expect(sim.frames.size).toBe(0);
    expect(sim.parent.postMessage).toHaveBeenCalledWith({type: 'SIM_COMPLETE'}, '*');

    sim.send({type: 'ACTION', action: 'reset'});
    expect(sim.globals.state.index).toBe(0);
    expect(sim.globals.state.lesson?.complete).toBe(false);
  });
});
