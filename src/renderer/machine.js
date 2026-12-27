// A popcorn machine for working hours. One kernel is one minute: it pops when the minute is up.
function createMachine({ speed = 1, kernels = 0, part = 0, log = [], onPop = () => {}, onReady = () => {}, onSound = () => {}, still = false, font = 'sans-serif' } = {}) {
  // Everything is placed around the machine; SHIFT puts the machine in the middle of the window.
  const MOST = 120, HOLD = 60, TUNE_LENGTH = 17.2, BAR = 0.99, SHIFT = 70, TAKE = [576, 322], REST = [768, 382], LIFT = [768, 316], POUR = [517, 34];
  const S = { t: 0, on: false, part, load: 0, hops: [], outs: [], scoop: { x: REST[0], y: REST[1], a: 0, mode: 'rest', wait: 0 }, press: null, pops: [], steam: [], light: 0.35, flash: 0, shake: 0, cheer: 0, week: false, open: 0, page: 9, over: '', look: [0, 0], used: false, hot: null, log };
  const kernel = paintKernel(false), ember = paintKernel(true), pops = [3, 14, 29, 41, 58, 77].map(paintPopcorn), room = sprite(1000, 660, ROOM.paint), back = paintBack(), front = paintFront(), jar = paintJar(kernel), bag = paintBag(pops), pile = createPile();
  const corn = createKernels((v) => onSound('clink', v));
  const today = () => week(S.log, new Date())[6].total, settle = () => { const r = pile.rest(M.x + (Math.random() - 0.5) * 300); pile.add(pops[Math.floor(Math.random() * 6)], r[0], r[1], 0.78 + Math.random() * 0.2, Math.random() * TAU); };
  const full = (n) => n <= 130 ? n : 130 + Math.min(110, (n - 130) * 0.3); for (let i = Math.floor(full(today())); i > 0; i--) settle(); if (kernels) corn.fill(Math.min(kernels, MOST));
  const left = () => corn.count() + (S.scoop.mode === 'pour' ? S.load : 0), space = () => Math.min(HOLD, MOST - corn.count());
  const inScoop = (i) => { const s = S.scoop, [x, y, r] = HEAP[i], c = Math.cos(s.a), n = Math.sin(s.a); return [s.x + x * c - y * n, s.y + x * n + y * c, r + s.a]; };
  // The tune and the dancing stop as soon as the user does anything.
  const hush = () => { if (S.cheer > 0) { S.cheer = 0; onSound('hush'); } };
  const add = (d) => {
    hush();     if (S.scoop.mode === 'pour') return false; S.used = true;
    if (d > 0 && S.load < space()) { S.hops.push({ i: S.load, t: 0, x: REST[0] + (Math.random() < 0.5 ? -1 : 1) * (50 + Math.random() * 14), y: 436 }); S.load++; onSound('fill', S.load); return true; }
    if (d < 0 && S.load > 0) { S.load--; S.hops = S.hops.filter((h) => h.i < S.load); const [x, y] = inScoop(S.load); S.hops.push({ out: true, t: 0, x, y }); onSound('back'); return true; } return false;
  };
  // Too many? They hop up through the funnel and back into the jar. The one about to pop goes last.
  const take = () => {
    if (S.scoop.mode === 'pour') return false; const k = corn.ready().sort((a, b) => (a === S.hot) - (b === S.hot) || a.y - b.y)[0]; if (!k) return false;
    corn.remove(k); if (S.hot === k) S.hot = null; S.outs.push({ x: k.x, y: k.y, t: 0 }); onSound('back'); if (!corn.count()) { S.on = false; S.part = 0; } return true;
  };
  const pour = () => { hush(); if (S.load && S.scoop.mode !== 'pour') { S.scoop.mode = 'pour'; S.scoop.wait = 0; S.scoop.each = clamp(2 / S.load, 0.028, 0.09); S.hops = []; } };
  const pop = (k, quiet) => {
    corn.remove(k); S.hot = null; onPop(1); if (quiet) { settle(); return; }
    corn.kick(k.x, k.y, 2.4); const way = k.x < M.x ? (Math.random() < 0.75 ? -1 : 1) : (Math.random() < 0.75 ? 1 : -1); S.pops.push({ x: k.x, y: Math.min(k.y, M.rim + 10), vx: way * (125 + Math.random() * 95), vy: -(330 + Math.random() * 90), rot: Math.random() * TAU, vr: way * (3 + Math.random() * 6), t: 0, s: Math.floor(Math.random() * 6), k: 0.82 + Math.random() * 0.2 });
    S.flash = 1; if (!still) { S.shake = 1; for (let i = 0; i < 5; i++) S.steam.push({ x: k.x + (Math.random() - 0.5) * 20, y: M.rim - 4, vx: (Math.random() - 0.5) * 26, vy: -30 - Math.random() * 30, t: 0, r: 10 + Math.random() * 12 }); } onSound('pop');
  };
  const near = (x, y, X, Y, r) => Math.hypot(x - X, y - Y) < r, words = () => S.cheer > 0 ? 'Popcorn is ready!' : left() ? (S.on || S.scoop.mode === 'pour' ? '' : 'Resting: ') + left() + (left() === 1 ? ' kernel' : ' kernels') + (S.on ? ' to go' : '') : 'Popcorn';
  return {
    state: S, corn, pile, left, add, pour, take,
    hit(X, y) { const x = X - SHIFT; if (S.week) return 'page'; const s = S.scoop; if (S.load && s.mode === 'rest') { if (near(x, y, 676, 226, 24)) return 'less'; if (near(x, y, 860, 226, 24)) return 'more'; } if (S.load && s.mode !== 'pour' && x > s.x - 84 && x < s.x + 156 && y > s.y - 50 && y < s.y + 48) return 'scoop'; if (corn.count() && s.mode !== 'pour' && near(x, y, ...TAKE, 24)) return 'take'; if (x > 682 && x < 854 && y > 330 && y < 600) return 'jar'; if (x > 20 && x < 164 && y > 420 && y < 600) return 'bag'; if (x > 216 && x < 644 && y > 90 && y < 600) return 'machine'; return ''; },
    down(X, y) { const x = X - SHIFT, h = this.hit(X, y); hush(); S.look = [x, y]; if (h === 'page' || h === 'bag') this.toggleBook(); if (h === 'machine') this.toggle(); if (h === 'jar' || h === 'more' || h === 'less') { add(h === 'less' ? -1 : 1); S.press = { d: h === 'less' ? -1 : 1, t: 0, next: 0.38 }; } if (h === 'take') { take(); S.press = { d: -2, t: 0, next: 0.38 }; } if (h === 'scoop') { S.press = { drag: true, x, y, dx: S.scoop.x - x, dy: S.scoop.y - y, moved: false }; S.scoop.mode = 'held'; } return h; },
    move(X, y) { const x = X - SHIFT; S.look = [x, y]; S.over = this.hit(X, y); const p = S.press; if (p && p.drag && Math.hypot(x - p.x, y - p.y) > 7) p.moved = true; },
    up() { const p = S.press; S.press = null; if (!p || !p.drag) return; S.scoop.mode = 'rest'; if (!p.moved || S.scoop.x < 640) pour(); },
    toggle() { hush(); if (!left()) return; S.on = !S.on; onSound(S.on ? 'on' : 'off'); if (S.on) onSound('sizzle'); },
    toggleBook() { hush(); S.week = !S.week; S.over = ''; if (S.week) S.page = 0; onSound(S.week ? 'open' : 'close'); },
    label() { return S.week ? 'This week. Today: ' + spell(today()) : S.load ? S.load + ' kernels in the scoop, ' + S.load + ' minutes. ' + words() : words(); },
    tick(real) {
      const dt = Math.min(real, 0.05), s = S.scoop, p = S.press, ease = (o, k, to, v) => { o[k] += (to - o[k]) * Math.min(1, dt * v); }; S.t += dt;
      // Holding the jar or a button keeps going, faster and faster.
      if (p && p.d) { p.t += real; while (p.t > p.next) { if (!(p.d === -2 ? take() : add(p.d))) { p.next = Infinity; break; } p.next += clamp(0.14 - p.t * 0.035, 0.035, 0.14); } }
      if (s.mode === 'held') { ease(s, 'x', S.look[0] + p.dx, 22); ease(s, 'y', S.look[1] + p.dy, 22); ease(s, 'a', clamp((S.look[0] + p.dx - s.x) * 0.012, -0.35, 0.35), 10); }
      if (s.mode === 'rest') { const up = (p && p.d) || S.hops.length || S.outs.length ? LIFT : REST, far = Math.abs(s.x - REST[0]) > 60; ease(s, 'x', REST[0], 7); ease(s, 'y', far ? LIFT[1] - 60 : up[1], 8); ease(s, 'a', 0, 8); } // it sits in the mouth of the jar
      if (s.mode === 'pour') {
        ease(s, 'x', POUR[0], 6.5); ease(s, 'y', POUR[1], 6.5); const there = near(s.x, s.y, POUR[0], POUR[1], 9); if (there) ease(s, 'a', S.load ? -0.42 - 0.3 * Math.min(1, s.wait) : -0.5, 7);
        if (there && s.a < -0.36) { s.wait += dt; while (S.load && s.wait > s.each) { s.wait -= s.each; S.load--; const c = Math.cos(s.a), n = Math.sin(s.a), [lx, ly] = SCOOP.lip; corn.drop(s.x + lx * c - ly * n + Math.random() * 14, s.y + lx * n + ly * c - 4 - Math.random() * 6, -30 - Math.random() * 40, 20 + Math.random() * 60); } if (!S.load) { s.mode = 'rest'; if (!S.on) { S.on = true; onSound('on'); } onSound('sizzle'); } }
      }
      for (const h of S.hops) h.t += dt / 0.3; S.hops = S.hops.filter((h) => h.t < 1); for (const h of S.outs) h.t += dt / 0.9; S.outs = S.outs.filter((h) => h.t < 1);
      // The clock: one kernel for every minute the heat is on.
      const cooking = S.on && corn.ready().length > 0; if (cooking) {
        S.part += real * speed / 60; let n = 0; while (S.part >= 1 && corn.count()) { const ready = corn.ready(); if (!ready.length) break; S.part -= 1; pop(S.hot && ready.includes(S.hot) ? S.hot : ready[Math.floor(Math.random() * ready.length)], n++ > 2); }
        if (corn.count() && !S.hot) { const r = corn.ready().sort((a, b) => a.y - b.y); S.hot = r[Math.floor(Math.random() * Math.min(r.length, 1 + r.length * 0.4))] || null; } if (S.hot) S.hot.hot = still ? 0 : clamp(1 - (1 - S.part) * 60 / speed / Math.min(3, 40 / speed), 0, 1);
        if (!corn.count() && s.mode !== 'pour') { S.on = false; S.part = 0; S.cheer = TUNE_LENGTH; onSound('ready'); onReady(); }
      }
      corn.tick(dt, cooking && !still ? 1 : 0);
      for (const q of S.pops) {
        q.t += dt; if (q.to) { q.slide += dt / 0.22; const e = Math.min(1, q.slide); q.x = q.from[0] + (q.to[0] - q.from[0]) * e; q.y = q.from[1] + (q.to[1] - q.from[1]) * e; q.rot += q.vr * dt * (1 - e); if (e >= 1) { q.done = true; pile.add(pops[q.s], q.x, q.y, q.k, q.rot); } continue; }
        q.vy += 900 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.vr * dt; if (q.x < M.left + 16 || q.x > M.right - 16) { q.x = clamp(q.x, M.left + 16, M.right - 16); q.vx *= -0.45; } if (q.y < 240) { q.y = 240; q.vy = Math.abs(q.vy) * 0.3; }
        if (q.vy > 0 && q.y > M.rim - 14 && q.y < M.rim + 20 && Math.abs(q.x - M.x) < M.a + 14) { q.y = M.rim - 14; q.vy = -190; q.vx = (q.x < M.x ? -1 : 1) * (120 + Math.random() * 60); }
        if (q.vy > 0 && q.y >= pile.top(q.x)) { q.from = [q.x, q.y]; q.to = pile.rest(q.x); q.slide = 0; onSound('land'); }
      } S.pops = S.pops.filter((q) => !q.done);
      if (cooking && !still && Math.random() < dt * 1.6) S.steam.push({ x: M.x + (Math.random() - 0.5) * 120, y: M.rim - 6, vx: (Math.random() - 0.5) * 12, vy: -16 - Math.random() * 14, t: 0, r: 12 + Math.random() * 14 });
      for (const q of S.steam) { q.t += dt / 2.4; q.x += q.vx * dt; q.y += q.vy * dt; } S.steam = S.steam.filter((q) => q.t < 1);
      ease(S, 'light', S.on || S.cheer > 0 ? 1 : 0.35, 4); ease(S, 'open', S.week ? 1 : 0, 9); S.page += dt; S.flash = Math.max(0, S.flash - dt * 3.5); S.shake = Math.max(0, S.shake - dt * 3); S.cheer = Math.max(0, S.cheer - dt);
    },
    draw(g) {
      const t = S.t, L = S.light, corns = (list) => { for (const k of list) { stamp(g, kernel, k.x, k.y, 1, k.rot); if (k.hot > 0.02) stamp(g, ember, k.x, k.y, 1 + k.hot * 0.25, k.rot, k.hot); } };
      g.save(); g.drawImage(room.c, 0, 0, 1000, 660); ROOM.rain(g, still ? 0 : t); g.translate(SHIFT, 0); g.drawImage(back.c, 0, 0, 1000, 660);
      g.save(); g.globalCompositeOperation = 'screen'; glow(g, 430, 380, 520, '#ffa24a', 0.24 * L + S.flash * 0.05); g.save(); g.translate(430, 606); g.scale(1, 0.13); glow(g, 0, 0, 460, '#ffb060', 0.7 * L); g.restore();
      g.beginPath(); g.rect(M.left, M.roof, 360, 330); g.clip(); glow(g, 430, 236, 330, '#ffd98a', 0.95 * L); glow(g, 430, 500, 300, '#ffb45a', 0.7 * L); g.restore();
      // the heap of popcorn, one piece for each minute done today
      const song = TUNE_LENGTH - S.cheer - 0.7, dance = still || S.cheer <= 0 || song < 0 ? 0 : clamp(S.cheer, 0, 1), beat = (song / BAR * 3) % 3, hop = dance * Math.sin((beat % 1) * Math.PI) * (beat < 1 ? 11 : 5); g.save(); g.beginPath(); g.rect(M.left, M.roof, 360, 330); g.clip(); g.translate(0, -hop); g.drawImage(pile.canvas.c, M.x - 180, M.floor - 245, 360, 260); g.restore();
      if (dance) for (let i = 0; i < 7; i++) { const x = 282 + i * 49, q = (song / BAR + (i % 2) / 2 + 1) % 1; stamp(g, pops[i % 6], x, pile.top(x) + 6 - Math.sin(q * Math.PI) * (44 + hash(i) * 34) * dance, 0.9, q * TAU * (i % 2 ? 1 : -1)); }
      // the kettle hangs from the roof
      const sway = Math.sin(t * 31) * S.shake * 2.2; g.save(); g.translate(sway, 0); g.lineCap = 'round'; for (const x of [M.x - M.a - 10, M.x + M.a + 10]) { g.strokeStyle = '#7d4a22'; g.lineWidth = 8; g.beginPath(); g.moveTo(x, 206); g.lineTo(x, M.rim + 2); g.stroke(); g.strokeStyle = '#f0c06a'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 1.5, 206); g.lineTo(x - 1.5, M.rim); g.stroke(); }
      const heat = S.on ? 1 : 0.12; g.strokeStyle = '#4b2018'; g.lineWidth = 8; g.beginPath(); g.ellipse(M.x, M.rim + 8, M.a - 10, M.b + 2, 0, 0.75, Math.PI - 0.75); g.stroke(); g.save(); g.shadowColor = '#ff7a2c'; g.shadowBlur = 24 * heat; g.strokeStyle = S.on ? '#ff9a4a' : '#8a4630'; g.lineWidth = 4; g.stroke(); g.restore();
      const bowl = () => { g.beginPath(); g.moveTo(M.x - M.a, M.rim); g.bezierCurveTo(M.x - M.a, M.rim + M.b * 0.56, M.x - M.a * 0.56, M.rim + M.b, M.x, M.rim + M.b); g.bezierCurveTo(M.x + M.a * 0.56, M.rim + M.b, M.x + M.a, M.rim + M.b * 0.56, M.x + M.a, M.rim); g.closePath(); };
      bowl(); g.fillStyle = down(g, M.rim, M.rim + M.b, [[0, 'rgba(255,236,200,.10)'], [1, 'rgba(255,190,110,.32)']]); g.fill(); g.strokeStyle = '#a8602c'; g.lineWidth = 7; g.beginPath(); g.ellipse(M.x, M.rim, M.a + 3, 11, 0, Math.PI, TAU); g.stroke();
      corns(corn.all.filter((k) => k.y > 190)); bowl(); g.strokeStyle = 'rgba(255,248,230,.55)'; g.lineWidth = 2.5; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 5; g.beginPath(); g.ellipse(M.x, M.rim, M.a - 13, M.b - 13, 0, 2.35, 2.95); g.stroke();
      g.strokeStyle = across(g, M.x - M.a, M.x + M.a, [[0, '#8e4a22'], [0.3, '#ffd59a'], [0.6, '#c87a3a'], [1, '#7c3c1c']]); g.lineWidth = 8; g.beginPath(); g.ellipse(M.x, M.rim, M.a + 3, 11, 0, 0, Math.PI); g.stroke(); g.restore();
      for (const q of S.steam) { g.fillStyle = ball(g, q.x, q.y, q.r * (1 + q.t * 1.6), [[0, 'rgba(255,246,228,' + 0.3 * Math.sin(q.t * Math.PI) + ')'], [1, 'rgba(255,246,228,0)']]); ell(g, q.x, q.y, q.r * (1 + q.t * 1.6)); }
      for (const q of S.pops) { const grow = clamp(q.t / 0.13, 0, 1); if (q.t < 0.16) { g.save(); g.globalCompositeOperation = 'screen'; glow(g, q.x, q.y, 60, '#fff0b0', 1 - q.t / 0.16); g.restore(); } stamp(g, pops[q.s], q.x, q.y, q.k * (0.35 + 0.65 * grow + 0.22 * Math.sin(grow * Math.PI)), q.rot); }
      g.drawImage(front.c, 0, 0, 1000, 660);
      for (let i = 0; i < 10; i++) { const x = 259.8 + i * 37.8, lit = S.cheer > 0 && !still ? (Math.floor(song / BAR * 3) + 30 + i) % 3 === 0 ? 1 : 0.25 : L * (0.75 + 0.25 * S.flash); g.save(); g.globalCompositeOperation = 'screen'; glow(g, x, 204, 24, '#ffcf6e', lit * 0.8); g.restore(); g.fillStyle = ball(g, x, 204, 5.5, [[0, '#fffbe2'], [0.6, lit > 0.5 ? '#ffe08a' : '#c99a5a'], [1, '#b06a24']]); ell(g, x, 204, 5); }
      // name plate and switch
      g.fillStyle = '#8e1029'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '25px ' + font; g.fillText(words(), 397, 567.5);
      g.fillStyle = ball(g, 583, 566, 19, [[0, '#ffe9a8'], [0.7, '#c88a3c'], [1, '#7d4a1f']], 577, 559); ell(g, 583, 566, 18); g.save(); g.translate(583, 566); g.rotate(S.on ? 0.7 : -0.7); g.fillStyle = '#6d1626'; box(g, -3.5, -15, 7, 22, 3.5); g.fill(); g.restore(); g.save(); g.globalCompositeOperation = 'screen'; glow(g, 550, 566, 16, S.on ? '#7dff9a' : '#ff6a4a', S.on ? 0.9 : 0.25); g.restore(); g.fillStyle = S.on ? '#b6ffc0' : '#7c2a2a'; ell(g, 550, 566, 4.5);
      if (corn.count() && S.scoop.mode !== 'pour') { this.button(g, ...TAKE, false, S.over === 'take'); if (S.over === 'take') this.words(g, 'Take some out', M.x, 426, 24, 1, '#fff3da'); }
      // glass funnel on the roof
      const cone = () => { g.beginPath(); g.moveTo(364, 92); g.lineTo(412, 146); g.lineTo(448, 146); g.lineTo(496, 92); }; cone(); g.fillStyle = 'rgba(200,245,240,.14)'; g.fill(); g.strokeStyle = 'rgba(225,250,245,.35)'; g.lineWidth = 2; g.beginPath(); g.ellipse(430, 92, 66, 9, 0, Math.PI, TAU); g.stroke(); corns(corn.all.filter((k) => k.y <= 146)); cone(); g.strokeStyle = 'rgba(230,252,248,.75)'; g.lineWidth = 3; g.stroke(); g.strokeStyle = across(g, 364, 496, BRASS); g.lineWidth = 5; g.beginPath(); g.ellipse(430, 92, 66, 9, 0, 0, Math.PI); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 4; g.beginPath(); g.moveTo(386, 106); g.lineTo(408, 131); g.stroke();
      for (const h of S.outs) { const q = h.t / 0.4, w = (h.t - 0.4) / 0.6, x = q < 1 ? h.x + (M.x - h.x) * Math.min(1, q * 2.5) : M.x + 312 * w, y = q < 1 ? h.y + (62 - h.y) * (1 - (1 - q) ** 2) : 62 - 150 * w + 520 * w * w; if (y < 142 || y > 212 || x > 650) stamp(g, kernel, x, y, 1, h.t * 14); }
      stamp(g, bag, 92, 502 - (S.over === 'bag' && !still ? Math.abs(Math.sin(t * 6)) * 5 : 0)); const inJar = S.scoop.mode === 'rest' && S.scoop.y > 350; if (inJar) this.scoop(g); stamp(g, jar, 768, 490); if (!inJar) this.scoop(g); this.count(g);
      if (S.over === 'bag' && !S.press) this.words(g, 'your week', 92, 398, 26); if (!S.used && !left()) { this.words(g, 'Hold the jar', 768, 302 + (still ? 0 : Math.sin(t * 3) * 3), 28); }
      g.restore(); if (S.open > 0.01) this.journal(g);
    },
    scoop(g) {
      const s = S.scoop; g.save(); g.translate(s.x, s.y); g.rotate(s.a); drawScoop(g, 'back'); g.restore(); const busy = new Set(S.hops.filter((h) => !h.out).map((h) => h.i)); for (let i = 0; i < S.load; i++) if (!busy.has(i)) { const [x, y, r] = inScoop(i); stamp(g, kernel, x, y, 1, r); }
      for (const h of S.hops) { const to = h.out ? [REST[0] + 58, 440] : inScoop(h.i), q = h.t; stamp(g, kernel, h.x + (to[0] - h.x) * q, h.y + (to[1] - h.y) * q - Math.sin(q * Math.PI) * 46, 1, q * 7); }
      g.save(); g.translate(s.x, s.y); g.rotate(s.a); drawScoop(g, 'front'); g.restore();
    },
    count(g) {
      if (S.load && S.scoop.mode === 'rest' && Math.abs(S.scoop.x - REST[0]) < 40) { ROOM.tag(g, 768, 226); this.words(g, String(S.load), 768, 214, 54, 1, ROOM.tagInk); this.words(g, S.load === 1 ? 'minute' : 'minutes', 768, 251, 21, 1, ROOM.tagInk); for (const [x, sign] of [[676, 0], [860, 1]]) this.button(g, x, 226, sign, S.over === (sign ? 'more' : 'less')); this.words(g, 'Tap the scoop to pour', 768, 300, 22); }
    },
    button(g, x, y, plus, hot) { g.fillStyle = hot ? '#ff5a58' : '#d5303d'; ell(g, x, y, 20); g.strokeStyle = '#ffe3b0'; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, 20, 0, TAU); g.stroke(); g.lineWidth = 4; g.lineCap = 'round'; g.strokeStyle = '#fff3da'; g.beginPath(); g.moveTo(x - 8, y); g.lineTo(x + 8, y); if (plus) { g.moveTo(x, y - 8); g.lineTo(x, y + 8); } g.stroke(); },
    words(g, s, x, y, size, a = 1, ink) { g.save(); g.globalAlpha *= a; g.font = size + 'px ' + font; g.textAlign = 'center'; g.textBaseline = 'middle'; if (ink) g.fillStyle = ink; else { g.shadowColor = S.open > 0.5 ? 'rgba(4,24,36,.9)' : ROOM.shade; g.shadowBlur = 12; g.fillStyle = S.open > 0.5 ? '#fff3da' : ROOM.ink; } g.fillText(s, x, y); g.fillText(s, x, y); g.restore(); },
    journal(g) { // a bag for every day, bigger for longer ones
      const days = week(S.log, new Date()), o = S.open, spring = (q) => q <= 0 ? 0 : q >= 1 || still ? 1 : 1 - Math.cos(q * 9) * Math.exp(-q * 5); g.save(); g.globalAlpha = o; g.fillStyle = 'rgba(7,33,46,.95)'; g.fillRect(0, 0, 1000, 660); this.words(g, 'This week', 500, 96, 48); this.words(g, 'Today: ' + spell(days[6].total), 500, 146, 27); g.fillStyle = 'rgba(255,214,150,.35)'; g.fillRect(60, 520, 880, 2);
      days.forEach((d, i) => { const x = 116 + i * 128, k = d.total ? clamp(0.32 + d.total / 420, 0.36, 1) * spring((S.page - 0.1 - i * 0.07) / 0.8) : 0; if (k > 0) stamp(g, bag, x, 521 - 89 * k, k); this.words(g, i === 6 ? 'Today' : d.name, x, 558, 26, d.total || i === 6 ? 1 : 0.5); }); g.restore();
    },
  };
}
