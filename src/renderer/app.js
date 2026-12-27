const canvas = document.getElementById('machine'), g = canvas.getContext('2d');
const load = (key, empty) => { try { return JSON.parse(localStorage.getItem(key)) || empty; } catch { return empty; } };

document.fonts.load('25px "Delius Swash Caps"').finally(() => {
  const log = load('sessions', []), kept = load('kettle', {}), sounds = createSounds(), mute = document.getElementById('mute');
  const setMuted = (on) => { sounds.muted = on; if (on) sounds.play('hush'); localStorage.setItem('muted', on ? '1' : ''); mute.setAttribute('aria-pressed', on); mute.title = on ? 'Turn sounds on' : 'Turn sounds off'; };
  setMuted(localStorage.getItem('muted') === '1');
  mute.addEventListener('click', (e) => { setMuted(!sounds.muted); sounds.play('on'); if (e.detail) canvas.focus({ focusVisible: false }); }); // after a mouse click, space works the machine again
  window.addEventListener('keydown', (e) => { if (e.key.toLowerCase() === 'm' && !e.repeat) mute.click(); });
  let hide; window.addEventListener('pointermove', () => { mute.classList.add('near'); clearTimeout(hide); hide = setTimeout(() => mute.classList.remove('near'), 2500); });
  const machine = createMachine({
    kernels: kept.kernels, part: kept.part, log, font: '"Delius Swash Caps"', still: matchMedia('(prefers-reduced-motion: reduce)').matches,
    onPop: (minutes) => { addMinutes(log, dayKey(new Date()), minutes); localStorage.setItem('sessions', JSON.stringify(log)); keep(); },
    onSound: (name, value) => sounds.play(name, value),
    onReady: () => { new Notification('Popcorn is ready!', { body: 'Time for a break.', silent: true }); },
  });
  // Kernels still in the machine wait there until the app is opened again.
  function keep() { const kettle = JSON.stringify({ kernels: machine.left(), part: Math.round(machine.state.part * 100) / 100 }); if (localStorage.getItem('kettle') !== kettle) localStorage.setItem('kettle', kettle); }
  window.machine = machine; window.sounds = sounds;
  const at = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1000, (e.clientY - r.top) / r.height * 660]; };
  const point = (e) => { const h = machine.hit(...at(e)), p = machine.state.press; canvas.style.cursor = p && p.drag ? 'grabbing' : h === 'scoop' ? 'grab' : h && !(h === 'machine' && !machine.left()) ? 'pointer' : 'default'; };
  canvas.addEventListener('pointerdown', (e) => { if (e.button) return; machine.down(...at(e)); canvas.setPointerCapture(e.pointerId); point(e); });
  canvas.addEventListener('pointermove', (e) => { machine.move(...at(e)); point(e); });
  canvas.addEventListener('pointerleave', () => machine.move(-1, -1));
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => machine.up());
  canvas.addEventListener('keydown', (e) => { const act = { ArrowUp: () => machine.add(1), ArrowRight: () => machine.add(1), ArrowDown: () => machine.add(-1), ArrowLeft: () => machine.add(-1), ' ': () => machine.toggle(), Enter: () => machine.pour(), Backspace: () => machine.take(), '-': () => machine.take(), w: () => machine.toggleBook(), W: () => machine.toggleBook() }[e.key]; if (act) { e.preventDefault(); act(); } });
  window.addEventListener('beforeunload', keep);

  // The minutes keep going in the background; a gap this long means the computer slept.
  let last = performance.now();
  const step = () => { const now = performance.now(), dt = (now - last) / 1000; last = now; if (dt >= 60) return; const n = Math.min(20, Math.ceil(dt / 0.05)); for (let i = 0; i < n; i++) machine.tick(dt / n); };
  setInterval(() => { step(); keep(); }, 1000);
  setInterval(() => { const l = machine.label(); if (canvas.getAttribute('aria-label') !== l) canvas.setAttribute('aria-label', l); }, 500);
  let skip = false;
  const frame = () => { requestAnimationFrame(frame); skip = !skip; if (skip) return; step(); const w = Math.round(canvas.clientWidth * devicePixelRatio), h = Math.round(canvas.clientHeight * devicePixelRatio); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } g.setTransform(w / 1000, 0, 0, h / 660, 0, 0); machine.draw(g); };
  frame();
});
