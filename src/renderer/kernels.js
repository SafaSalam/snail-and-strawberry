// Loose kernels: they fall through the funnel, rattle into the glass kettle and settle on each other.
function createKernels(onHit) {
  const all = [], R = 5, G = 1500, STEP = 1 / 120; let spare = 0;
  const wall = (k, x, y, keep) => { const v = Math.hypot(k.x - k.px, k.y - k.py) / STEP; if (v > 170 && !k.rang) { onHit(clamp(v / 700, 0.2, 1)); k.rang = 6; } k.x = x; k.y = y; k.px += (k.x - k.px) * (1 - keep); k.py += (k.y - k.py) * (1 - keep); };
  const step = (heat) => {
    for (const k of all) {
      const vx = (k.x - k.px) * 0.996, vy = (k.y - k.py) * 0.996; k.px = k.x; k.py = k.y; k.x += vx; k.y += vy + G * STEP * STEP; k.rot += vx * 0.12; if (k.rang) k.rang--;
      if (heat && k.y > M.rim && Math.random() < 0.004 * heat) { k.py += 0.35 + Math.random() * 0.5; k.px += (Math.random() - 0.5) * 0.8; }
      if (k.hot) { k.px += (Math.random() - 0.5) * k.hot * 0.7; k.py += (Math.random() - 0.3) * k.hot * 0.5; }
    }
    for (let n = 0; n < 2; n++) {
      for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const a = all[i], b = all[j], dx = b.x - a.x, dy = b.y - a.y; if (Math.abs(dy) > R * 2 || Math.abs(dx) > R * 2) continue; const d = Math.hypot(dx, dy) || 0.01, o = R * 2 - d; if (o <= 0) continue; const X = dx / d * o * 0.5, Y = dy / d * o * 0.5; a.x -= X; a.y -= Y; b.x += X; b.y += Y; a.px += (a.x - a.px) * 0.03; b.px += (b.x - b.px) * 0.03; }
      for (const k of all) {
        const dx = k.x - M.x;
        if (k.y > 40 && k.y <= 92 && Math.abs(dx) > 58) wall(k, M.x + Math.sign(dx) * 58, k.y, 0.4);
        if (k.y > 92 && k.y < 206) { const half = (k.y < 146 ? 66 - (k.y - 92) / 54 * 48 : 18) - R; if (Math.abs(dx) > half) wall(k, M.x + Math.sign(dx) * half, k.y, 0.75); }
        else if (k.y > M.rim - 46) { const a = M.a - R - 2, b = M.b - R - 2; if (k.y < M.rim) { if (Math.abs(dx) > a) wall(k, M.x + Math.sign(dx) * a, k.y, 0.6); } else { const e = Math.hypot(dx / a, (k.y - M.rim) / b); if (e > 1) wall(k, M.x + dx / e, M.rim + (k.y - M.rim) / e, 0.7); } }
      }
    }
  };
  return {
    all, count: () => all.length, ready: () => all.filter((k) => k.y > M.rim - 20),
    drop(x, y, vx, vy) { all.push({ x, y, px: x - vx * STEP, py: y - vy * STEP, rot: Math.random() * TAU, rang: 0, hot: 0 }); },
    fill(n) { for (let i = 0; i < n; i++) this.drop(M.x + (hash(i) - 0.5) * 120, M.rim + 40 - i * 0.6, 0, 0); for (let i = 0; i < 240; i++) step(0); },
    kick(x, y, force) { for (const k of all) { const d = Math.hypot(k.x - x, k.y - y); if (d < 46) { const f = (1 - d / 46) * force; k.px -= (k.x - x) / (d || 1) * f; k.py += f * 0.8; } } },
    remove(k) { all.splice(all.indexOf(k), 1); },
    tick(dt, heat) { spare = Math.min(spare + dt, 0.06); while (spare >= STEP) { spare -= STEP; step(heat); } },
  };
}
// The heap at the bottom of the glass: a row of heights that grows where popcorn lands.
function createPile() {
  const W = 340, N = 68, H = new Float32Array(N), c = sprite(360, 260, () => {}), g = c.c.getContext('2d'), x0 = M.x - W / 2, col = (x) => clamp(Math.round((x - x0) / W * (N - 1)), 0, N - 1); let n = 0;
  return {
    canvas: c, count: () => n, top: (x) => M.floor - H[col(x)] - 8,
    // Where a piece ends up if it touches down at x: it rolls to the nearest dip.
    rest(x) { let i = col(x); for (let s = 0; s < 30; s++) { let b = i; for (let d = -4; d <= 4; d++) if (i + d >= 1 && i + d < N - 1 && H[i + d] < H[b] - 6) b = i + d; if (b === i) break; i = b; } const X = x0 + i / (N - 1) * W; return [clamp(X + (Math.random() - 0.5) * 8, x0 + 8, x0 + W - 8), M.floor - H[i] - 5 - Math.random() * 6]; },
    add(s, x, y, k, r) { n++; g.save(); g.shadowColor = 'rgba(110,45,10,.55)'; g.shadowBlur = 7; g.shadowOffsetY = 2; stamp(g, s, x - M.x + 180, y - M.floor + 245, k, r); g.restore(); for (let i = 0; i < N; i++) { const d = (x0 + i / (N - 1) * W - x) / 17; if (Math.abs(d) < 1) H[i] += 13 * Math.sqrt(1 - d * d) * Math.max(0.05, 1 - H[i] / 135); } },
  };
}
