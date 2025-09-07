// js/audio.js
// WebAudio helper (conserve le feeling du MVP)
export const Audio = (() => {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  let master = ctx.createGain();
  master.gain.value = 0.2;
  master.connect(ctx.destination);

  function beep({freq=440, dur=0.08, type='sine', vol=0.18}={}) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, ctx.currentTime);
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(vol, ctx.currentTime + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    o.connect(g); g.connect(master);
    o.start(); o.stop(ctx.currentTime + dur + 0.02);
  }

  function whoosh(){ // fire breath
    const o = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const g = ctx.createGain();
    o.type='sawtooth'; o2.type='triangle';
    o.frequency.value = 60; o2.frequency.value = 63;
    g.gain.value = 0.0001;
    o.connect(g); o2.connect(g); g.connect(master);
    g.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.12);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.9);
    o.start(); o2.start(); o.stop(ctx.currentTime + 1.0); o2.stop(ctx.currentTime + 1.0);
  }

  return { ctx, beep, whoosh };
})();