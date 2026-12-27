// Hours worked, told in words.
const COUNT = ['', 'an', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
function spell(minutes) {
  if (minutes <= 0) return 'nothing yet';
  if (minutes < 1) return 'less than a minute';
  if (minutes < 3) return 'a minute or two';
  if (minutes < 7.5) return 'about five minutes';
  if (minutes < 12.5) return 'about ten minutes';
  if (minutes < 20) return 'a quarter of an hour';
  if (minutes < 38) return 'about half an hour';
  if (minutes < 53) return 'most of an hour';
  if (minutes < 75) return 'about an hour';
  const halves = Math.round(minutes / 30), h = Math.floor(halves / 2);
  if (h > 12) return 'all day long';
  if (h === 1) return 'an hour and a half';
  return halves % 2 ? COUNT[h] + ' and a half hours' : 'about ' + COUNT[h] + ' hours';
}
const dayKey = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
// Each popped kernel is a minute, added to the day it popped on.
function addMinutes(log, day, minutes) {
  const last = log[log.length - 1]; if (last && last.day === day) last.minutes += minutes; else log.push({ day, minutes }); return log;
}
// The last seven days, oldest first, with each day's sessions in minutes.
function week(log, now) {
  return Array.from({ length: 7 }, (_, i) => { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6 + i), sessions = log.filter((s) => s.day === dayKey(d)).map((s) => s.minutes); return { name: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()], sessions, total: sessions.reduce((a, b) => a + b, 0) }; });
}
if (typeof module !== 'undefined') module.exports = { spell, week, dayKey, addMinutes };
