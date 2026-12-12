// 実行: node --test
const test = require("node:test");
const assert = require("node:assert");
const { GIFTS } = require("../js/gifts.js");
const { QUESTIONS, recommend, formatPrice } = require("../js/recommend.js");

const base = { age: "6-8", occasion: "birthday", budget: "3000-5000", likes: ["book"], kind: "any" };

test("年齢と予算に合わない候補は出さない", () => {
  const res = recommend(GIFTS, base, 100);
  assert.ok(res.length > 0);
  for (const r of res) {
    assert.ok(r.gift.age[0] <= 8 && r.gift.age[1] >= 6, r.gift.name);
    assert.ok(r.gift.price[0] <= 5000 && r.gift.price[1] >= 3000, r.gift.name);
  }
});

test("好きなことに合う候補が上位に来る", () => {
  const res = recommend(GIFTS, base, 3);
  assert.ok(res[0].gift.likes.includes("book"));
});

test("ひな人形は、ひな祭り・こどもの日のときだけ出る", () => {
  const a = { age: "0-2", budget: "30000-1000000", likes: ["unknown"], kind: "any" };
  const ids = (occ) => recommend(GIFTS, { ...a, occasion: occ }, 100).map((r) => r.gift.id);
  assert.ok(ids("seasonal").includes("hina-gogatsu"));
  assert.ok(!ids("birthday").includes("hina-gogatsu"));
});

test("どの組み合わせでも、候補が1つ以上見つかる", () => {
  const opts = (key) => QUESTIONS.find((q) => q.key === key).options.map((o) => o.value);
  const empty = [];
  for (const age of opts("age"))
    for (const occasion of opts("occasion"))
      for (const budget of opts("budget"))
        if (recommend(GIFTS, { age, occasion, budget, likes: ["unknown"], kind: "any" }).length === 0)
          empty.push([age, occasion, budget].join(" / "));
  assert.deepStrictEqual(empty, []);
});

test("データの形がそろっている", () => {
  const ids = new Set();
  for (const g of GIFTS) {
    assert.ok(!ids.has(g.id), "id重複: " + g.id);
    ids.add(g.id);
    assert.ok(g.age[0] <= g.age[1] && g.price[0] <= g.price[1], g.id);
    for (const k of ["name", "reason", "tip", "message", "kind"]) assert.ok(g[k], g.id + " の " + k);
  }
});

test("値段の表示", () => {
  assert.strictEqual(formatPrice([3000, 10000]), "3,000円〜1万円くらい");
});
