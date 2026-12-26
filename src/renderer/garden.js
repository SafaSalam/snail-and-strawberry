// The scene: a small traveller lights up a glass snail shell. How far it has to go is how long you work.
function createGarden({ minutes = 120, speed = 1, start = 1, log = [], onSession = () => {}, onArrive = () => {}, onSound = () => {}, still = false, rider = 'baby', font = 'sans-serif' } = {}) {
  const S = { u: start, asleep: false, held: false, eat: 0, fresh: 1, t: 3, tuck: 0, worked: 0, going: start < 1, bits: [], tag: 0, week: false, open: 0, bloom: 0, late: start < 1 ? start : 0, look: [900, 330], gaze: [900, 330], poke: 0, over: false, trip: 0, roam: 0, flip: Math.cos(heading(start)) < 0 ? -1 : 1, side: 1, log };
  const early = paintGarden(false), late = paintGarden(true), leaf = paintLeaf(), berry = paintBerry(), crown = paintCrown(), shell = createShell(900), bite = document.createElement('canvas'); bite.width = berry.c.width; bite.height = berry.c.height;
  const flush = () => { if (S.worked >= 1) onSession(Math.round(S.worked)); S.worked = 0; };
  const left = () => (1 - S.u) * minutes, pose = () => onShell(S.u);
  const notch = () => Math.round((1 - S.u) * 24); // five minutes each
  const setTo = (u) => { const was = notch(); S.u = clamp(u, 0, 0.985); if (notch() !== was) onSound('wind', notch()); if (S.eat) { S.eat = 0; S.fresh = 0; } S.going = true; S.asleep = false; S.tag = 1.8; };
  const burst = (n) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, r = 40 + Math.random() * 170; S.bits.push({ x: SHELL.x + Math.cos(a) * r, y: SHELL.y + Math.sin(a) * r, vx: Math.cos(a) * 26, vy: Math.sin(a) * 18 - 26, a: 1 + Math.random(), s: 4 + Math.random() * 9 }); } };
  const angle = (x, y) => Math.atan2(y - SHELL.y, x - SHELL.x), inShell = (x, y) => Math.hypot(x - SHELL.x, y - SHELL.y) < SHELL.r;
  // The very start of the path is hidden behind the big snail, so the baby waits just past it.
  // One errand: turn round, walk back into the light, pick up a star, carry it to the front.
  const errand = () => {
    const p = (S.trip % 13) / 13, soft = (a, b) => { const q = clamp((p - a) / (b - a), 0, 1); return q * q * (3 - 2 * q); }, front = Math.max(S.u, 0.085), room = 82 * fit(front, 1) / (SHELL.r * coilAt(front) * (1 + SHELL.w) / 2 * SHELL.turns * TAU);
    const out = soft(0.05, 0.44) - soft(0.52, 0.9), moving = (p > 0.05 && p < 0.44) || (p > 0.52 && p < 0.9);
    return { front, flip: S.flip, back: Math.min(room, front - 0.05) * out * S.roam, face: 1 - 2 * (soft(0, 0.05) - soft(0.45, 0.51)) * S.roam, pace: moving ? S.roam : 0, star: soft(0.45, 0.5) * (p < 0.92 ? 1 : 0) * S.roam, pop: p > 0.92 ? (p - 0.92) / 0.08 * S.roam : 0 };
  };
  const berryAt = () => [876 + (still ? 0 : Math.sin(S.t * 0.7) * 3), 352];
  return {
    state: S, where: onShell, pose, left, flush, errand,
    // What is under the pointer: also used to pick the cursor.
    hit(x, y) { if (S.week) return 'page'; if (inShell(x, y)) return 'shell'; const b = berryAt(); if (Math.hypot(x - b[0], y - b[1]) < 84) return 'berry'; if (x > 190 && x < 800 && y > 300 && y < 545) return 'snail'; return ''; },
    down(x, y) { const h = this.hit(x, y); if (h === 'page' || h === 'berry') this.toggleBook(); if (h === 'snail') this.nap(); if (h === 'shell') { S.held = true; S.moved = false; S.sx = x; S.sy = y; S.a = angle(x, y); } return h; },
    // Winding the shell clockwise carries the light back out, one turn for every third of the time.
    move(x, y) { S.look = [x, y]; S.over = this.hit(x, y) === 'berry'; if (!S.held) return; if (Math.hypot(x - S.sx, y - S.sy) > 8) S.moved = true; if (!S.moved || Math.hypot(x - SHELL.x, y - SHELL.y) < 12) return; const a = angle(x, y), d = Math.atan2(Math.sin(a - S.a), Math.cos(a - S.a)); S.a = a; if (S.going || d > 0) setTo(S.u - d / (SHELL.turns * TAU)); },
    up() { if (S.held && !S.moved) this.nap(); S.held = false; },
    nap() { S.poke = 1; if (S.going) S.asleep = !S.asleep; onSound(!S.going ? 'poke' : S.asleep ? 'nap' : 'wake'); },
    nudge(d) { setTo(S.u - d / 24); },
    toggleBook() { S.week = !S.week; onSound(S.week ? 'open' : 'close'); },
    label() { return S.week ? 'This week. Today: ' + spell(week(S.log, new Date())[6].total) : S.eat ? 'The light reached the heart of the shell.' : S.going ? (S.asleep ? 'The snail is napping. ' : '') + spell(left()) + ' to go' : 'The shell is ready to be wound.'; },
    tick(real) {
      const dt = Math.min(real, 0.05); if (!still) S.t += dt * (1 - S.tuck * 0.6);
      if (S.going && !S.asleep && !S.held) { const du = Math.min(1 - S.u, real * speed / 60 / minutes); S.u += du; S.worked += du * minutes; if (S.u >= 1 - 1e-9) { S.u = 1; S.going = false; S.eat = 0.001; flush(); burst(46); onSound('arrive'); onArrive(); } }
      if (S.eat > 0 && S.eat < 1) { const was = Math.ceil(S.eat * 13); S.eat = Math.min(1, S.eat + dt / 7); if (Math.ceil(S.eat * 13) > was) onSound('bite'); }
      const ease = (k, to, v) => { S[k] += (to - S[k]) * Math.min(1, dt * v); };
      if (S.going && !S.asleep && !S.held && !still) S.trip += dt; ease('roam', S.going && !S.held && !still ? 1 : 0, 5); if (S.held) S.trip = 0; const e = errand(), c = Math.cos(heading(e.front - e.back)); if (Math.abs(c) > 0.12) S.side = Math.sign(c); ease('flip', S.side, 12); ease('bloom', S.eat > 0 ? 1 : 0, 2); ease('tuck', S.asleep ? 1 : 0, 4); ease('open', S.week ? 1 : 0, 9); ease('late', S.going || S.eat ? S.u : 0, 2); S.fresh = Math.min(1, S.fresh + dt * 1.4); S.poke = Math.max(0, S.poke - dt * 2.2); if (!S.held) S.tag = Math.max(0, S.tag - dt);
      const to = S.eat > 0 && S.eat < 1 ? berryAt() : S.look; for (const i of [0, 1]) S.gaze[i] += (to[i] - S.gaze[i]) * Math.min(1, dt * 5);
      for (const b of S.bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.a -= dt * 0.45; } S.bits = S.bits.filter((b) => b.a > 0);
    },
    draw(g) {
      const t = S.t; g.drawImage(early.c, 0, 0, 1000, 660); if (S.late > 0.01) { g.globalAlpha = clamp(S.late, 0, 1); g.drawImage(late.c, 0, 0, 1000, 660); g.globalAlpha = 1; }
      for (let i = 0; i < 7; i++) { const x = 60 + hash(i + 7) * 880 + Math.sin(t * 0.13 + i * 2) * 40, y = 60 + hash(i + 17) * 340 + Math.cos(t * 0.11 + i) * 24, r = 22 + hash(i + 27) * 40, a = 0.05 + 0.05 * Math.sin(t * 0.5 + i * 1.7); g.fillStyle = ball(g, x, y, r, [[0, rgba('#ffd0b0', a)], [0.88, rgba('#ffc0d8', a * 1.5)], [1, rgba('#ffc0d8', 0)]]); ell(g, x, y, r); }
      const pow = (0.3 + 0.7 * S.u) * (1 - S.tuck * 0.55) + S.bloom * 0.3; g.save(); g.globalCompositeOperation = 'screen'; glow(g, SHELL.x, SHELL.y, 430, '#ff7fae', 0.42 * pow); g.restore();
      g.drawImage(leaf.c, 0, 0, 1000, 660);
      g.save(); g.globalCompositeOperation = 'screen'; g.translate(460, 552); g.scale(1, 0.2); glow(g, 0, 0, 430, '#ff8fb0', 0.75 * pow); g.restore();
      const br = Math.sin(t * 1.5) * 1.6 + S.poke * Math.sin(S.poke * 14) * 5; g.save(); g.translate(0, br + S.tuck * 7); shell(g, t, S.u, S.bloom, S.tuck); if (S.bloom < 0.98) { g.globalAlpha = 1 - S.bloom; RIDERS[rider](g, S.u, t * (S.held ? 1.6 : 1), 1 - S.tuck * 0.7, errand()); } g.restore(); this.body(g, br, pow); this.berry(g);
      for (const b of S.bits) sparkle(g, b.x, b.y, b.s * (0.7 + 0.3 * Math.sin(b.a * 9)), '#ffe9c0', clamp(b.a, 0, 1));
      if (S.tag > 0 && S.going) this.words(g, spell(left()), SHELL.x, 44, clamp(S.tag * 2.5, 0, 1)); if (S.over && !S.week) this.words(g, 'your week', 876, 478, 1);
      if (S.open > 0.01) this.journal(g);
    },
    words(g, s, x, y, a) { g.save(); g.globalAlpha = a; g.font = '30px ' + font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(20,6,44,.9)'; g.shadowBlur = 14; g.fillStyle = '#fff1e2'; g.fillText(s, x, y); g.fillText(s, x, y); g.restore(); },
    body(g, br, pow) { // soft and see-through, lit from inside by the shell
      const t = S.t, d = S.tuck, e = S.eat > 0 && S.eat < 1 ? Math.sin(clamp(S.eat * 5, 0, 1) * Math.PI / 2) * clamp((1 - S.eat) * 6, 0, 1) : 0, hx = 742 - d * 34 + e * 42, hy = 398 + d * 46 + br * 1.6 - e * 14, w = (x) => Math.sin(x * 0.045 - t * (S.going && !S.asleep ? 2.6 : 0.9)) * 2.4;
      g.save(); g.fillStyle = 'rgba(4,14,30,.45)'; g.beginPath(); g.moveTo(120, leafTop(120)); for (let x = 120; x <= 800; x += 20) g.lineTo(x, leafTop(x) + 4 + 13 * Math.sin((x - 120) / 680 * Math.PI)); for (let x = 800; x >= 120; x -= 20) g.lineTo(x, leafTop(x)); g.fill();
      // eyes on stalks, following the pointer
      const blink = t % 5.3 < 0.17 || d > 0.6; for (const [bx, ex, ey, r] of [[hx - 34, hx - 46, hy - 122, 17], [hx + 14, hx + 34, hy - 112, 19]]) { const q = 1 - d * 0.74, X = bx + (ex - bx) * q + Math.sin(t * 1.1 + bx) * 3, Y = hy - 30 + (ey - hy + 30) * q; g.lineCap = 'round'; for (const [lw, c] of [[17, '#c86a8c'], [13, '#f6b3ae'], [4, 'rgba(255,240,228,.65)']]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(bx, hy - 10); g.quadraticCurveTo(bx + (ex > bx ? -5 : 5), Y + 40 * q, X, Y + 4); g.stroke(); }
        g.fillStyle = ball(g, X, Y, r, [[0, '#fff6f0'], [0.7, '#ffd9d4'], [1, '#e48ea4']], X - 4, Y - 5); ell(g, X, Y, r); if (blink) { g.fillStyle = '#f3a7ac'; ell(g, X, Y, r - 1); g.strokeStyle = '#5c1f52'; g.lineWidth = 3; g.beginPath(); g.arc(X, Y - 2, r * 0.6, 0.3, Math.PI - 0.3); g.stroke(); } else { const a = Math.atan2(S.gaze[1] - Y, S.gaze[0] - X), k = r * 0.27; g.fillStyle = '#2a0f3a'; ell(g, X + Math.cos(a) * k, Y + Math.sin(a) * k, r * 0.66); g.fillStyle = 'rgba(255,130,170,.55)'; ell(g, X + Math.cos(a) * k + 1, Y + Math.sin(a) * k + r * 0.28, r * 0.36, r * 0.2); g.fillStyle = '#fff'; ell(g, X + Math.cos(a) * k - r * 0.2, Y + Math.sin(a) * k - r * 0.24, r * 0.2); } }
      const shape = () => { g.beginPath(); g.moveTo(128, leafTop(128) + 2); g.bezierCurveTo(222, 500, 258, 426 + br, 338, 420 + br); g.bezierCurveTo(410, 414 + br, 480, 446 + br, 562, 432 + br); g.bezierCurveTo(610, 452 + br, 652, Math.min(hy + 66, 464), hx - 60, hy - 2); g.bezierCurveTo(hx - 52, hy - 50, hx + 34, hy - 52, hx + 46, hy + 2); g.bezierCurveTo(hx + 50, hy + 40, hx + 14, hy + 56, hx + 2, Math.min(hy + 76, 500)); g.bezierCurveTo(hx - 6, Math.min(hy + 98, 510), 748, 512, 782, leafTop(782) + 3); for (let x = 776; x > 130; x -= 12) g.lineTo(x, leafTop(x) + 4 + w(x)); g.closePath(); };
      shape(); g.fillStyle = down(g, hy - 50, 535, [[0, '#ffd9c4'], [0.45, '#f4a3a8'], [0.85, '#b4567f'], [1, '#74336a']]); g.fill(); g.save(); g.clip();
      g.globalCompositeOperation = 'screen'; glow(g, 450, 440, 260, '#ff9a86', 0.85 * pow); g.globalCompositeOperation = 'source-over'; g.lineCap = 'round'; for (const [w, c, dy] of [[26, 'rgba(255,214,196,.22)', 10], [9, 'rgba(255,232,216,.35)', 5]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(300, 427 + br + dy); g.bezierCurveTo(380, 408 + br + dy, 480, 446 + br + dy, 566, 432 + br + dy); g.stroke(); }
      for (let i = 0; i < 90; i++) { const x = 180 + hash(i) * 590, y = 420 + hash(i + 200) * 110; g.fillStyle = i % 2 ? 'rgba(255,240,225,.28)' : 'rgba(130,40,90,.2)'; ell(g, x, y + br, 2 + hash(i + 9) * 4, 1.4 + hash(i + 5) * 2.4, 0.3); }
      g.strokeStyle = 'rgba(96,30,84,.3)'; g.lineWidth = 2; for (let i = 0; i < 38; i++) { const x = 160 + i * 16; g.beginPath(); g.moveTo(x, leafTop(x) + 4); g.lineTo(x + 5, leafTop(x) - 9); g.stroke(); }
      g.fillStyle = 'rgba(255,90,130,.42)'; g.filter = 'blur(5px)'; ell(g, hx + 4, hy + 13, 17, 11); g.filter = 'none'; g.restore();
      g.strokeStyle = 'rgba(255,240,228,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(150, leafTop(150) - 5); g.bezierCurveTo(224, 498, 258, 426 + br, 338, 420 + br); g.bezierCurveTo(410, 414 + br, 480, 446 + br, 562, 432 + br); g.bezierCurveTo(610, 452 + br, 652, Math.min(hy + 66, 464), hx - 60, hy - 2); g.bezierCurveTo(hx - 51, hy - 49, hx + 33, hy - 51, hx + 45, hy + 2); g.stroke();
      g.strokeStyle = '#8b2f5f'; g.lineWidth = 3; g.beginPath(); if (e > 0.2) { g.fillStyle = '#7a1f50'; g.ellipse(hx + 33, hy + 4, 6, 3 + Math.abs(Math.sin(t * 7)) * 6, 0, 0, TAU); g.fill(); } else { g.arc(hx + 22, hy - 5, 12, 0.35, 1.9); g.stroke(); } g.restore();
    },
    berry(g) { const [x, y] = berryAt(), r = (still ? 0 : Math.sin(S.t * 0.7) * 0.03) + (S.eat > 0 && S.eat < 1 ? Math.sin(S.t * 7) * 0.02 : 0), k = S.fresh < 1 ? S.fresh * (1 + Math.sin(S.fresh * Math.PI) * 0.2) : 1; g.save(); g.lineCap = 'round'; for (const [w, c] of [[9, '#1d5648'], [6, '#5fae7c'], [2, 'rgba(225,255,205,.6)']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(1010, 40); g.bezierCurveTo(930, 60, 884, 150, x, y - 62); g.stroke(); } g.restore(); glow(g, x, y, 150, '#ff5a7a', S.over ? 0.5 : 0.28);
      if (S.eat < 1) { if (S.eat > 0) { const b = bite.getContext('2d'); b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, bite.width, bite.height); b.drawImage(berry.c, 0, 0); b.globalCompositeOperation = 'destination-out'; for (let i = 0; i < Math.ceil(S.eat * 13); i++) { b.beginPath(); b.arc((14 + i * 12) * 2, (150 - (i % 3) * 48) * 2, 34 * 2, 0, TAU); b.fill(); } stamp(g, { c: bite, w: 180, h: 200 }, x, y, k, r); } else stamp(g, berry, x, y, k, r); } stamp(g, crown, x, y - 54, 0.95, r); },
    journal(g) { // a strawberry for every session, bigger for longer ones
      const o = S.open, days = week(S.log, new Date()); g.save(); g.globalAlpha = o; g.fillStyle = 'rgba(22,9,48,.92)'; g.fillRect(0, 0, 1000, 660); g.translate(500, 330 + (1 - o) * 40); g.fillStyle = '#fff1e2'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = '46px ' + font; g.fillText('This week', 0, -212); g.font = '26px ' + font; g.fillText('Today: ' + spell(days[6].total), 0, -170);
      days.forEach((d, i) => { const x = -390 + i * 130; g.strokeStyle = 'rgba(127,203,132,.8)'; g.lineWidth = 3; g.lineCap = 'round'; const n = Math.min(d.sessions.length, 4); g.beginPath(); g.moveTo(x, -128); g.quadraticCurveTo(x + 10, -100 + n * 34, x, n ? -110 + n * 76 - 30 : -86); g.stroke(); d.sessions.slice(0, 4).forEach((m, j) => { const k = clamp(0.26 + m / 170, 0.3, 0.62), X = x + (j % 2 ? 15 : -13), Y = -66 + j * 76; stamp(g, berry, X, Y, k, j % 2 ? -0.12 : 0.12); stamp(g, crown, X, Y - 54 * k, k * 0.95, j % 2 ? -0.12 : 0.12); }); g.fillStyle = i === 6 ? '#ffb7a0' : '#e9cfe6'; g.font = '26px ' + font; g.fillText(i === 6 ? 'Today' : d.name, x, 268); }); g.restore(); },
  };
}
