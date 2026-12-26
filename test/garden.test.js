const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const dir = path.join(__dirname, '../src/renderer');
const { spell, week, dayKey } = require(path.join(dir, 'words.js'));

// Painting is not under test here, so the drawing context accepts anything.
const ctx = () => new Proxy({}, { get: (o, k) => k in o ? o[k] : k === 'createImageData' ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : /Gradient$/.test(String(k)) ? () => ({ addColorStop() {} }) : () => {} });
function make(options) {
  const box = vm.createContext({ document: { createElement: () => ({ getContext: ctx }) }, Uint8ClampedArray, Float32Array });
  vm.runInContext(['paint', 'shell', 'riders', 'effects', 'pieces', 'words', 'garden'].map((f) => fs.readFileSync(path.join(dir, f + '.js'), 'utf8')).join('\n') + '\nthis.make = createGarden;', box);
  return box.make(options);
}
const run = (g, seconds) => { for (let i = 0; i < seconds; i++) g.tick(1); };
const dragTo = (g, u) => { const a = g.pose(); g.down(a[0], a[1]); for (let i = 1; i <= 20; i++) { const p = g.where(g.state.u + (u - g.state.u) * i / 20); g.move(p[0], p[1]); } g.up(); };

test('time is told in words, never digits', () => { for (let m = 0; m < 900; m++) assert.doesNotMatch(spell(m), /\d/); assert.equal(spell(30), 'about half an hour'); assert.equal(spell(90), 'an hour and a half'); assert.equal(spell(150), 'two and a half hours'); });
test('nothing is counted until the snail is moved', () => { const g = make({ minutes: 120 }); run(g, 300); assert.equal(g.state.worked, 0); });
test('the snail arrives after the time it was given', () => {
  const got = []; let arrived = 0; const g = make({ minutes: 120, onSession: (m) => got.push(m), onArrive: () => arrived++ });
  dragTo(g, 0.75); const left = g.left(); assert.ok(Math.abs(left - 30) < 4, 'about half an hour: ' + left);
  run(g, Math.floor(left * 60) - 5); assert.equal(arrived, 0); run(g, 10); assert.equal(arrived, 1); assert.deepEqual(got, [Math.round(left)]);
});
test('a nap stops the walk and the counting', () => { const g = make({ minutes: 120 }); dragTo(g, 0.5); g.nap(); const u = g.state.u, w = g.state.worked; run(g, 600); assert.equal(g.state.u, u); assert.equal(g.state.worked, w); g.nap(); run(g, 60); assert.ok(g.state.u > u); });
test('the strawberry grows back for the next session', () => { const g = make({ minutes: 120 }); dragTo(g, 0.95); run(g, 3600); assert.equal(g.state.eat, 1); dragTo(g, 0.8); assert.equal(g.state.eat, 0); assert.ok(g.state.going); });
test('quitting part way keeps the work done so far', () => { const got = []; const g = make({ minutes: 120, onSession: (m) => got.push(m) }); dragTo(g, 0.4); run(g, 600); g.flush(); assert.deepEqual(got, [10]); g.flush(); assert.equal(got.length, 1); });
test('the journal shows the last seven days', () => { const now = new Date(2026, 2, 3), w = week([{ day: dayKey(now), minutes: 25 }, { day: '2026-02-25', minutes: 40 }, { day: '2026-02-24', minutes: 9 }], now); assert.equal(w.length, 7); assert.equal(w[6].total, 25); assert.equal(w[0].total, 40); });
test('the baby snail is visibly busy, but never ahead of the light', () => {
  const g = make({ minutes: 120 }); dragTo(g, 0.4); let last, walked = 0;
  for (let i = 0; i < 600; i++) { g.tick(0.05); const e = g.errand(), p = g.where(e.front - e.back); assert.ok(e.back >= 0 && e.front === g.state.u); if (last) walked += Math.hypot(p[0] - last[0], p[1] - last[1]); last = p; }
  assert.ok(walked > 150, 'pixels in half a minute: ' + walked);
  g.nap(); run(g, 5); const a = g.errand().back; run(g, 20); assert.equal(g.errand().back, a);
});
test('the baby snail stays put when motion is turned down', () => { const g = make({ minutes: 120, still: true }); dragTo(g, 0.4); run(g, 30); assert.equal(g.errand().back, 0); });
test('the baby snail is always in view and never squashed flat for long', () => {
  for (let u = 0.01; u < 0.98; u += 0.01) {
    const g = make({ minutes: 120, start: u }); let thin = 0;
    for (let i = 0; i < 260; i++) { g.tick(0.05); const e = g.errand(); assert.ok(e.front - e.back >= 0.05 - 1e-9); if (Math.abs(e.flip) < 0.5) thin++; }
    assert.ok(thin * 0.05 < 1, 'thin for ' + thin * 0.05 + ' seconds at ' + u);
  }
});
test('short times are told apart', () => { const said = [[0, 'nothing yet'], [0.5, 'less than a minute'], [2, 'a minute or two'], [5, 'about five minutes'], [10, 'about ten minutes'], [15, 'a quarter of an hour'], [20, 'about half an hour']]; for (const [m, words] of said) assert.equal(spell(m), words); });
test('sounds answer what the user does, and nothing repeats while they work', () => {
  const heard = []; const g = make({ minutes: 120, onSound: (n) => heard.push(n) });
  g.nap(); assert.deepEqual(heard.splice(0), ['poke']); dragTo(g, 0.75); assert.ok(heard.length >= 3 && heard.every((n) => n === 'wind')); heard.length = 0;
  g.nap(); g.nap(); g.toggleBook(); g.toggleBook(); assert.deepEqual(heard.splice(0), ['nap', 'wake', 'open', 'close']);
  run(g, 1200); assert.deepEqual(heard, []); for (let i = 0; i < 20000 && g.state.eat < 1; i++) g.tick(g.state.eat ? 0.05 : 1);
  assert.equal(heard[0], 'arrive'); assert.equal(heard.filter((n) => n === 'bite').length, heard.length - 1); assert.ok(heard.length > 8);
});
test('the small animations start and finish by themselves', () => {
  const steps = (g, s) => { for (let i = 0; i < s * 20; i++) { g.tick(0.05); g.draw(ctx()); } }, g = make({ minutes: 120 });
  dragTo(g, 0.5); assert.ok(g.state.spin > 3); steps(g, 0.5); assert.ok(g.state.dizzy > 0.5); steps(g, 8); assert.ok(g.state.dizzy < 0.05 && Math.abs(g.state.twist) < 0.001);
  let rippled = false; for (let i = 0; i < 300; i++) { g.tick(0.05); rippled = rippled || g.state.pulse > 0; } assert.ok(rippled);
  g.state.u = 0.99999; g.tick(1); assert.ok(g.state.petals.length > 0); let danced = false; for (let i = 0; i < 480; i++) { /* the slowest petal needs 21 seconds */ g.tick(0.05); danced = danced || g.state.joy > 0; } assert.ok(danced); assert.equal(g.state.petals.length, 0); assert.equal(g.state.joy, 0); assert.equal(g.state.bits.length, 0);
});
test('reduced motion turns the extra animation off', () => {
  const g = make({ minutes: 120, still: true }); dragTo(g, 0.9); g.move(876, 352); run(g, 30); g.state.u = 0.99999; for (let i = 0; i < 300; i++) g.tick(0.05);
  for (const k of ['twist', 'dizzy', 'pulse', 'want', 'joy']) assert.equal(g.state[k], 0, k); assert.equal(g.state.petals.length, 0);
});
