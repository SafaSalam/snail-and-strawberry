const canvas = document.getElementById('garden'), hint = document.getElementById('hint'), g = canvas.getContext('2d');
const load = () => { try { return JSON.parse(localStorage.getItem('sessions')) || []; } catch { return []; } };

function chime() {
  const a = new AudioContext();
  [523, 659, 784, 1047].forEach((f, i) => { const o = a.createOscillator(), v = a.createGain(), at = a.currentTime + i * 0.17; o.frequency.value = f; o.type = 'triangle'; v.gain.setValueAtTime(0, at); v.gain.linearRampToValueAtTime(0.1, at + 0.02); v.gain.exponentialRampToValueAtTime(0.0001, at + 1.6); o.connect(v).connect(a.destination); o.start(at); o.stop(at + 1.7); });
}

document.fonts.load('25px "Delius Swash Caps"').finally(() => {
  const log = load();
  const garden = createGarden({
    minutes: 120, log, font: '"Delius Swash Caps"', still: matchMedia('(prefers-reduced-motion: reduce)').matches,
    onSession: (minutes) => { log.push({ day: dayKey(new Date()), minutes }); localStorage.setItem('sessions', JSON.stringify(log)); },
    onArrive: () => { chime(); new Notification('The shell is full of light', { body: 'Time for a break.', silent: true }); },
  });
  window.garden = garden;
  const at = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1000, (e.clientY - r.top) / r.height * 660]; };
  canvas.addEventListener('pointerdown', (e) => { if (garden.down(...at(e)) === 'shell') canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { garden.move(...at(e)); canvas.style.cursor = garden.state.held ? 'grabbing' : { shell: 'grab', snail: 'pointer', page: 'pointer', berry: 'pointer' }[garden.hit(...at(e))] || 'default'; });
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => garden.up());
  canvas.addEventListener('keydown', (e) => { const act = { ArrowUp: () => garden.nudge(1), ArrowRight: () => garden.nudge(1), ArrowDown: () => garden.nudge(-1), ArrowLeft: () => garden.nudge(-1), ' ': () => garden.nap(), Enter: () => garden.toggleBook() }[e.key]; if (act) { e.preventDefault(); act(); } });
  window.addEventListener('beforeunload', () => garden.flush());

  // The timer keeps going in the background; a gap this long means the computer slept.
  let last = performance.now();
  const step = () => { const now = performance.now(), dt = (now - last) / 1000; last = now; if (dt < 60) garden.tick(dt); };
  setInterval(step, 1000);
  setInterval(() => { const l = garden.label(); if (canvas.getAttribute('aria-label') !== l) canvas.setAttribute('aria-label', l); }, 500);
  let skip = false;
  const frame = () => { requestAnimationFrame(frame); skip = !skip; if (skip) return; step(); hint.hidden = garden.state.going || garden.state.week || garden.state.held; const w = Math.round(canvas.clientWidth * devicePixelRatio), h = Math.round(canvas.clientHeight * devicePixelRatio); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } g.setTransform(w / 1000, 0, 0, h / 660, 0, 0); garden.draw(g); };
  frame();
});
