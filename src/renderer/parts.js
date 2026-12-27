// Everything that never changes is painted once here and reused.
const M = { x: 430, left: 250, right: 610, roof: 205, floor: 535, rim: 300, a: 100, b: 84 }; // the machine, its glass box and its kettle
const RED = [[0, '#ff6a5e'], [0.35, '#e23440'], [1, '#8e1029']], BRASS = [[0, '#fff0b8'], [0.35, '#e9b04f'], [0.7, '#a8692a'], [1, '#e2a552']];
const across = (g, x0, x1, stops) => ramp(g.createLinearGradient(x0, 0, x1, 0), stops);
const box = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };

function paintPopcorn(seed) {
  return sprite(56, 56, (g) => {
    g.translate(28, 28); const lobes = [], n = 5 + Math.floor(hash(seed) * 3); for (let i = 0; i < n; i++) { const a = i / n * TAU + hash(seed + i) * 0.7, d = 7 + hash(seed + i * 3) * 4; lobes.push([Math.cos(a) * d, Math.sin(a) * d * 0.9, 6.5 + hash(seed + i * 7) * 3.2]); } lobes.push([0, 0, 9], [-2 + hash(seed) * 4, -4, 7]);
    g.fillStyle = '#c98535'; for (const [x, y, r] of lobes) ell(g, x, y + 1, r + 1.1);
    lobes.forEach(([x, y, r], i) => { g.fillStyle = ball(g, x, y, r, [[0, '#fffef6'], [0.55, '#fff3d0'], [0.88, i % 3 ? '#ffdf9a' : '#ffcf6e'], [1, '#e8ab55']], x - r * 0.35, y - r * 0.45); ell(g, x, y, r); });
    g.strokeStyle = 'rgba(190,120,50,.45)'; g.lineWidth = 1.1; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { const a = hash(seed + i * 11) * TAU; g.beginPath(); g.arc(Math.cos(a) * 4, Math.sin(a) * 4, 4.5, a, a + 1.5); g.stroke(); }
    g.fillStyle = '#a4541d'; const a = hash(seed + 40) * TAU; ell(g, Math.cos(a) * 5, Math.sin(a) * 5, 2.4, 1.3, a);
  });
}
const paintKernel = (hot) => sprite(20, 20, (g) => {
  g.translate(10, 10); g.beginPath(); g.moveTo(0, -6.6); g.bezierCurveTo(4.6, -5, 6.4, 1, 5, 4); g.bezierCurveTo(3.6, 6.6, -3.6, 6.6, -5, 4); g.bezierCurveTo(-6.4, 1, -4.6, -5, 0, -6.6); g.closePath();
  g.fillStyle = ball(g, 0, 1, 8, hot ? [[0, '#fff7c4'], [0.5, '#ffb347'], [1, '#f0562c']] : [[0, '#ffe67e'], [0.5, '#ffb92e'], [1, '#c66a10']], -1.6, -1); g.fill(); g.strokeStyle = 'rgba(130,56,8,.55)'; g.lineWidth = 0.8; g.stroke();
  g.fillStyle = 'rgba(255,248,214,.85)'; ell(g, 0, -4.6, 1.5, 1.2); g.fillStyle = 'rgba(255,255,255,.75)'; ell(g, -2, -0.6, 0.9, 2.1, 0.35);
});

// The room, the counter and the inside of the glass box.
const paintBack = () => sprite(1000, 660, (g) => {
  g.fillStyle = ball(g, 430, 340, 760, [[0, '#2f7f82'], [0.35, '#1c5a66'], [0.75, '#0f3547'], [1, '#081f30']]); g.fillRect(0, 0, 1000, 660);
  g.strokeStyle = 'rgba(160,235,220,.05)'; g.lineWidth = 2; for (let y = 0; y < 9; y++) for (let x = 0; x < 13; x++) { const X = x * 84 + (y % 2) * 42 - 10, Y = y * 72 + 30; for (const r of [30, 20, 10]) { g.beginPath(); g.arc(X, Y, r, Math.PI, TAU); g.stroke(); } }
  g.fillStyle = down(g, 588, 660, [[0, '#7c3f3a'], [0.05, '#5a2a30'], [0.3, '#3d1a28'], [1, '#210d1c']]); g.fillRect(0, 588, 1000, 72); g.fillStyle = 'rgba(255,205,160,.5)'; g.fillRect(0, 588, 1000, 1.6);
  g.fillStyle = 'rgba(10,4,16,.42)'; for (const [x, w] of [[430, 260], [112, 74], [838, 88]]) { g.filter = 'blur(7px)'; ell(g, x, 602, w, 11); } g.filter = 'none';
  g.fillStyle = down(g, M.roof, M.floor, [[0, '#7a3a22'], [0.4, '#a8552a'], [1, '#5f2a22']]); g.fillRect(M.left, M.roof, M.right - M.left, M.floor - M.roof);
  g.fillStyle = across(g, M.left, M.right, [[0, 'rgba(40,10,14,.6)'], [0.14, 'rgba(40,10,14,0)'], [0.86, 'rgba(40,10,14,0)'], [1, 'rgba(40,10,14,.6)']]); g.fillRect(M.left, M.roof, M.right - M.left, M.floor - M.roof);
});

