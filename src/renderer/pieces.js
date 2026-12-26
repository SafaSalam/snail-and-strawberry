// The still parts of the picture, painted once: garden out of focus, the leaf, the strawberry.
function paintGarden(late) { return sprite(1000, 660, (g) => {
  const c = late ? ['#120b2c', '#2a1450', '#54245f', '#3a1c4a'] : ['#2b1a55', '#5d2c74', '#b0527f', '#7a3a66'];
  g.fillStyle = down(g, 0, 660, c.map((x, i) => [i / 3, x])); g.fillRect(0, 0, 1000, 660);
  glow(g, 430, 300, 520, late ? '#8a3f8f' : '#ff8fa0', 0.42); glow(g, 900, 90, 420, late ? '#4b4aa8' : '#ffb98a', 0.36); glow(g, 80, 560, 380, late ? '#1f5a6b' : '#3d7a78', 0.5);
  // lights in a garden far behind, out of focus
  for (let i = 0; i < 22; i++) { const x = hash(i) * 1000, y = 30 + hash(i + 50) * 430, r = 9 + Math.pow(hash(i + 90), 2) * 42, a = (0.05 + hash(i + 20) * 0.11) * (r > 34 ? 0.6 : 1), k = ['#ffc49a', '#ff9dbb', '#c5a5ff', '#9fd8ff'][i % 4]; g.fillStyle = ball(g, x, y, r, [[0, rgba(k, a)], [0.82, rgba(k, a * 1.25)], [0.94, rgba(k, a * 1.7)], [1, rgba(k, 0)]]); ell(g, x, y, r); }
}); }
const leafTop = (x) => 520 + Math.pow((x - 470) / 560, 2) * 74 - Math.sin((x + 60) / 190) * 3;
function paintLeaf() { return sprite(1000, 660, (g) => {
  const edge = () => { g.beginPath(); g.moveTo(-20, 680); for (let x = -20; x <= 1020; x += 20) g.lineTo(x, leafTop(x)); g.lineTo(1020, 680); g.closePath(); };
  edge(); g.fillStyle = down(g, 500, 660, [[0, '#4f9a86'], [0.25, '#226356'], [1, '#0a2430']]); g.fill(); g.save(); g.clip();
  g.lineCap = 'round'; for (let i = -7; i < 17; i++) { const x = i * 84 + 20; g.strokeStyle = 'rgba(170,240,205,.17)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, 700); g.quadraticCurveTo(x + 46, 590, x + 150, leafTop(x + 150) + 2); g.stroke(); g.strokeStyle = 'rgba(0,20,30,.2)'; g.lineWidth = 9; g.beginPath(); g.moveTo(x + 9, 700); g.quadraticCurveTo(x + 55, 592, x + 158, leafTop(x + 158) + 4); g.stroke(); }
  g.fillStyle = down(g, 560, 660, [[0, 'rgba(8,10,34,0)'], [1, 'rgba(8,10,34,.75)']]); g.fillRect(0, 540, 1000, 120); g.restore();
  g.strokeStyle = 'rgba(214,255,224,.75)'; g.lineWidth = 2.4; g.beginPath(); for (let x = -20; x <= 1020; x += 20) g.lineTo(x, leafTop(x) + 1); g.stroke();
  // dew
  for (const [x, dy, r] of [[86, 22, 15], [126, 44, 7], [866, 30, 19], [908, 62, 9], [806, 74, 6], [560, 82, 11], [300, 70, 8]]) { const y = leafTop(x) + dy; g.fillStyle = 'rgba(4,18,30,.4)'; ell(g, x + 3, y + r * 0.75, r, r * 0.45); g.fillStyle = ball(g, x, y, r, [[0, 'rgba(255,190,215,.55)'], [0.55, 'rgba(120,200,190,.3)'], [0.9, 'rgba(220,255,240,.55)'], [1, 'rgba(255,255,255,.75)']], x + r * 0.2, y + r * 0.45); ell(g, x, y, r, r * 0.86); g.fillStyle = 'rgba(255,255,255,.95)'; ell(g, x - r * 0.35, y - r * 0.38, r * 0.2, r * 0.14, -0.6); }
}); }
const berryPath = (g) => { g.beginPath(); g.moveTo(0, 82); g.bezierCurveTo(-34, 70, -72, 14, -64, -26); g.bezierCurveTo(-56, -62, -20, -56, 0, -50); g.bezierCurveTo(20, -56, 56, -62, 64, -26); g.bezierCurveTo(72, 14, 34, 70, 0, 82); g.closePath(); };
function paintBerry() { return sprite(180, 200, (g) => {
  g.translate(90, 98); berryPath(g); g.fillStyle = ball(g, 0, 6, 104, [[0, '#ff8a7c'], [0.3, '#f73c57'], [0.7, '#c5123f'], [1, '#6d0a3a']], -24, -22); g.fill(); g.save(); g.clip();
  for (let j = 0; j < 7; j++) for (let i = -3; i <= 3; i++) { const v = -40 + j * 18, wide = 1 - Math.pow((v + 14) / 104, 2) * 0.7, x = (i + (j % 2) * 0.5) * 20 * wide, y = v + Math.abs(x) * -0.1; g.fillStyle = 'rgba(96,4,40,.5)'; ell(g, x, y + 0.8, 4.4, 5.8); g.fillStyle = '#ffd98a'; ell(g, x, y, 2.3, 3.8); g.fillStyle = 'rgba(255,255,255,.75)'; ell(g, x - 0.7, y - 1.4, 0.8, 1.2); }
  g.fillStyle = ball(g, -28, -22, 34, [[0, 'rgba(255,240,240,.75)'], [0.4, 'rgba(255,220,225,.28)'], [1, 'rgba(255,220,225,0)']]); ell(g, -28, -20, 20, 32, 0.35); g.restore();
  g.save(); berryPath(g); g.clip(); berryPath(g); g.strokeStyle = 'rgba(255,170,190,.55)'; g.lineWidth = 4; g.stroke(); g.restore();
}); }
function paintCrown() { return sprite(180, 110, (g) => { g.translate(90, 62); for (let i = 0; i < 7; i++) { g.save(); g.rotate(-Math.PI - 0.32 + i * 0.63); g.beginPath(); g.moveTo(0, -7); g.quadraticCurveTo(28, -15, 52, 3 + (i % 2) * 5); g.quadraticCurveTo(26, 13, 0, 8); g.closePath(); g.fillStyle = ramp(g.createLinearGradient(0, 0, 52, 0), [[0, '#2c7a58'], [1, i % 2 ? '#a6e08a' : '#7fcb84']]); g.fill(); g.strokeStyle = 'rgba(225,255,205,.55)'; g.lineWidth = 1.2; g.stroke(); g.restore(); } }); }
