// Every sound is made on the spot from sine waves and a little noise, so there are no audio files.
function createSounds(open = () => new AudioContext()) {
  let ctx, rest, noise; const last = {}, GAP = { clink: 22, fill: 24, land: 60 }, any = (a, b) => a + Math.random() * (b - a);
  const tone = (at, f, vol, len, to = f) => { const o = ctx.createOscillator(), v = ctx.createGain(); o.frequency.setValueAtTime(f, at); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, at + len * 0.7); v.gain.setValueAtTime(0, at); v.gain.linearRampToValueAtTime(vol, at + 0.003); v.gain.exponentialRampToValueAtTime(0.0001, at + len); o.connect(v).connect(ctx.destination); o.start(at); o.stop(at + len + 0.02); };
  const puff = (at, f, vol, len, q = 1.2, rise = 0.002) => { if (!noise) { noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), v = ctx.createGain(); s.buffer = noise; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; v.gain.setValueAtTime(0, at); v.gain.linearRampToValueAtTime(vol, at + rise); v.gain.exponentialRampToValueAtTime(0.0001, at + len); s.connect(b).connect(v).connect(ctx.destination); s.start(at, Math.random() * 0.5); s.stop(at + len + 0.02); };
  const bell = (at, f, vol) => { tone(at, f, vol, 1.5); tone(at, f * 2.4, vol * 0.4, 0.8); tone(at, f * 4.1, vol * 0.18, 0.35); };
  const SOUNDS = {
    fill: (at, n) => { puff(at, any(2600, 3400), 0.16, 0.035); tone(at, 620 + Math.min(n, 60) * 9, 0.035, 0.05); }, // a dry tick, higher as the scoop fills
    back: (at) => { puff(at, 2100, 0.14, 0.035); tone(at, 480, 0.035, 0.06, 360); },
    clink: (at, v) => { tone(at, any(2700, 4600), 0.03 * v, 0.06); puff(at, any(4200, 6200), 0.14 * v, 0.025); }, // a kernel on glass
    pop: (at) => { tone(at, any(400, 520), 0.26, 0.12, 95); puff(at, any(900, 1300), 0.55, 0.05, 0.8); puff(at + 0.012, 3200, 0.2, 0.035); },
    land: (at) => { tone(at, any(190, 240), 0.06, 0.07, 120); puff(at, 700, 0.07, 0.04); },
    sizzle: (at) => puff(at, 6500, 0.045, 3.4, 0.7, 0.7),
    on: (at) => { puff(at, 1700, 0.3, 0.025); tone(at, 210, 0.12, 0.09, 330); },
    off: (at) => { puff(at, 1300, 0.3, 0.025); tone(at, 300, 0.12, 0.12, 150); },
    open: (at) => { for (let i = 0; i < 5; i++) puff(at + i * 0.035 + any(0, 0.02), any(2200, 4200), 0.1, 0.05); }, // a paper bag
    close: (at) => { for (let i = 0; i < 3; i++) puff(at + i * 0.04, any(1500, 2600), 0.1, 0.06); },
    ready: (at) => { bell(at, 1318, 0.12); bell(at + 0.24, 1760, 0.12); bell(at + 0.48, 1318, 0.08); },
  };
  return {
    names: Object.keys(SOUNDS), muted: false,
    play(name, value = 1) {
      if (this.muted) return; ctx = ctx || open(); const now = performance.now(); if (GAP[name] && now - (last[name] || -1e9) < GAP[name]) return; last[name] = now;
      if (ctx.state === 'suspended') ctx.resume(); SOUNDS[name](ctx.currentTime + 0.01, value); clearTimeout(rest); rest = setTimeout(() => ctx.suspend(), 5000); // let the sound card sleep while the user works
    },
  };
}
