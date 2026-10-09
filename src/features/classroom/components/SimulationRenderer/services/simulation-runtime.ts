/** Canvas runtime runs only inside an opaque-origin iframe. No subject-specific behavior. */
export const simulationRuntime = String.raw`
(() => {
  const workerMode = typeof document === 'undefined';
  const canvas = workerMode ? self.canvas : document.getElementById('simCanvas');
  const ctx = canvas.getContext('2d');
  const probe = workerMode ? new OffscreenCanvas(96,96) : document.createElement('canvas');
  probe.width = 96; probe.height = 96;
  const probeCtx = probe.getContext('2d', { willReadFrequently: true });
  if (!workerMode) {
    const originalGetId = document.getElementById.bind(document);
    document.getElementById = id => id === 'canvas' ? canvas : originalGetId(id);
  }
  let params = {}, state = {}, activeScope = null, proceduralFn = null;
  let code = '', time = 0, playing = true, frameId = null, lastTimestamp = null;
  let readyReported = false, failed = false;
  let blankFrames = 0;
  let lastLesson = '';
  let stepAction = '', stepElapsed = 0, hostStepped = false, hasAnimation = false;
  const send = (type, extra = {}) => workerMode ? self.postMessage({ type, ...extra }) : parent.postMessage({ type, ...extra }, '*');
  function fail(error) {
    failed = true;
    playing = false;
    if (frameId !== null) cancelAnimationFrame(frameId);
    frameId = null;
    send('SIM_ERROR', { message: error instanceof Error ? error.message : String(error) });
  }
  function dimensions() {
    const width = Math.max(1, innerWidth), height = Math.max(1, innerHeight);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    }
    state.width = width; state.height = height; state.w = width; state.h = height;
    Object.assign(workerMode ? self : window, { canvas, ctx, width, height, w: width, h: height, time, params, state });
    syncParams();
    return { width, height, dpr };
  }
  function syncParams() {
    if (params && typeof params === 'object') {
      const target = workerMode ? self : window;
      for (const [k, v] of Object.entries(params)) {
        target[k] = v;
        const camel = k.replace(/[-_\s]+(.)?/g, (_, c) => (c ? c.toUpperCase() : ''));
        const snake = k.replace(/([a-z])([A-Z])/g, '$1_$2').toLowerCase().replace(/[-\s]+/g, '_');
        target[camel] = v;
        target[snake] = v;
        params[camel] = v;
        params[snake] = v;
      }
    }
  }
  function compile() {
    for (const k of Object.keys(state)) delete state[k];
    activeScope = null; proceduralFn = null; failed = false; readyReported = false;
    blankFrames = 0;
    lastLesson = ''; stepElapsed = 0; hostStepped = false;
    const { width, height } = dimensions();
    if (!code.trim()) throw new Error('No executable simulation was provided.');
    const candidates = ['draw','loop','render','animate','update','frame','drawFrame','step','tick','paint','run','main'];
    const drawExport = candidates.map(name => 'typeof ' + name + ' === "function" ? ' + name + ' : ').join('') + 'null';
    const exports = 'return {state: typeof simState === "object" && simState !== null ? simState : (typeof model === "object" && model !== null ? model : (typeof state === "object" ? state : null)), playback: typeof playback === "object" ? playback : null, draw: ' + drawExport + ', update: typeof update === "function" ? update : null, init: typeof init === "function" ? init : typeof setup === "function" ? setup : null, onAction: typeof onAction === "function" ? onAction : null, onParamsChange: typeof onParamsChange === "function" ? onParamsChange : null, onResize: typeof onResize === "function" ? onResize : null, sync: (W,H,T,D) => {width=W; height=H; w=W; h=H; time=T; dt=D;}}';
    const hasStateDecl = /(?:^|[;\n\r])\s*(?:const|let|var)\s+state\b/.test(code);
    // Function-based simulations set up once; procedural legacy code runs per frame.
    if (new RegExp('\\b(?:function\\s+(?:' + candidates.join('|') + ')|(?:const|let|var)\\s+(?:' + candidates.join('|') + ')\\s*=)').test(code)) {
      if (hasStateDecl) {
        activeScope = new Function('ctx','canvas','params','width','height',
          code + '\n' + exports)(ctx,canvas,params,width,height);
      } else {
        activeScope = new Function('ctx','canvas','params','state','width','height',
          code + '\n' + exports)(ctx,canvas,params,state,width,height);
      }
      if (!activeScope.draw) throw new Error('Define draw(ctx, width, height, time, params, dt).');
      const signature = activeScope.draw.toString().match(/^[^(]*\(([^)]*)\)/);
      const drawArgs = signature ? signature[1].split(',').map(arg => arg.trim().split('=')[0].trim()) : [];
      const isDtArg = (arg) => /^dt$/i.test(arg);
      const isStateArg = (arg) => /^(?:state|s|model|simState)$/i.test(arg);

      if (drawArgs.length >= 8) {
        activeScope.drawMode = 'legacy8';
      } else if (drawArgs.length === 7) {
        if (isStateArg(drawArgs[5])) {
          activeScope.drawMode = 'stateDt';
        } else if (isStateArg(drawArgs[6])) {
          activeScope.drawMode = 'dtState';
        } else {
          activeScope.drawMode = 'stateDt';
        }
      } else if (drawArgs.length === 6) {
        if (isStateArg(drawArgs[5]) || !isDtArg(drawArgs[5])) {
          activeScope.drawMode = 'stateOnly';
        } else {
          activeScope.drawMode = 'dtOnly';
        }
      } else {
        activeScope.drawMode = 'standard';
      }

      state.width = width; state.height = height; state.w = width; state.h = height;
      if (activeScope.state && typeof activeScope.state === 'object' && activeScope.state !== state) {
        Object.assign(state, activeScope.state);
        activeScope.state.width = width;
        activeScope.state.height = height;
        activeScope.state.w = width;
        activeScope.state.h = height;
      }
      if (activeScope.init) {
        try {
          activeScope.init(params, state);
          if (activeScope.state && typeof activeScope.state === 'object' && activeScope.state !== state) {
            Object.assign(state, activeScope.state);
            Object.assign(activeScope.state, state);
          }
        } catch (initErr) {
          console.warn('[SimulationRuntime] init warning:', initErr);
        }
      }
      // Explicit model contract wins. Legacy action-only models need the host to
      // invoke their step action; continuous dt/time models retain their own clock.
      const playback = activeScope.playback;
      if (playback && playback.mode === 'steps') stepAction = playback.action || stepAction || 'step';
      const drawBody = activeScope.draw.toString().slice(activeScope.draw.toString().indexOf('{') + 1);
      hostStepped = playback ? playback.mode === 'steps' : !!stepAction && !activeScope.update && !/\b(?:dt|time)\b/.test(drawBody);
      const hasUpdate = typeof activeScope.update === 'function';
      const usesTime = /\b(?:Math\.\w+\([^)]*\b(?:time|dt)\b|\b(?:time|dt)\s*[\*\/+\-%<>]|[\*\/+\-%<>=]\s*(?:time|dt)\b|\bstate\.time\b|\btime\s*\*|\bdt\s*\*)/.test(drawBody);
      hasAnimation = Boolean(hasUpdate || hostStepped || Boolean(stepAction) || usesTime);

    } else {
      state.width = width; state.height = height; state.w = width; state.h = height;
      const wrapped = code +
        '\n;if(typeof loop==="function")loop(ctx,width,height,time,params,canvas,state,dt);' +
        'else if(typeof draw==="function")draw(ctx,width,height,time,params,canvas,state,dt);' +
        'else if(typeof render==="function")render(ctx,width,height,time,params,canvas,state,dt);';
      if (hasStateDecl) {
        proceduralFn = new Function('ctx','width','height','time','params','canvas','_unused_state','dt', wrapped);
      } else {
        proceduralFn = new Function('ctx','width','height','time','params','canvas','state','dt', wrapped);
      }
      const usesTime = /\b(?:Math\.\w+\([^)]*\b(?:time|dt)\b|\b(?:time|dt)\s*[\*\/+\-%<>]|[\*\/+\-%<>=]\s*(?:time|dt)\b|\bstate\.time\b|\btime\s*\*|\bdt\s*\*)/.test(code);
      hasAnimation = usesTime;
    }
  }
  function runAction(action) {
    params[action + '_count']=(params[action + '_count'] || 0)+1;
    params[action + '_triggered']=true;
    params[action]=true;
    if (activeScope && activeScope.onAction) return activeScope.onAction(action,params,state);
  }
  function hasVisibleOutput() {
    probeCtx.drawImage(canvas,0,0,96,96);
    const pixels = probeCtx.getImageData(0,0,96,96).data;
    for (let i=4; i<pixels.length; i+=4) {
      if (Math.abs(pixels[i]-pixels[0])+Math.abs(pixels[i+1]-pixels[1])+Math.abs(pixels[i+2]-pixels[2]) > 24) return true;
    }
    return false;
  }
  function renderFrame(timestamp) {
    frameId = null;
    if (failed) return;
    // The iframe can receive INIT before its card has a usable layout. Wait for
    // dimensions instead of interpreting a 1px/offscreen first paint as bad code.
    if (innerWidth < 32 || innerHeight < 32) {
      lastTimestamp = null;
      frameId = requestAnimationFrame(renderFrame);
      return;
    }
    const dt = playing && lastTimestamp !== null && timestamp !== undefined
      ? Math.min(Math.max((timestamp-lastTimestamp)/1000,0),0.05) : 0;
    lastTimestamp = playing && timestamp !== undefined ? timestamp : null;
    time += dt;
    const { width, height, dpr } = dimensions();
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,width,height);
    ctx.fillStyle='#ffffff'; ctx.fillRect(0,0,width,height);
    ctx.fillStyle='#0f172a'; ctx.strokeStyle='#475569'; ctx.font='13px system-ui';
    ctx.save();
    try {
      if (hostStepped && playing && readyReported) {
        const speed = Number(params.speed);
        stepElapsed += dt * (Number.isFinite(speed) && speed > 0 ? Math.min(speed, 2) : 1);
        if (stepElapsed >= 1.8) {
          stepElapsed -= 1.8;
          if (runAction(stepAction) === false || state.complete === true || state.done === true) {
            playing = false; lastTimestamp = null; send('SIM_COMPLETE');
          }
        }
      }
      if (activeScope) {
        activeScope.sync(width,height,time,dt);
        state.width = width; state.height = height; state.w = width; state.h = height; state.time = time; state.params = params;
        if (activeScope.state && typeof activeScope.state === 'object' && activeScope.state !== state) {
          Object.assign(state, activeScope.state);
        }
        if (playing && dt > 0 && activeScope.update && activeScope.update !== activeScope.draw) {
          activeScope.update(dt,params,state);
          if (activeScope.state && typeof activeScope.state === 'object' && activeScope.state !== state) {
            Object.assign(activeScope.state, state);
            Object.assign(state, activeScope.state);
          }
        }
        switch (activeScope.drawMode) {
          case 'stateOnly':
            activeScope.draw(ctx,width,height,time,params,state);
            break;
          case 'stateDt':
            activeScope.draw(ctx,width,height,time,params,state,dt);
            break;
          case 'dtState':
            activeScope.draw(ctx,width,height,time,params,dt,state);
            break;
          case 'legacy8':
            activeScope.draw(ctx,width,height,time,params,canvas,state,dt);
            break;
          default:
            activeScope.draw(ctx,width,height,time,params,dt);
            break;
        }
      } else if (proceduralFn) proceduralFn(ctx,width,height,time,params,canvas,state,dt);
      if (!readyReported) {
        blankFrames++;
        if (hasVisibleOutput()) { readyReported=true; send('SIM_RUNNING'); }
        else if (blankFrames >= 90) throw new Error('The code produced a blank canvas. Draw the model and labels before reporting success.');
      }
      if (readyReported && state.lesson && typeof state.lesson === 'object') {
        const lesson = state.lesson;
        const snapshot = JSON.stringify(lesson);
        if (snapshot !== lastLesson) {
          lastLesson = snapshot;
          send('SIM_LESSON_STATE', { lesson });
        }
        if (lesson.complete === true && playing) {
          playing = false;
          lastTimestamp = null;
          send('SIM_COMPLETE');
        }
      }
    } catch (error) { fail(error); }
    finally { ctx.restore(); }
    if ((playing || !readyReported) && !failed) frameId=requestAnimationFrame(renderFrame);
  }
  function paint() {
    if (frameId !== null) cancelAnimationFrame(frameId);
    frameId=null; renderFrame();
  }
  addEventListener('resize', () => {
    try {
      const {width,height}=dimensions();
      if (activeScope && activeScope.onResize) activeScope.onResize(width,height);
      paint();
    } catch(error) { fail(error); }
  });
  addEventListener('message', event => {
    if (!workerMode && event.source !== parent) return;
    const msg=event.data;
    if (!msg || typeof msg !== 'object') return;
    try {
      if (msg.type === 'SIM_PING') {
        send('SIM_PONG');
      } else if (msg.type === 'SIM_RESIZE') {
        self.innerWidth=msg.width; self.innerHeight=msg.height; self.devicePixelRatio=msg.dpr;
        const {width,height}=dimensions();
        if (activeScope && activeScope.onResize) activeScope.onResize(width,height);
        paint();
      } else if (msg.type === 'INIT' || msg.type === 'RESET') {
        code=(msg.code || '').replace(/\n\s*if \(typeof (loop|draw|render) === "function"\) \1\(ctx, width, height, time, params, canvas, state, dt\);\s*$/, ''); params={...msg.params}; time=0; lastTimestamp=null;
        playing=msg.isPlaying !== false; stepAction=msg.stepAction || '';
        compile(); paint();
      } else if (msg.type === 'UPDATE_PARAMS') {
        Object.assign(params,msg.params || {});
        syncParams();
        if (activeScope && activeScope.onParamsChange) activeScope.onParamsChange(params,state);
        paint();
      } else if (msg.type === 'ACTION') {
        Object.assign(params,msg.params || {});
        syncParams();
        const isPlayAct = /^(?:play|start)/i.test(msg.action);
        const isResetAct = /^(?:reset|restart|clear)/i.test(msg.action);
        if (isPlayAct) {
          playing = true;
          if (state) {
            state.playing = true; state.isPlaying = true; state.paused = false;
            if (state.phase === 'idle') state.phase = 'running';
          }
          if (activeScope && activeScope.state && activeScope.state !== state) {
            activeScope.state.playing = true; activeScope.state.isPlaying = true; activeScope.state.paused = false;
            if (activeScope.state.phase === 'idle') activeScope.state.phase = 'running';
          }
        } else if (isResetAct) {
          playing = false; time = 0; lastTimestamp = null; stepElapsed = 0;
          if (state) {
            state.playing = false; state.isPlaying = false; state.paused = false; state.finished = false;
            if (state.phase) state.phase = 'idle';
          }
          if (activeScope && activeScope.state && activeScope.state !== state) {
            activeScope.state.playing = false; activeScope.state.isPlaying = false; activeScope.state.paused = false; activeScope.state.finished = false;
            if (activeScope.state.phase) activeScope.state.phase = 'idle';
          }
          if (activeScope && activeScope.init) {
            try {
              state.width = width; state.height = height; state.w = width; state.h = height;
              activeScope.init(params, state);
              if (activeScope.state && activeScope.state !== state) {
                Object.assign(state, activeScope.state);
                Object.assign(activeScope.state, state);
              }
            } catch(e){}
          }
        } else {
          stepElapsed = 0;
        }
        runAction(msg.action);
        paint();
      } else if (msg.type === 'SET_PLAYING') {
        playing = !!msg.isPlaying;
        lastTimestamp = null;
        if (state) {
          state.playing = playing;
          state.isPlaying = playing;
          state.paused = !playing;
          if (playing && state.phase === 'idle') state.phase = 'running';
        }
        if (activeScope && activeScope.state && activeScope.state !== state) {
          activeScope.state.playing = playing;
          activeScope.state.isPlaying = playing;
          activeScope.state.paused = !playing;
          if (playing && activeScope.state.phase === 'idle') activeScope.state.phase = 'running';
        }
        for (const k of Object.keys(params)) {
          if (/^(?:play|start)/i.test(k)) {
            params[k] = playing;
            params[k + '_triggered'] = playing;
          }
        }
        if (activeScope && activeScope.onAction) {
          try { activeScope.onAction(playing ? 'play' : 'pause', params, state); } catch(e){}
        }
        paint();
      }
    } catch(error) { fail(error); }
  });
  send('SIM_IFRAME_READY');
})();
`;
