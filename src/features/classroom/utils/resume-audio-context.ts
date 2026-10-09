// Safari may leave resume() pending until another user gesture. Bound the wait
// so permission/UI flows can recover instead of hanging indefinitely.
export function resumeAudioContext(context: AudioContext): Promise<boolean> {
  if (context.state === 'running') return Promise.resolve(true);
  if (context.state === 'closed') return Promise.resolve(false);
  let resume: Promise<void>;
  try { resume = context.resume(); } catch { return Promise.resolve(false); }
  return new Promise(resolve => {
    const timer = setTimeout(() => resolve(false), 3000);
    resume.then(() => { clearTimeout(timer); resolve(context.state === 'running'); },
      () => { clearTimeout(timer); resolve(false); });
  });
}