// Frame, striped roof and enamel base, drawn over whatever is inside.
const paintFront = () => sprite(1000, 660, (g) => {
  g.save(); g.beginPath(); g.rect(M.left, M.roof, M.right - M.left, M.floor - M.roof); g.clip(); g.fillStyle = 'rgba(255,255,255,.075)'; for (const [x, w] of [[268, 58], [340, 16], [556, 26]]) { g.beginPath(); g.moveTo(x, M.floor); g.lineTo(x + w, M.floor); g.lineTo(x + w + 84, M.roof); g.lineTo(x + 84, M.roof); g.fill(); } g.restore();
  for (const x of [M.left - 13, M.right - 1]) { g.fillStyle = across(g, x, x + 14, BRASS); box(g, x, 196, 14, 346, 4); g.fill(); }
  // base
  g.fillStyle = down(g, 535, 592, RED); box(g, 226, 536, 408, 56, [4, 4, 16, 16]); g.fill(); g.fillStyle = 'rgba(255,255,255,.28)'; box(g, 236, 541, 388, 5, 3); g.fill();
  g.fillStyle = down(g, 528, 542, BRASS); box(g, 222, 528, 416, 13, 6); g.fill(); g.fillStyle = down(g, 584, 598, [[0, '#4a2b1c'], [1, '#1d0f10']]); for (const x of [252, 566]) { box(g, x, 590, 42, 10, 3); g.fill(); }
  g.fillStyle = '#fff1d2'; box(g, 262, 549, 270, 34, 17); g.fill(); g.strokeStyle = '#c48a3a'; g.lineWidth = 2.5; g.stroke();
  // roof, stripes and scallops
  const roof = () => { g.beginPath(); g.moveTo(222, 206); g.bezierCurveTo(226, 164, 292, 148, 372, 146); g.lineTo(488, 146); g.bezierCurveTo(568, 148, 634, 164, 638, 206); g.closePath(); };
  g.save(); roof(); g.clip(); g.fillStyle = '#e0323f'; g.fillRect(216, 140, 430, 70); const n = 11, w = 416 / n; for (let i = 0; i < n; i++) { const x = 222 + i * w, t = (q) => 430 + (q - 430) * 0.62; g.fillStyle = i % 2 ? '#fff0d4' : '#e0323f'; g.beginPath(); g.moveTo(x, 207); g.lineTo(x + w + 0.5, 207); g.lineTo(t(x + w), 145); g.lineTo(t(x), 145); g.fill(); }
  g.fillStyle = down(g, 146, 207, [[0, 'rgba(255,255,255,.35)'], [0.35, 'rgba(255,255,255,0)'], [1, 'rgba(90,10,30,.35)']]); g.fillRect(220, 140, 420, 70); g.restore();
  for (let i = 0; i < n; i++) { const x = 222 + i * w; g.fillStyle = down(g, 204, 230, i % 2 ? [[0, '#fff0d4'], [1, '#e3c08c']] : [[0, '#e0323f'], [1, '#9c152f']]); g.beginPath(); g.moveTo(x, 204); g.lineTo(x + w, 204); g.lineTo(x + w, 212); g.arc(x + w / 2, 212, w / 2, 0, Math.PI); g.closePath(); g.fill(); }
  g.fillStyle = down(g, 199, 209, BRASS); box(g, 216, 198, 428, 11, 5); g.fill();
  g.fillStyle = down(g, 138, 152, BRASS); box(g, 392, 138, 76, 13, 6); g.fill();
});

