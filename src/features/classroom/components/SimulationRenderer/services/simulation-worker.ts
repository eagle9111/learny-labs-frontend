import { simulationPaletteRuntime } from './simulation-theme';
import { simulationRuntime } from './simulation-runtime';

// Generated model code never executes on the page/iframe's UI thread. A stuck worker
// can be terminated by the host even when generated code never returns from a loop.
const workerRuntime = String.raw`
self.addEventListener('message', function setup(event) {
  if (event.data?.type !== 'SIM_SETUP') return;
  self.removeEventListener('message', setup);
  self.canvas = event.data.canvas;
  self.innerWidth = event.data.width;
  self.innerHeight = event.data.height;
  self.devicePixelRatio = event.data.dpr;
  self.requestAnimationFrame = callback => setTimeout(() => callback(performance.now()), 1000/30);
  self.cancelAnimationFrame = clearTimeout;
  ${simulationPaletteRuntime}
  ${simulationRuntime}
});`;

export const simulationHostRuntime = String.raw`
(() => {
  let worker = null, lastResponse = performance.now(), failed = false, workerReady = false, initialized = false, pending = [], lastWidth = -1, lastHeight = -1;
  const send = (type, extra = {}) => parent.postMessage({type, ...extra}, '*');
  function fail(message) {
    failed = true;
    if (worker) worker.terminate();
    worker = null;
    send('SIM_ERROR', {message});
  }
  function syncSize() {
    if (!worker || !workerReady) return;
    if (innerWidth !== lastWidth || innerHeight !== lastHeight) {
      lastWidth = innerWidth; lastHeight = innerHeight;
      worker.postMessage({type:'SIM_RESIZE',width:innerWidth,height:innerHeight,dpr:devicePixelRatio || 1});
    }
  }
  function start() {
    if (worker) worker.terminate();
    if (!('Worker' in window) || !HTMLCanvasElement.prototype.transferControlToOffscreen) {
      fail('This browser cannot run isolated canvas simulations. Update the browser and try again.');
      return;
    }
    failed = false;
    workerReady = false;
    lastWidth = -1; lastHeight = -1;
    initialized = false;
    pending = [];
    const previous = document.getElementById('simCanvas');
    const canvas = document.createElement('canvas');
    canvas.id = 'simCanvas';
    previous.replaceWith(canvas);
    const url = URL.createObjectURL(new Blob([${JSON.stringify(workerRuntime)}], {type:'text/javascript'}));
    worker = new Worker(url);
    URL.revokeObjectURL(url);
    const currentWorker = worker;
    worker.onmessage = event => {
      if (worker !== currentWorker) return;
      lastResponse = performance.now();
      const message = event.data;
      if (message?.type === 'SIM_PONG') return;
      if (message?.type === 'SIM_ERROR') { fail(String(message.message || 'Simulation failed.')); return; }
      if (message?.type === 'SIM_IFRAME_READY') {
        workerReady = true;
        syncSize();
        for (const queued of pending) worker.postMessage(queued);
        pending = [];
        if (!initialized) send('SIM_IFRAME_READY');
      }
      if (message?.type === 'SIM_RUNNING') send(message.type, {hasAnimation: message.hasAnimation});
      if (message?.type === 'SIM_LESSON_STATE') send(message.type, {lesson: message.lesson});
      if (message?.type === 'SIM_COMPLETE') send(message.type);
    };
    worker.onerror = event => { if (worker !== currentWorker) return; event.preventDefault(); fail(event.message || 'The simulation worker failed.'); };
    const offscreen = canvas.transferControlToOffscreen();
    lastResponse = performance.now();
    worker.postMessage({type:'SIM_SETUP',canvas:offscreen,width:innerWidth,height:innerHeight,dpr:devicePixelRatio || 1},[offscreen]);
  }
  addEventListener('message', event => {
    if (event.source !== parent || !event.data || typeof event.data !== 'object') return;
    if (!['INIT','RESET','UPDATE_PARAMS','ACTION','SET_PLAYING'].includes(event.data.type)) return;
    try {
      if (!worker && ['INIT','RESET'].includes(event.data.type)) start();
      if (worker) {
        if (['INIT','RESET'].includes(event.data.type)) { lastResponse=performance.now(); initialized=true; }
        if (workerReady) worker.postMessage(event.data);
        else pending.push(event.data);
      }
    } catch (error) { fail(error.message || 'Cannot initialize the simulation.'); }
  });
  addEventListener('resize', syncSize);
  setInterval(() => {
    if (workerReady && !initialized && !failed) send('SIM_IFRAME_READY');
    if (!worker || failed) return;
    syncSize();
    if (document.hidden) { lastResponse=performance.now(); return; }
    if (performance.now()-lastResponse > 4000) {
      fail('The simulation stopped responding and was safely stopped. Its model code needs repair.');
      return;
    }
    worker.postMessage({type:'SIM_PING'});
  },1000);
  addEventListener('visibilitychange', () => { lastResponse=performance.now(); });
  addEventListener('pagehide', () => { if (worker) worker.terminate(); });
  try { start(); } catch(error) { fail(error.message || 'Cannot start the simulation.'); }
})();`;
