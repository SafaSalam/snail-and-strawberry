const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const dir = path.join(__dirname, '../src/renderer');
const { spell, week, dayKey, addMinutes } = require(path.join(dir, 'words.js'));

// Painting is not under test here, so the drawing context accepts anything.
const ctx = () => new Proxy({}, { get: (o, k) => k in o ? o[k] : /Gradient$/.test(String(k)) ? () => ({ addColorStop() {} }) : () => {} });
function make(options = {}) {
  const box = vm.createContext({ document: { createElement: () => ({ getContext: ctx }) } });
  vm.runInContext(['paint', 'parts', 'room', 'kernels', 'words', 'machine'].map((f) => fs.readFileSync(path.join(dir, f + '.js'), 'utf8')).join('\n') + '\nthis.make = createMachine;', box);
  return box.make(options);
}
const run = (m, seconds, dt = 0.05) => { for (let i = 0; i < seconds / dt; i++) m.tick(dt); };
const add = (m, n) => { for (let i = 0; i < n; i++) m.add(1); run(m, 0.5); };
const click = (m, x, y) => { m.down(x, y); m.up(); };

test('one tap is one kernel, and holding the jar keeps going', () => {
  const m = make(); click(m, 838, 520); assert.equal(m.state.load, 1);
  m.down(838, 520); run(m, 2); m.up(); const n = m.state.load; assert.ok(n > 12 && n < 40, 'kernels: ' + n); run(m, 1); assert.equal(m.state.load, n);
  click(m, 746, 226); assert.equal(m.state.load, n - 1); click(m, 930, 226); assert.equal(m.state.load, n);
});
test('every kernel poured lands in the kettle', () => { for (const n of [1, 25, 60]) { const m = make(); add(m, n); click(m, 838, 382); run(m, 7); assert.equal(m.corn.ready().length, n); for (const k of m.corn.all) assert.ok(k.y < 388 && Math.abs(k.x - 430) < 101); } });
test('no more than the machine can hold', () => { const m = make({ kernels: 100 }); for (let i = 0; i < 90; i++) m.add(1); assert.equal(m.state.load, 20); m.pour(); run(m, 6); assert.equal(m.corn.ready().length, 120); });
test('one pop for every minute, then it is ready', () => {
  let pops = 0, ready = 0; const m = make({ onPop: () => pops++, onReady: () => ready++ }); add(m, 3); m.pour(); run(m, 4); assert.ok(m.state.on);
  run(m, 60 * (1 - m.state.part) - 1); assert.equal(pops, 0); run(m, 2); assert.equal(pops, 1); run(m, 60); assert.equal(pops, 2); assert.equal(ready, 0); run(m, 60); assert.equal(pops, 3); assert.equal(ready, 1); assert.equal(m.state.on, false); run(m, 600, 1); assert.equal(pops, 3);
});
test('the minutes stay right when it is only woken once a second', () => { let pops = 0; const m = make({ kernels: 50, onPop: () => pops++ }); m.toggle(); run(m, 1800, 1); assert.equal(pops, 30); assert.equal(m.left(), 20); });
test('resting stops the clock', () => { let pops = 0; const m = make({ kernels: 5, onPop: () => pops++ }); m.toggle(); run(m, 30); click(m, 500, 450); assert.equal(m.state.on, false); run(m, 300); assert.equal(pops, 0); click(m, 500, 450); run(m, 31); assert.equal(pops, 1); });
test('topping up does not stop the clock', () => { let pops = 0; const m = make({ kernels: 5, onPop: () => pops++ }); m.toggle(); run(m, 50); add(m, 10); m.pour(); run(m, 11); assert.equal(pops, 1); assert.equal(m.left(), 14); });
test('kernels kept from last time wait, part way through their minute', () => { let pops = 0; const m = make({ kernels: 7, part: 0.5, onPop: () => pops++ }); run(m, 120); assert.equal(pops, 0); assert.equal(m.left(), 7); m.toggle(); run(m, 29); assert.equal(pops, 0); run(m, 2); assert.equal(pops, 1); });
test('the scoop pours over the machine, and goes back anywhere else', () => { const m = make(); add(m, 5); m.down(838, 382); m.move(860, 250); run(m, 1); m.up(); run(m, 2); assert.equal(m.state.load, 5); m.down(838, 382); m.move(520, 60); run(m, 1); m.up(); run(m, 4); assert.equal(m.corn.count(), 5); });
test('popcorn lands in the heap, and the heap shows today', () => { const m = make({ kernels: 12, speed: 30, log: [{ day: dayKey(new Date()), minutes: 40 }, { day: '2020-01-01', minutes: 90 }] }); assert.equal(m.pile.count(), 40); m.toggle(); run(m, 40); assert.equal(m.pile.count(), 52); assert.equal(m.state.pops.length, 0); });
test('sounds answer what happens, and it is quiet between pops', () => {
  const heard = [], m = make({ kernels: 2, onSound: (n) => heard.push(n) }); heard.length = 0; m.toggle(); m.toggle(); m.toggleBook(); m.toggleBook(); assert.deepEqual(heard.splice(0), ['on', 'sizzle', 'off', 'open', 'close']);
  m.add(1); m.add(-1); assert.deepEqual(heard.splice(0), ['fill', 'back']); m.toggle(); run(m, 50); heard.length = 0; run(m, 5); assert.ok(!heard.some((n) => n !== 'clink')); run(m, 75); assert.equal(heard.filter((n) => n === 'pop').length, 2); assert.equal(heard.filter((n) => n === 'ready').length, 1);
});
test('minutes are added to the day they happened on', () => { const log = [{ day: '2026-03-02', minutes: 25 }]; addMinutes(log, '2026-03-02', 1); addMinutes(log, '2026-03-03', 1); addMinutes(log, '2026-03-03', 1); assert.deepEqual(log, [{ day: '2026-03-02', minutes: 26 }, { day: '2026-03-03', minutes: 2 }]); });
test('the week shows the last seven days', () => { const now = new Date(2026, 2, 3), w = week([{ day: dayKey(now), minutes: 25 }, { day: '2026-02-25', minutes: 40 }, { day: '2026-02-24', minutes: 9 }], now); assert.equal(w.length, 7); assert.equal(w[6].total, 25); assert.equal(w[0].total, 40); });
test('hours are told in words', () => { for (const [m, words] of [[0, 'nothing yet'], [2, 'a minute or two'], [15, 'a quarter of an hour'], [30, 'about half an hour'], [90, 'an hour and a half'], [150, 'two and a half hours']]) assert.equal(spell(m), words); });
test('kernels can be taken back out of the machine', () => {
  let ready = 0, pops = 0; const m = make({ kernels: 20, onReady: () => ready++, onPop: () => pops++ }); m.toggle(); run(m, 58); const part = m.state.part;
  click(m, 646, 322); assert.equal(m.left(), 19); assert.ok(m.state.on && m.state.part === part, 'the minute carries on'); run(m, 3); assert.equal(pops, 1); assert.equal(m.left(), 18); assert.equal(m.state.outs.length, 0);
  m.down(646, 322); run(m, 6); m.up(); assert.equal(m.left(), 0); assert.equal(m.state.on, false); assert.equal(m.state.part, 0); run(m, 90); assert.equal(ready, 0); assert.equal(pops, 1); assert.equal(m.take(), false); assert.equal(m.hit(646, 322), 'machine');
});
test('taking one out leaves the kernel that is about to pop for last', () => { const m = make({ kernels: 3 }); m.toggle(); run(m, 30); const hot = m.state.hot; assert.ok(hot); m.take(); m.take(); assert.deepEqual([...m.corn.all], [hot]); });
test('the tune plays when the last kernel pops, and anything the user does ends it', () => {
  const heard = [], m = make({ kernels: 1, onSound: (n) => heard.push(n) }), finish = () => { m.toggle(); for (let i = 0; i < 1300 && !m.state.cheer; i++) m.tick(0.05); m.draw(ctx()); };
  finish(); assert.ok(heard.includes('ready')); assert.ok(!heard.includes('hush')); run(m, 5); m.draw(ctx()); click(m, 700, 300); assert.ok(heard.includes('hush')); assert.equal(m.state.cheer, 0);
  heard.length = 0; click(m, 700, 300); assert.deepEqual(heard, []); m.add(1); m.pour(); run(m, 4); m.toggle(); finish(); heard.length = 0; run(m, 20); assert.equal(m.state.cheer, 0); assert.ok(!heard.includes('hush'), 'it ends by itself');
});
test('the machine is in the middle, with the bag and the jar evenly spaced', () => { const m = make({ kernels: 5 }), span = (name, y) => { let a = 0, b = 1000; while (m.hit(a, y) !== name && a < 1000) a++; while (m.hit(b, y) !== name && b > 0) b--; return [a, b]; }; const mid = ([a, b]) => (a + b) / 2, bag = mid(span('bag', 520)), box = mid(span('machine', 520)), jar = mid(span('jar', 520)); assert.ok(Math.abs(box - 500) <= 1, 'machine at ' + box); assert.ok(Math.abs((bag + jar) / 2 - 500) <= 1, 'bag ' + bag + ', jar ' + jar); });
