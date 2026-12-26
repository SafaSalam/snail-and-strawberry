// Every sound is made on the spot from sine waves and a little noise, so there are no audio files.
function createSounds(open = () => new AudioContext()) {
  let ctx, rest, lastWind = -1, noise;
  const STEPS = [0, 2, 4, 7, 9], pitch = (n) => 262 * 2 ** (Math.floor(n / 5) + STEPS[n % 5] / 12);
  const tone = (at, f, vol, len, to = f) => { const o = ctx.createOscillator(), v = ctx.createGain(); o.frequency.setValueAtTime(f, at); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, at + len * 0.6); v.gain.setValueAtTime(0, at); v.gain.linearRampToValueAtTime(vol, at + 0.008); v.gain.exponentialRampToValueAtTime(0.0001, at + len); o.connect(v).connect(ctx.destination); o.start(at); o.stop(at + len + 0.02); };
  // A tapped glass: one clear note with two thin, short overtones.
  const glass = (at, f, vol, len) => { tone(at, f, vol, len); tone(at, f * 2.76, vol * 0.22, len * 0.45); tone(at, f * 5.4, vol * 0.06, len * 0.2); };
  const rustle = (at, f, vol, len) => {
    if (!noise) { noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), v = ctx.createGain(); s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 1.2; v.gain.setValueAtTime(0, at); v.gain.linearRampToValueAtTime(vol, at + len * 0.2); v.gain.exponentialRampToValueAtTime(0.0001, at + len); s.connect(b).connect(v).connect(ctx.destination); s.start(at, Math.random() * 0.5); s.stop(at + len + 0.02);
  };
  const SOUNDS = {
    wind: (at, notch) => glass(at, pitch(Math.floor(notch * 0.55)), 0.07, 0.5), // higher for more time
    nap: (at) => { tone(at, 523, 0.08, 0.45, 392); tone(at + 0.2, 392, 0.08, 0.8, 262); },
    wake: (at) => { glass(at, 392, 0.07, 0.4); glass(at + 0.11, 587, 0.07, 0.6); },
    poke: (at) => tone(at, 210, 0.13, 0.2, 340),
    open: (at) => { rustle(at, 2400, 0.08, 0.3); glass(at + 0.05, 659, 0.05, 0.5); },
    close: (at) => { rustle(at, 1500, 0.08, 0.25); glass(at + 0.03, 494, 0.05, 0.4); },
    bite: (at) => { rustle(at, 1100, 0.22, 0.09); rustle(at + 0.07, 1900, 0.13, 0.07); },
    arrive: (at) => [523, 659, 784, 1047, 1319].forEach((f, i) => glass(at + i * 0.16, f, 0.1, 2)),
  };
  return {
    names: Object.keys(SOUNDS), muted: false,
    play(name, value = 0) {
      if (this.muted) return; ctx = ctx || open();
      if (name === 'wind') { const now = performance.now(); if (lastWind > 0 && now - lastWind < 50) return; lastWind = now; }
      if (ctx.state === 'suspended') ctx.resume();
      SOUNDS[name](ctx.currentTime + 0.01, value);
      clearTimeout(rest); rest = setTimeout(() => ctx.suspend(), 4000); // let the sound card sleep while the user works
    },
  };
}
