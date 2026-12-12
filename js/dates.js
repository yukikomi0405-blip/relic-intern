// 日付の計算（年・月・日だけを扱い、時刻は使わない）

function makeDate(y, m, d) {
  return new Date(y, m - 1, d);
}

function parseDate(text) {
  var p = String(text).split("-").map(Number);
  return makeDate(p[0], p[1], p[2]);
}

function toKey(date) {
  var m = String(date.getMonth() + 1).padStart(2, "0");
  var d = String(date.getDate()).padStart(2, "0");
  return date.getFullYear() + "-" + m + "-" + d;
}

function daysBetween(from, to) {
  var a = makeDate(from.getFullYear(), from.getMonth() + 1, from.getDate());
  var b = makeDate(to.getFullYear(), to.getMonth() + 1, to.getDate());
  return Math.round((b - a) / 86400000);
}

// その日の満年齢
function ageOn(birthday, date) {
  var b = parseDate(birthday);
  var age = date.getFullYear() - b.getFullYear();
  var hadBirthday =
    date.getMonth() > b.getMonth() ||
    (date.getMonth() === b.getMonth() && date.getDate() >= b.getDate());
  return hadBirthday ? age : age - 1;
}

// 次の誕生日（2月29日生まれは、うるう年以外は2月28日）
function nextBirthday(birthday, today) {
  var b = parseDate(birthday);
  function inYear(y) {
    var m = b.getMonth() + 1;
    var d = b.getDate();
    var leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
    if (m === 2 && d === 29 && !leap) d = 28;
    return makeDate(y, m, d);
  }
  var date = inYear(today.getFullYear());
  if (daysBetween(today, date) < 0) date = inYear(today.getFullYear() + 1);
  return { date: date, age: date.getFullYear() - b.getFullYear(), daysLeft: daysBetween(today, date) };
}

function formatDate(date) {
  var w = ["日", "月", "火", "水", "木", "金", "土"][date.getDay()];
  return (date.getMonth() + 1) + "月" + date.getDate() + "日（" + w + "）";
}

if (typeof module !== "undefined") {
  module.exports = {
    makeDate: makeDate,
    parseDate: parseDate,
    toKey: toKey,
    daysBetween: daysBetween,
    ageOn: ageOn,
    nextBirthday: nextBirthday,
    formatDate: formatDate
  };
}
