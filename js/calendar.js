// 孫ごとのお祝いの日を計算する
// 日付は「年・月・日」だけを扱い、時刻は使わない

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

// 小学校に入学する年
// 4月2日〜12月31日生まれは「生まれ年 + 7」、1月1日〜4月1日生まれ（早生まれ）は「生まれ年 + 6」
function elementaryEntryYear(birthday) {
  var b = parseDate(birthday);
  var m = b.getMonth() + 1;
  var d = b.getDate();
  var early = m < 4 || (m === 4 && d === 1);
  return b.getFullYear() + (early ? 6 : 7);
}

// その年のその月の、第n月曜日
function nthMonday(year, month, n) {
  var first = makeDate(year, month, 1);
  var offset = (8 - first.getDay()) % 7; // 最初の月曜日までの日数
  return makeDate(year, month, 1 + offset + (n - 1) * 7);
}

// 誕生日（2月29日生まれは、うるう年以外は2月28日）
function birthdayIn(birthday, year) {
  var b = parseDate(birthday);
  var m = b.getMonth() + 1;
  var d = b.getDate();
  if (m === 2 && d === 29) {
    var leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
    if (!leap) d = 28;
  }
  return makeDate(year, m, d);
}

// child: { id, name, birthday: "YYYY-MM-DD", gender: "girl" | "boy" | "" }
// 戻り値: その年に起こるお祝いの一覧
function eventsInYear(child, year) {
  var list = [];
  var entry = elementaryEntryYear(child.birthday);
  var born = parseDate(child.birthday);

  function add(date, occasion, title, note) {
    if (date < born) return;
    list.push({
      childId: child.id,
      childName: child.name,
      date: date,
      occasion: occasion,
      title: title,
      note: note || "",
      age: ageOn(child.birthday, date)
    });
  }

  // 誕生日
  var bd = birthdayIn(child.birthday, year);
  var turning = year - born.getFullYear();
  if (turning >= 1) add(bd, "birthday", turning + "歳のお誕生日");

  // 季節の行事
  var newYear = makeDate(year, 1, 1);
  if (ageOn(child.birthday, newYear) <= 22) add(newYear, "newyear", "お正月（お年玉）");

  var xmas = makeDate(year, 12, 25);
  if (ageOn(child.birthday, xmas) <= 18) add(xmas, "christmas", "クリスマス");

  var hina = makeDate(year, 3, 3);
  if (child.gender === "girl" && ageOn(child.birthday, hina) <= 12) {
    add(hina, "seasonal", year === firstYearAfter(born, 3, 3) ? "初節句（ひな祭り）" : "ひな祭り");
  }
  var kodomo = makeDate(year, 5, 5);
  if (ageOn(child.birthday, kodomo) <= 12) {
    var hatsu = child.gender === "boy" && year === firstYearAfter(born, 5, 5);
    add(kodomo, "seasonal", hatsu ? "初節句（こどもの日）" : "こどもの日");
  }

  // 七五三（11月15日の満年齢で数える。女の子は3・7歳、男の子は3・5歳が多い）
  var shichi = makeDate(year, 11, 15);
  var sAge = ageOn(child.birthday, shichi);
  var shichiAges = child.gender === "girl" ? [3, 7] : child.gender === "boy" ? [3, 5] : [3, 5, 7];
  if (shichiAges.indexOf(sAge) !== -1) add(shichi, "shichigosan", "七五三（" + sAge + "歳）");

  // 入園・入学（4月1日に表示。準備は2〜3月）
  var april = makeDate(year, 4, 1);
  if (year === entry - 3) add(april, "school", "幼稚園の入園", "3年保育の場合です");
  if (year === entry) add(april, "school", "小学校の入学");
  if (year === entry + 6) add(april, "school", "中学校の入学");
  if (year === entry + 9) add(april, "school", "高校の入学");
  if (year === entry + 12) add(april, "school", "大学などへの進学", "進路によって変わります");

  // 成人式（二十歳のつどい）：成人の日（1月の第2月曜日）
  if (year === entry + 14) add(nthMonday(year, 1, 2), "adult", "成人式（二十歳のつどい）", "日にちは市区町村によって変わります");

  return list;
}

// 生まれてから最初に来る「月/日」の年
function firstYearAfter(born, month, day) {
  var y = born.getFullYear();
  return makeDate(y, month, day) >= born ? y : y + 1;
}

// 今日から days 日以内のお祝いを、日付の早い順に返す
function upcomingEvents(children, today, days) {
  days = days || 365;
  var all = [];
  children.forEach(function (child) {
    [today.getFullYear(), today.getFullYear() + 1].forEach(function (y) {
      eventsInYear(child, y).forEach(function (ev) {
        var left = daysBetween(today, ev.date);
        if (left >= 0 && left <= days) {
          ev.daysLeft = left;
          all.push(ev);
        }
      });
    });
  });
  all.sort(function (a, b) { return a.date - b.date; });
  return all;
}

function formatDate(date) {
  var w = ["日", "月", "火", "水", "木", "金", "土"][date.getDay()];
  return date.getFullYear() + "年" + (date.getMonth() + 1) + "月" + date.getDate() + "日（" + w + "）";
}

// スマホのカレンダーに入れるためのファイル（iCalendar 形式）
// 2週間前に通知が出るようにする
function toICS(events, now) {
  function ymd(d) { return toKey(d).replace(/-/g, ""); }
  function esc(s) { return String(s).replace(/[\\;,]/g, function (c) { return "\\" + c; }); }
  var stamp = (now || new Date()).toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  var lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//mago-oiwai//JA", "CALSCALE:GREGORIAN"];
  events.forEach(function (ev) {
    var next = new Date(ev.date.getTime());
    next.setDate(next.getDate() + 1);
    lines.push(
      "BEGIN:VEVENT",
      "UID:" + ev.childId + "-" + ev.occasion + "-" + ymd(ev.date) + "@mago-oiwai",
      "DTSTAMP:" + stamp,
      "DTSTART;VALUE=DATE:" + ymd(ev.date),
      "DTEND;VALUE=DATE:" + ymd(next),
      "SUMMARY:" + esc(ev.childName + "の" + ev.title),
      "DESCRIPTION:" + esc("まごのお祝い帳で、贈り物を探せます。"),
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      "DESCRIPTION:" + esc(ev.childName + "の" + ev.title + "まで、あと2週間です"),
      "TRIGGER:-P14D",
      "END:VALARM",
      "END:VEVENT"
    );
  });
  lines.push("END:VCALENDAR");
  return lines.join("\r\n") + "\r\n";
}

if (typeof module !== "undefined") {
  module.exports = {
    parseDate: parseDate,
    toKey: toKey,
    ageOn: ageOn,
    elementaryEntryYear: elementaryEntryYear,
    nthMonday: nthMonday,
    eventsInYear: eventsInYear,
    upcomingEvents: upcomingEvents,
    formatDate: formatDate,
    toICS: toICS
  };
}
