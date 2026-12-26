// Who travels through the shell. Each is drawn at u on the spiral, sized to fit the coil it is in.
const coilAt = (u) => Math.exp(-SHELL.b * u * SHELL.turns * TAU);
const fit = (u, k) => Math.max(coilAt(u), 0.4) * k;
const heading = (u) => { const a = onShell(u - 0.002), b = onShell(u + 0.002); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
const RIDERS = {
  // A koi whose body bends with the coil.
  koi(g, u, t, k) {
    const s = fit(u, 1.5), r = SHELL.r * coilAt(u) * (1 + SHELL.w) / 2, step = 7.2 * s / (r * SHELL.turns * TAU), P = [];
    for (let i = 0; i < 17; i++) { const [x, y] = onShell(u + step * 4 - step * i), a = heading(u + step * 4 - step * i) + Math.PI / 2, q = Math.sin(t * 5 - i * 0.55) * i * i * 0.045 * s; P.push([x + Math.cos(a) * q, y + Math.sin(a) * q, a]); }
    const W = [0, 6.4, 9.6, 11, 11.3, 10.8, 9.6, 8, 6.2, 4.4, 3, 2.2], side = (i, m, w) => [P[i][0] + Math.cos(P[i][2]) * w * m * s, P[i][1] + Math.sin(P[i][2]) * w * m * s];
    const veil = (pts, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(...pts[i], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); g.lineTo(...pts[pts.length - 1]); g.closePath(); g.fill(); };
    const flap = 1 + Math.sin(t * 3.2) * 0.22;
    for (const m of [-1, 1]) { veil([side(3, m, 8), side(4, m, 24 * flap), side(7, m, 27 * flap), side(7, m, 14), side(5, m, 7)], 'rgba(255,214,196,.72)'); veil([side(8, m, 4), side(9, m, 13), side(11, m, 14), side(10, m, 3)], 'rgba(255,214,196,.6)'); veil([P[10], side(12, m, 7), side(14, m, 17), side(16, m, 21), side(15, m, 9), side(13, m, 2), P[12]], 'rgba(255,190,176,.8)'); }
    const body = () => { g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (let i = 1; i < 12; i++) g.lineTo(...side(i, 1, W[i])); for (let i = 11; i > 0; i--) g.lineTo(...side(i, -1, W[i])); g.closePath(); };
    g.lineJoin = 'round'; g.shadowColor = 'rgba(255,190,140,.95)'; g.shadowBlur = 26 * s * k; body(); g.fillStyle = '#fff4ea'; g.fill(); g.strokeStyle = '#fff4ea'; g.lineWidth = 3 * s; g.stroke(); g.shadowBlur = 0; g.save(); body(); g.clip();
    for (const [i, m, w, q, c] of [[2, 0.2, 2, 8, '#ff6a3c'], [5, -0.5, 6, 10, '#ff7a45'], [8, 0.4, 4, 8, '#f4512f'], [10, 0, 0, 5, '#ff8a55']]) { const [x, y] = side(i, m, w * 2); g.fillStyle = c; ell(g, x, y, q * s * 1.15, q * s * 0.85, P[i][2]); }
    g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2 * s; g.beginPath(); for (let i = 2; i < 10; i++) g.lineTo(...side(i, 1, -1.5)); g.stroke(); g.restore();
    for (const m of [-1, 1]) { g.fillStyle = '#2a0f3a'; const [x, y] = side(1, m, 6.2); ell(g, x, y, 1.9 * s); }
  },
  // A baby snail that fetches stars from the lit part of the shell and carries them to the front.
  baby(g, u, t, k, { front = u, back = 0, face = 1, flip = 1, pace = 0, star = 0, pop = 0 } = {}) {
    if (pop > 0) { const [x, y] = onShell(front); sparkle(g, x, y, 34 * fit(front, 1) * Math.sin(pop * Math.PI), '#fff3c4', Math.sin(pop * Math.PI)); }
    const at = front - back, s = fit(at, 1.4), [x, y] = onShell(at), a = heading(at), least = (v) => Math.abs(v) < 0.12 ? 0.12 : v, turn = least(face);
    const step = Math.sin(t * 6.5), push = pace * step, sway = Math.sin(t * 6.5 + 1) * (1 + pace * 2.4), blink = t % 3.7 < 0.14;
    g.save(); g.translate(x, y); g.rotate(a); g.scale(s * turn, s * least(flip)); g.translate(0, 23); g.shadowColor = 'rgba(255,200,140,.95)'; g.shadowBlur = 24 * s * k;
    // The front reaches out, then the tail catches up.
    const f = push * 5 + 1, b = push * -4; g.fillStyle = '#ffe3cf'; g.beginPath(); g.moveTo(-34 - b, 0); g.quadraticCurveTo(-14, -11, 6, -9); g.quadraticCurveTo(15 + f, -12, 16 + f, -22); g.quadraticCurveTo(26 + f, -33, 34 + f, -21); g.quadraticCurveTo(36 + f, 0, 22 + f, 1); g.quadraticCurveTo(-4, -4 * pace * Math.max(0, -step), -34 - b, 0); g.closePath(); g.fill(); g.shadowBlur = 0;
    g.strokeStyle = '#ffe3cf'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(21 + f, -25); g.lineTo(18 + f + sway, -38); g.moveTo(28 + f, -25); g.lineTo(32 + f + sway, -36); g.stroke();
    for (const [ex, ey] of [[18 + f + sway, -39], [32 + f + sway, -37]]) { g.fillStyle = blink ? '#ffc9b8' : '#2a0f3a'; ell(g, ex, ey, 3.4); if (!blink) { g.fillStyle = '#fff'; ell(g, ex - 1, ey - 1.2, 1.1); } } g.fillStyle = 'rgba(255,100,130,.6)'; ell(g, 27 + f, -13, 3.6, 2.4);
    g.save(); g.translate(-7 - push * 2.5, -22 - Math.abs(push) * 2.5); g.rotate(push * 0.12); g.fillStyle = ball(g, 0, 0, 19, [[0, '#fff3cf'], [0.5, '#ffc46b'], [1, '#ee7d5a']], -5, -6); ell(g, 0, 0, 18); g.strokeStyle = 'rgba(168,60,80,.75)'; g.lineWidth = 2.2; g.beginPath(); for (let q = 0.3; q < 13; q += 0.25) g.lineTo(Math.cos(q) * q * 1.2, Math.sin(q) * q * 1.2); g.stroke(); g.restore();
    if (star > 0) { glow(g, 46 + f, -20, 22, '#ffe9a8', 0.8 * star); sparkle(g, 46 + f, -20 + push * 2, 17 * star, '#fff3c4', star); } g.restore();
  },
  // A sleepy crescent moon, always upright.
  moon(g, u, t, k) {
    const s = fit(u, 1.3), [x, y] = onShell(u); g.translate(x, y); g.rotate(Math.sin(t * 0.9) * 0.16 - 0.3); g.scale(s, s); glow(g, 0, 0, 62, '#ffe2a0', 0.55 * k); g.beginPath(); g.arc(0, 0, 27, 0.95, TAU - 0.95); g.bezierCurveTo(-7, -14, -7, 14, Math.cos(0.95) * 27, Math.sin(0.95) * 27); g.closePath(); g.shadowColor = 'rgba(255,220,150,1)'; g.shadowBlur = 22 * s * k; g.fillStyle = ball(g, 0, 0, 34, [[0, '#fffbe6'], [0.7, '#ffe59c'], [1, '#f7b765']], -14, -12); g.fill(); g.shadowBlur = 0; g.strokeStyle = '#8d5a3a'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.arc(-13, -4, 3.6, 0.3, Math.PI - 0.3); g.stroke(); g.beginPath(); g.arc(-9, 6, 4, 0.2, 1.8); g.stroke(); g.fillStyle = 'rgba(255,120,110,.5)'; ell(g, -18, 5, 3.6, 2.6);
  },
};
