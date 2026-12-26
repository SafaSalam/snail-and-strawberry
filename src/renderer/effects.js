// Small moving touches, each drawn from a few numbers kept by the garden.
const EFFECTS = {
  // Light runs back along the path from a star that was just placed. q goes from 0 to 1.
  ripple(g, front, q) {
    g.save(); g.globalCompositeOperation = 'screen';
    for (let i = 0; i < 9; i++) { const at = front * (1 - q) + i * 0.007; if (at < 0 || at > front) continue; const [x, y] = onShell(at); glow(g, x, y, 46 * fit(at, 1), '#fff0c8', (1 - i / 9) * 0.75 * Math.sin(q * Math.PI)); }
    g.restore();
  },
  // A sleepy bubble at the nose and three drifting z's.
  snooze(g, x, y, t, a, font) {
    const r = 9 + 8 * Math.sin(t * 2.4); g.save(); g.globalAlpha = a; g.fillStyle = ball(g, x + r, y, r, [[0, 'rgba(220,240,255,.12)'], [0.8, 'rgba(200,225,255,.3)'], [1, 'rgba(255,255,255,.75)']]); ell(g, x + r, y, r); g.fillStyle = 'rgba(255,255,255,.85)'; ell(g, x + r * 0.65, y - r * 0.4, r * 0.18);
    g.fillStyle = '#fff1e2'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < 3; i++) { const q = (t * 0.32 + i / 3) % 1; g.globalAlpha = a * Math.sin(q * Math.PI); g.font = Math.round(16 + q * 20) + 'px ' + font; g.fillText('z', x + 22 + q * 34 + Math.sin(q * 7) * 7, y - 34 - q * 92); } g.restore();
  },
  petal(g, p) {
    g.save(); g.translate(p.x + Math.sin(p.t * 1.7 + p.s) * 22, p.y); g.rotate(p.t * p.r + p.s); g.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(p.t * 1.9 + p.s))); g.globalAlpha = clamp((700 - p.y) / 120, 0, 1); g.fillStyle = p.c; g.beginPath(); g.moveTo(0, -p.s); g.bezierCurveTo(p.s, -p.s * 0.8, p.s * 0.8, p.s * 0.7, 0, p.s); g.bezierCurveTo(-p.s * 0.8, p.s * 0.7, -p.s, -p.s * 0.8, 0, -p.s); g.fill(); g.restore();
  },
  dizzy(g, x, y, r, t) { g.strokeStyle = '#2a0f3a'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); for (let q = 0; q < 14; q += 0.4) g.lineTo(x + Math.cos(q + t * 9) * q / 14 * r * 0.78, y + Math.sin(q + t * 9) * q / 14 * r * 0.78); g.stroke(); },
  // Grows past its full size, then settles.
  spring(q) { return q <= 0 ? 0 : q >= 1 ? 1 : 1 - Math.cos(q * 9) * Math.exp(-q * 5); },
};
