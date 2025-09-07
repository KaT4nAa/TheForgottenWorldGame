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

  // --- Nouveaux effets audio ---
  function click() {
    beep({ freq: 320, dur: 0.045, vol: 0.13, type: 'square' });
  }
  function success() {
    beep({ freq: 660, dur: 0.09, vol: 0.18, type: 'triangle' });
    setTimeout(() => beep({ freq: 880, dur: 0.07, vol: 0.13, type: 'triangle' }), 60);
  }
  function error() {
    beep({ freq: 180, dur: 0.13, vol: 0.18, type: 'sawtooth' });
    setTimeout(() => beep({ freq: 120, dur: 0.09, vol: 0.13, type: 'sawtooth' }), 60);
  }
  function notification() {
    beep({ freq: 520, dur: 0.07, vol: 0.15, type: 'sine' });
    setTimeout(() => beep({ freq: 390, dur: 0.06, vol: 0.11, type: 'sine' }), 50);
  }
  function ambiance() {
    // Simple bruit de fond doux (vent léger)
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.value = 38 + Math.random() * 4;
    g.gain.value = 0.04;
    o.connect(g); g.connect(master);
    o.start();
    o.stop(ctx.currentTime + 2.5);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.5);
  }
  function uiOpen() {
    beep({ freq: 420, dur: 0.07, vol: 0.14, type: 'triangle' });
    setTimeout(() => beep({ freq: 540, dur: 0.06, vol: 0.10, type: 'triangle' }), 40);
  }
  function uiClose() {
    beep({ freq: 540, dur: 0.06, vol: 0.10, type: 'triangle' });
    setTimeout(() => beep({ freq: 420, dur: 0.07, vol: 0.14, type: 'triangle' }), 40);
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

  function setVolume(vol) {
    master.gain.value = Math.max(0, Math.min(1, vol));
  }
  window.setGameVolume = setVolume;
  return {
    ctx, beep, whoosh, setVolume,
    click, success, error, notification, ambiance, uiOpen, uiClose
  };
})();