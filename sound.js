/* All effects are synthesised with WebAudio, so there are no audio files to load. */
window.SFX = (() => {
  let ac, out, noise, muted = false;
  function unlock() {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    if (!ac) {
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
      ac = new C(); out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state !== 'running') ac.resume();
  }
  const ok = () => ac && !muted && ac.state === 'running';
  function env(vol, dur, at) {
    const g = ac.createGain(), t = ac.currentTime + at;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(.02, dur / 3));
    g.gain.exponentialRampToValueAtTime(.0001, t + dur); g.connect(out); return g;
  }
  function tone(f0, f1, dur, vol, type = 'sine', at = 0) {
    if (!ok()) return; const o = ac.createOscillator(), t = ac.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    o.connect(env(vol, dur, at)); o.start(t); o.stop(t + dur + .02);
  }
  function air(f0, f1, dur, vol, q = 1.2, at = 0) {
    if (!ok()) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), t = ac.currentTime + at;
    s.buffer = noise; s.loop = true; f.type = 'bandpass'; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    s.connect(f); f.connect(env(vol, dur, at)); s.start(t); s.stop(t + dur + .02);
  }
  return {
    unlock,
    toggle() { muted = !muted; return muted; },
    letter(i = 0) { tone(320 + i * 45, 640 + i * 60, .11, .16, 'triangle'); air(2500, 5000, .09, .12); },
    shine() { air(1500, 9000, .8, .22, 3); [1320, 1760, 2640].forEach((f, i) => tone(f, f, .5, .06, 'sine', .1 + i * .09)); },
    whoosh() { air(300, 2600, .38, .45); },
    swipe() { air(700, 2800, .2, .3); tone(520, 300, .09, .08); },
    pop() { tone(260, 720, .14, .3); },
    tick() { tone(1900, 1500, .035, .12, 'square'); },
    ding() { tone(1568, 1568, .45, .14); tone(2349, 2349, .35, .07, 'sine', .04); },
    type() { air(3000, 3500, .035, .25, 4); },
    open() { air(250, 3200, .4, .4); tone(130, 60, .3, .4); },
    close() { air(2800, 250, .3, .35); }
  };
})();
