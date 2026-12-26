const canvas = document.getElementById('garden'), hint = document.getElementById('hint'), g = canvas.getContext('2d');
const load = () => { try { return JSON.parse(localStorage.getItem('sessions')) || []; } catch { return []; } };

document.fonts.load('25px "Delius Swash Caps"').finally(() => {
  const log = load(), sounds = createSounds(), mute = document.getElementById('mute');
  const setMuted = (on) => { sounds.muted = on; localStorage.setItem('muted', on ? '1' : ''); mute.setAttribute('aria-pressed', on); mute.title = on ? 'Turn sounds on' : 'Turn sounds off'; };
  setMuted(localStorage.getItem('muted') === '1');
  mute.addEventListener('click', (e) => { setMuted(!sounds.muted); sounds.play('wake'); if (e.detail) canvas.focus({ focusVisible: false }); }); // after a mouse click, space naps again
  window.addEventListener('keydown', (e) => { if (e.key.toLowerCase() === 'm' && !e.repeat) mute.click(); });
  let hide; window.addEventListener('pointermove', () => { mute.classList.add('near'); clearTimeout(hide); hide = setTimeout(() => mute.classList.remove('near'), 2500); });
  const garden = createGarden({
    minutes: 120, log, font: '"Delius Swash Caps"', still: matchMedia('(prefers-reduced-motion: reduce)').matches,
    onSession: (minutes) => { log.push({ day: dayKey(new Date()), minutes }); localStorage.setItem('sessions', JSON.stringify(log)); },
    onSound: (name, value) => sounds.play(name, value),
    onArrive: () => { new Notification('The shell is full of light', { body: 'Time for a break.', silent: true }); },
  });
  window.garden = garden; window.sounds = sounds;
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