const paintJar = (kernel) => sprite(170, 220, (g) => { // centre is 85, 110
  const jar = () => { g.beginPath(); g.moveTo(36, 28); g.bezierCurveTo(36, 46, 14, 46, 14, 74); g.lineTo(14, 190); g.quadraticCurveTo(14, 208, 32, 208); g.lineTo(138, 208); g.quadraticCurveTo(156, 208, 156, 190); g.lineTo(156, 74); g.bezierCurveTo(156, 46, 134, 46, 134, 28); g.closePath(); };
  jar(); g.fillStyle = 'rgba(190,240,235,.14)'; g.fill(); g.save(); jar(); g.clip(); g.fillStyle = '#b8620f'; g.fillRect(18, 74, 134, 130);
  for (let i = 0; i < 420; i++) stamp(g, kernel, 20 + hash(i) * 130, 72 + (i / 420) * 134 + (i < 40 ? Math.abs(hash(i) - 0.5) * 14 - 6 : 0), 1, hash(i + 900) * TAU);
  g.fillStyle = across(g, 14, 156, [[0, 'rgba(90,30,10,.5)'], [0.2, 'rgba(90,30,10,0)'], [0.8, 'rgba(90,30,10,0)'], [1, 'rgba(90,30,10,.55)']]); g.fillRect(0, 60, 170, 150); g.restore();
  jar(); g.strokeStyle = 'rgba(215,250,245,.6)'; g.lineWidth = 3; g.stroke(); g.fillStyle = 'rgba(255,255,255,.5)'; box(g, 25, 80, 8, 96, 4); g.fill(); g.fillStyle = 'rgba(255,255,255,.28)'; box(g, 38, 84, 4, 60, 2); g.fill();
  g.strokeStyle = 'rgba(225,252,248,.85)'; g.lineWidth = 5; g.beginPath(); g.ellipse(85, 27, 50, 7, 0, 0, TAU); g.stroke();
});

const paintBag = (pops) => sprite(150, 190, (g) => { // a striped paper bag, heaped
  for (let i = 0; i < 24; i++) { const r = Math.floor(i / 8); stamp(g, pops[i % pops.length], 32 + (i % 8) * 12.4 + (r % 2) * 5 + (r === 0 ? 0 : 0), 62 - (2 - r) * 13 + Math.abs((i % 8) - 3.5) * (2 - r) * 4, 0.86, i); }
  const bag = () => { g.beginPath(); g.moveTo(18, 62); for (let i = 0; i < 12; i++) g.lineTo(18 + (i + 0.5) * 9.5, i % 2 ? 62 : 70), g.lineTo(18 + (i + 1) * 9.5, 63); g.lineTo(122, 184); g.lineTo(28, 184); g.closePath(); };
  g.save(); bag(); g.clip(); for (let i = 0; i < 7; i++) { const x = 18 + i * 16.3, t = (q) => 75 + (q - 75) * 0.82; g.fillStyle = i % 2 ? '#fff3da' : '#e23a45'; g.beginPath(); g.moveTo(x, 50); g.lineTo(x + 16.6, 50); g.lineTo(t(x + 16.6), 186); g.lineTo(t(x), 186); g.fill(); }
  g.fillStyle = across(g, 18, 132, [[0, 'rgba(70,8,28,.35)'], [0.22, 'rgba(255,255,255,.12)'], [0.6, 'rgba(70,8,28,0)'], [1, 'rgba(70,8,28,.45)']]); g.fillRect(0, 40, 150, 150); g.restore();
});

// The scoop, seen from the side. The middle of its opening is 0, 0 and the lip is on the left.
const SCOOP = { lip: [-74, -6] };
function drawScoop(g, part) {
  if (part === 'back') { g.fillStyle = '#5f6f7c'; g.beginPath(); g.ellipse(-6, -6, 64, 9, 0, 0, TAU); g.fill(); return; }
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.translate(56, 6); g.rotate(-0.2); g.fillStyle = down(g, -8, 10, [[0, '#dfe9ee'], [1, '#71818e']]); box(g, -8, -5, 34, 10, 4); g.fill(); g.fillStyle = down(g, -11, 11, [[0, '#ffc98f'], [0.4, '#d9824a'], [1, '#87412a']]); box(g, 20, -10, 82, 20, 10); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; box(g, 28, -7, 62, 4, 2); g.fill(); g.restore();
  g.beginPath(); g.moveTo(-76, -7); g.quadraticCurveTo(-58, 38, -30, 40); g.lineTo(32, 40); g.quadraticCurveTo(58, 38, 60, -6); g.quadraticCurveTo(-6, 8, -76, -7); g.closePath(); g.fillStyle = down(g, -8, 42, [[0, '#f7fcff'], [0.3, '#c3d2db'], [0.62, '#8799a6'], [0.8, '#b9c9d2'], [1, '#5d6c79']]); g.fill(); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-76, -7); g.quadraticCurveTo(-6, 8, 60, -6); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 4; g.beginPath(); g.moveTo(-44, 24); g.quadraticCurveTo(-20, 32, 14, 31); g.stroke();
}
// Where each kernel sits in the scoop: the rows you can see fill first.
const HEAP = [[54, -6], [48, -12], [41, -18], [32, -24], [22, -30], [10, -36], [48, 3]].flatMap(([half, y], k) => { const n = Math.round(half * 2 / 9.2) + 1; return Array.from({ length: n }, (_, i) => [-6 + (i / (n - 1) - 0.5) * half * 2, y + hash(k * 20 + i) * 3, hash(k * 9 + i) * TAU]).sort((a, b) => hash(a[0]) - hash(b[0])); });
