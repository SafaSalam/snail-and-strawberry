// Small drawing toolkit: colours, soft light and cached sprites.
const TAU = Math.PI * 2;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const hash = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const rgbOf = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const rgba = (c, a) => 'rgba(' + rgbOf(c).join(',') + ',' + a + ')';
const ell = (g, x, y, rx, ry = rx, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(rx, 0), Math.max(ry, 0), rot, 0, TAU); g.fill(); };
const ramp = (q, stops) => { stops.forEach(([k, c]) => q.addColorStop(k, c)); return q; };
const down = (g, y0, y1, stops) => ramp(g.createLinearGradient(0, y0, 0, y1), stops);
const ball = (g, x, y, r, stops, hx = x, hy = y) => ramp(g.createRadialGradient(hx, hy, 0, x, y, r), stops);
const glow = (g, x, y, r, c, a) => { g.fillStyle = ball(g, x, y, r, [[0, rgba(c, a)], [0.35, rgba(c, a * 0.45)], [1, rgba(c, 0)]]); g.fillRect(x - r, y - r, r * 2, r * 2); };
const sparkle = (g, x, y, r, c, a) => { if (r <= 0) return; g.fillStyle = rgba(c, a); g.beginPath(); for (let i = 0; i < 8; i++) { const q = i / 8 * TAU, s = i % 2 ? r * 0.14 : r; g.lineTo(x + Math.cos(q) * s, y + Math.sin(q) * s); } g.closePath(); g.fill(); };
function sprite(w, h, fn) { const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; const g = c.getContext('2d'); g.scale(2, 2); fn(g); return { c, w, h }; }
const stamp = (g, s, x, y, k = 1, r = 0, a = 1) => { if (k <= 0 || a <= 0) return; g.save(); g.globalAlpha *= a; g.translate(x, y); if (r) g.rotate(r); g.scale(k, k); g.drawImage(s.c, -s.w / 2, -s.h / 2, s.w, s.h); g.restore(); };
