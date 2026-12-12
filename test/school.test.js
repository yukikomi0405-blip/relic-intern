// 実行: node --test
const test = require("node:test");
const assert = require("node:assert");
const dates = require("../js/dates.js");
const s = require("../js/school.js");

const d = (y, m, day) => new Date(y, m - 1, day);

test("満年齢と次の誕生日", () => {
  assert.strictEqual(dates.ageOn("2012-05-10", d(2026, 5, 9)), 13);
  assert.strictEqual(dates.ageOn("2012-05-10", d(2026, 5, 10)), 14);
  const bd = dates.nextBirthday("2012-12-20", d(2026, 12, 12));
  assert.strictEqual(bd.age, 14);
  assert.strictEqual(bd.daysLeft, 8);
  assert.strictEqual(dates.toKey(dates.nextBirthday("2012-02-29", d(2027, 1, 1)).date), "2027-02-28");
});

test("小学校の入学年（早生まれの境目は4月1日）", () => {
  assert.strictEqual(s.elementaryEntryYear("2019-04-02"), 2026);
  assert.strictEqual(s.elementaryEntryYear("2020-04-01"), 2026);
  assert.strictEqual(s.elementaryEntryYear("2020-04-02"), 2027);
});

test("学年は4月に1つ上がる", () => {
  const b = "2012-05-10"; // 2019年4月に小学校入学
  assert.strictEqual(s.gradeOf(b, d(2026, 3, 31)).label, "中学1年生");
  assert.strictEqual(s.gradeOf(b, d(2026, 4, 1)).label, "中学2年生");
  assert.strictEqual(s.gradeOf("2021-01-01", d(2026, 12, 12)).key, "pre");
  assert.strictEqual(s.gradeOf("2008-06-01", d(2026, 12, 12)).key, "h3");
  assert.strictEqual(s.gradeOf("2007-06-01", d(2026, 12, 12)).key, "u1");
  assert.strictEqual(s.gradeOf("2000-06-01", d(2026, 12, 12)).key, "adult");
});

test("話題の選び方：受験生の1月は受験、中2の7月は大会", () => {
  assert.strictEqual(s.pickTopic({ birthday: "2011-08-01" }, d(2027, 1, 20), []).topic.id, "exam"); // 中3
  assert.strictEqual(s.pickTopic({ birthday: "2012-09-01" }, d(2026, 7, 1), []).topic.id, "tournament"); // 中2
  assert.strictEqual(s.pickTopic({ birthday: "2017-09-01" }, d(2026, 8, 1), []).topic.id, "summer-e"); // 小3
});

test("誕生日が近いときは、誕生日の話題が一番", () => {
  const p = s.pickTopic({ birthday: "2011-02-10" }, d(2027, 1, 25), []); // 中3の受験期でも
  assert.strictEqual(p.topic.id, "birthday");
  assert.strictEqual(p.topic.title, "もうすぐ16歳のお誕生日です");
});

test("メモがあると、関係する話題を優先し、続きを聞く", () => {
  const memos = [{ date: "2026-09-01", category: "event", text: "劇で主役をやる" }];
  // 小3の10月：運動会。メモは話題に関係なくても、続きを聞く
  const p = s.pickTopic({ birthday: "2017-09-01" }, d(2026, 10, 1), memos);
  assert.strictEqual(p.topic.id, "sports-day");
  assert.strictEqual(p.memo.text, "劇で主役をやる");
  assert.strictEqual(s.questionsFor(p)[0], "「劇で主役をやる」は、その後どう？");

  // 中2の10月：文化祭（行事のメモで優先が上がる）
  const p2 = s.pickTopic({ birthday: "2012-09-01" }, d(2026, 10, 1), memos);
  assert.strictEqual(p2.topic.id, "festival");
});

test("古いメモは使わない", () => {
  const memos = [{ date: "2025-01-01", category: "club", text: "サッカー" }];
  assert.strictEqual(s.pickTopic({ birthday: "2012-09-01" }, d(2026, 7, 1), memos).memo, null);
});

test("どの学年・どの月でも話題が出て、贈り物は3つ、うち1つはお金がかからない", () => {
  const births = [];
  for (let y = 2000; y <= 2022; y++) births.push(`${y}-06-15`, `${y}-01-15`);
  for (const b of births)
    for (let m = 1; m <= 12; m++) {
      const p = s.pickTopic({ birthday: b }, d(2026, m, 28), []);
      assert.ok(p.topic.title, b + " " + m);
      assert.strictEqual(p.topic.gifts.length, 3, p.topic.id);
      assert.strictEqual(p.topic.questions.length, 3, p.topic.id);
      assert.ok(p.topic.gifts.some((g) => g.type === "free"), p.topic.id);
    }
});

test("データの形がそろっている", () => {
  const ids = new Set();
  for (const t of [...s.TOPICS, s.DEFAULT_TOPIC]) {
    assert.ok(!ids.has(t.id), "id重複: " + t.id);
    ids.add(t.id);
    for (const g of t.gifts) {
      assert.ok(["free", "cash", "item"].includes(g.type), t.id);
      assert.ok(g.name && g.message, t.id);
      assert.strictEqual(g.type === "free", g.price === null, t.id + " " + g.name);
    }
  }
});

test("LINE で送るリンク", () => {
  const url = s.lineShareUrl("試合がんばって！");
  assert.ok(url.startsWith("https://line.me/R/share?text="));
  assert.strictEqual(decodeURIComponent(url.split("text=")[1]), "試合がんばって！");
});
