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
  // A baby snail walking along whichever wall is underneath.
  baby(g, u, t, k) {
    const s = fit(u, 1.4), [x, y] = onShell(u), a = heading(u), st = 1 + Math.sin(t * 4) * 0.05; g.translate(x, y); g.rotate(a); const up = clamp(Math.cos(a) * 7, -1, 1); g.scale(s, s * (Math.abs(up) < 0.05 ? 0.05 : up)); g.translate(0, 23); g.shadowColor = 'rgba(255,200,140,.95)'; g.shadowBlur = 24 * s * k;
    g.save(); g.scale(st, 1); g.fillStyle = '#ffe3cf'; g.beginPath(); g.moveTo(-34, 0); g.quadraticCurveTo(-14, -11, 6, -9); g.quadraticCurveTo(15, -12, 16, -22); g.quadraticCurveTo(26, -33, 34, -21); g.quadraticCurveTo(36, 0, 22, 1); g.closePath(); g.fill(); g.shadowBlur = 0; g.strokeStyle = '#ffe3cf'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(21, -25); g.lineTo(18, -38); g.moveTo(28, -25); g.lineTo(32, -36); g.stroke(); g.fillStyle = '#2a0f3a'; ell(g, 18, -39, 3.4); ell(g, 32, -37, 3.4); g.fillStyle = '#fff'; ell(g, 17, -40.2, 1.1); ell(g, 31, -38.2, 1.1); g.fillStyle = 'rgba(255,100,130,.6)'; ell(g, 27, -13, 3.6, 2.4); g.restore();
    g.fillStyle = ball(g, -7, -22, 19, [[0, '#fff3cf'], [0.5, '#ffc46b'], [1, '#ee7d5a']], -12, -28); ell(g, -7, -22, 18); g.strokeStyle = 'rgba(168,60,80,.75)'; g.lineWidth = 2.2; g.beginPath(); for (let q = 0.3; q < 13; q += 0.25) g.lineTo(-7 + Math.cos(q) * q * 1.2, -22 + Math.sin(q) * q * 1.2); g.stroke();
  },
  // A sleepy crescent moon, always upright.
  moon(g, u, t, k) {
    const s = fit(u, 1.3), [x, y] = onShell(u); g.translate(x, y); g.rotate(Math.sin(t * 0.9) * 0.16 - 0.3); g.scale(s, s); glow(g, 0, 0, 62, '#ffe2a0', 0.55 * k); g.beginPath(); g.arc(0, 0, 27, 0.95, TAU - 0.95); g.bezierCurveTo(-7, -14, -7, 14, Math.cos(0.95) * 27, Math.sin(0.95) * 27); g.closePath(); g.shadowColor = 'rgba(255,220,150,1)'; g.shadowBlur = 22 * s * k; g.fillStyle = ball(g, 0, 0, 34, [[0, '#fffbe6'], [0.7, '#ffe59c'], [1, '#f7b765']], -14, -12); g.fill(); g.shadowBlur = 0; g.strokeStyle = '#8d5a3a'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.arc(-13, -4, 3.6, 0.3, Math.PI - 0.3); g.stroke(); g.beginPath(); g.arc(-9, 6, 4, 0.2, 1.8); g.stroke(); g.fillStyle = 'rgba(255,120,110,.5)'; ell(g, -18, 5, 3.6, 2.6);
  },
};
