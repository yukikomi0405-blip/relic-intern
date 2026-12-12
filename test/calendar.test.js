// 実行: node --test
const test = require("node:test");
const assert = require("node:assert");
const cal = require("../js/calendar.js");
const { GIFTS } = require("../js/gifts.js");
const { recommend, sponsoredFor } = require("../js/recommend.js");
const shop = require("../js/shop.js");

const d = (y, m, day) => new Date(y, m - 1, day);
const titles = (child, year) => cal.eventsInYear(child, year).map((e) => e.title);

test("満年齢は誕生日の当日に1つ増える", () => {
  assert.strictEqual(cal.ageOn("2019-05-10", d(2026, 5, 9)), 6);
  assert.strictEqual(cal.ageOn("2019-05-10", d(2026, 5, 10)), 7);
});

test("小学校の入学年（早生まれの境目は4月1日）", () => {
  assert.strictEqual(cal.elementaryEntryYear("2019-04-02"), 2026);
  assert.strictEqual(cal.elementaryEntryYear("2019-12-31"), 2026);
  assert.strictEqual(cal.elementaryEntryYear("2020-01-01"), 2026);
  assert.strictEqual(cal.elementaryEntryYear("2020-04-01"), 2026);
  assert.strictEqual(cal.elementaryEntryYear("2020-04-02"), 2027);
});

test("成人の日は1月の第2月曜日", () => {
  assert.strictEqual(cal.toKey(cal.nthMonday(2027, 1, 2)), "2027-01-11");
  assert.strictEqual(cal.toKey(cal.nthMonday(2028, 1, 2)), "2028-01-10");
});

test("入学・成人式が正しい年に出る", () => {
  const child = { id: "a", name: "はる", birthday: "2019-05-10", gender: "girl" };
  assert.ok(titles(child, 2026).includes("小学校の入学"));
  assert.ok(titles(child, 2032).includes("中学校の入学"));
  assert.ok(titles(child, 2035).includes("高校の入学"));
  const adult = cal.eventsInYear(child, 2040).find((e) => e.occasion === "adult");
  assert.ok(adult, "2040年に成人式");
  assert.strictEqual(adult.age, 20);
});

test("七五三とひな祭りは性別で変わる", () => {
  const girl = { id: "g", name: "a", birthday: "2020-06-01", gender: "girl" };
  const boy = { ...girl, id: "b", gender: "boy" };
  assert.ok(titles(girl, 2023).includes("七五三（3歳）"));
  assert.ok(!titles(girl, 2025).some((t) => t.startsWith("七五三")));
  assert.ok(titles(boy, 2025).includes("七五三（5歳）"));
  assert.ok(titles(girl, 2021).includes("初節句（ひな祭り）"));
  assert.ok(!titles(boy, 2021).some((t) => t.includes("ひな祭り")));
  assert.ok(titles(boy, 2021).includes("初節句（こどもの日）"));
});

test("2月29日生まれは、うるう年以外は2月28日に祝う", () => {
  const c = { id: "l", name: "a", birthday: "2024-02-29", gender: "" };
  const bd = cal.eventsInYear(c, 2027).find((e) => e.occasion === "birthday");
  assert.strictEqual(cal.toKey(bd.date), "2027-02-28");
});

test("もうすぐのお祝いは日付順で、範囲内だけ", () => {
  const kids = [
    { id: "a", name: "はる", birthday: "2019-05-10", gender: "girl" },
    { id: "b", name: "そう", birthday: "2010-12-20", gender: "boy" }
  ];
  const list = cal.upcomingEvents(kids, d(2026, 12, 12), 365);
  assert.ok(list.length > 0);
  for (let i = 1; i < list.length; i++) assert.ok(list[i - 1].date <= list[i].date);
  assert.ok(list.every((e) => e.daysLeft >= 0 && e.daysLeft <= 365));
  assert.strictEqual(list[0].title, "16歳のお誕生日");
});

test("登録した孫のお祝いで、候補が必ず出る", () => {
  const kids = [
    { id: "a", name: "a", birthday: "2026-01-15", gender: "girl" },
    { id: "b", name: "b", birthday: "2019-05-10", gender: "boy" },
    { id: "c", name: "c", birthday: "2006-07-01", gender: "" }
  ];
  const budgets = ["0-3000", "3000-5000", "5000-10000", "10000-30000", "30000-1000000"];
  const empty = [];
  for (const ev of cal.upcomingEvents(kids, d(2026, 1, 1), 365 * 2))
    for (const budget of budgets)
      if (!recommend(GIFTS, { age: ev.age + "-" + ev.age, occasion: ev.occasion, budget, likes: ["unknown"], kind: "any" }).length)
        empty.push(`${ev.title} ${ev.age}歳 ${budget}`);
  assert.deepStrictEqual(empty, []);
});

test("カレンダー用ファイルに2週間前の通知が入る", () => {
  const ev = cal.upcomingEvents([{ id: "a", name: "はる", birthday: "2019-05-10", gender: "" }], d(2026, 12, 12), 365);
  const ics = cal.toICS(ev, new Date(Date.UTC(2026, 11, 12)));
  assert.ok(ics.startsWith("BEGIN:VCALENDAR"));
  assert.strictEqual((ics.match(/BEGIN:VEVENT/g) || []).length, ev.length);
  assert.ok(ics.includes("TRIGGER:-P14D"));
});

test("PR はおすすめ順位に混ざらず、別枠で出る", () => {
  const ad = { id: "ad", name: "広告の品", sponsored: true, age: [0, 99], price: [1000, 9000], likes: ["book"], kind: "もの", occasions: [] };
  const gifts = [...GIFTS, ad];
  const a = { age: "7-7", occasion: "birthday", budget: "3000-5000", likes: ["book"], kind: "any" };
  assert.ok(!recommend(gifts, a, 100).some((r) => r.gift.id === "ad"));
  assert.deepStrictEqual(sponsoredFor(gifts, a).map((g) => g.id), ["ad"]);
});

test("通販リンクと LINE の相談文", () => {
  const g = GIFTS.find((x) => x.id === "zukan");
  const links = shop.shopLinks(g, { amazonTag: "test-22" });
  assert.ok(links[0].url.includes("tag=test-22"));
  assert.ok(links[1].url.startsWith("https://search.rakuten.co.jp/"));
  assert.deepStrictEqual(shop.shopLinks(GIFTS.find((x) => x.id === "family-meal")), []);
  const url = shop.lineShareUrl(shop.consultText("はる", "7歳のお誕生日", g.name));
  assert.ok(url.startsWith("https://line.me/R/share?text="));
  assert.ok(decodeURIComponent(url).includes("はるの7歳のお誕生日に"));
});
