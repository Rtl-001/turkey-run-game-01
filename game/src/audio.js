// Tiny synthesized sound effects with WebAudio. No audio files, no network.
// Sound starts only after the first user gesture, as browsers require.

export function makeAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type = "square", gain = 0.05, slideTo = null) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    const now = ac.currentTime;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(now);
    osc.stop(now + dur);
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    corn() { tone(880, 0.09, "square", 0.04, 1320); },
    dash() { tone(300, 0.12, "sawtooth", 0.03, 620); },
    hurt() { tone(220, 0.18, "sawtooth", 0.06, 90); },
    throwKnife() { tone(1200, 0.08, "triangle", 0.03, 500); },
    win() { tone(523, 0.14); setTimeout(() => tone(659, 0.14), 110); setTimeout(() => tone(784, 0.22), 220); },
    lose() { tone(392, 0.2, "triangle", 0.05, 196); },
  };
}
