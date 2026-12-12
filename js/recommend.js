// 質問の選択肢と、おすすめを選ぶしくみ

var QUESTIONS = [
  {
    key: "age",
    title: "お孫さんは何歳ですか？",
    multi: false,
    options: [
      { value: "0-2", label: "0〜2歳", sub: "赤ちゃん" },
      { value: "3-5", label: "3〜5歳", sub: "幼稚園・保育園" },
      { value: "6-8", label: "6〜8歳", sub: "小学1〜3年生" },
      { value: "9-12", label: "9〜12歳", sub: "小学4〜6年生" },
      { value: "13-15", label: "13〜15歳", sub: "中学生" },
      { value: "16-18", label: "16〜18歳", sub: "高校生" },
      { value: "19-22", label: "19〜22歳", sub: "大学生など" },
      { value: "23-99", label: "23歳以上", sub: "社会人" }
    ]
  },
  {
    key: "occasion",
    title: "何のお祝いですか？",
    multi: false,
    options: [
      { value: "birthday", label: "お誕生日" },
      { value: "christmas", label: "クリスマス" },
      { value: "newyear", label: "お正月" },
      { value: "seasonal", label: "ひな祭り・こどもの日" },
      { value: "shichigosan", label: "七五三" },
      { value: "school", label: "入園・入学・進学" },
      { value: "graduation", label: "卒業" },
      { value: "adult", label: "成人" },
      { value: "job", label: "就職" },
      { value: "other", label: "とくになし・その他" }
    ]
  },
  {
    key: "budget",
    title: "ご予算はどのくらいですか？",
    multi: false,
    options: [
      { value: "0-3000", label: "3,000円まで" },
      { value: "3000-5000", label: "3,000〜5,000円" },
      { value: "5000-10000", label: "5,000〜1万円" },
      { value: "10000-30000", label: "1万〜3万円" },
      { value: "30000-1000000", label: "3万円以上" }
    ]
  },
  {
    key: "likes",
    title: "お孫さんの好きなことは？",
    note: "いくつ選んでもかまいません。",
    multi: true,
    options: [
      { value: "sports", label: "体を動かすこと" },
      { value: "book", label: "本・勉強" },
      { value: "make", label: "工作・お絵かき" },
      { value: "music", label: "音楽" },
      { value: "game", label: "ゲーム" },
      { value: "cooking", label: "料理・おかし" },
      { value: "fashion", label: "おしゃれ" },
      { value: "nature", label: "自然・生きもの" },
      { value: "unknown", label: "よくわからない" }
    ]
  },
  {
    key: "kind",
    title: "どんな贈り物にしたいですか？",
    multi: false,
    options: [
      { value: "もの", label: "形に残るもの" },
      { value: "体験", label: "思い出になる体験" },
      { value: "実用", label: "ふだん使えるもの" },
      { value: "any", label: "おまかせ" }
    ]
  }
];

function parseRange(text) {
  var parts = String(text).split("-");
  return [Number(parts[0]), Number(parts[1])];
}

function overlaps(a, b) {
  return a[0] <= b[1] && b[0] <= a[1];
}

// answers: { age: "6-8", occasion: "birthday", budget: "3000-5000", likes: ["book"], kind: "any" }
// 戻り値: 点数の高い順に並べた候補（最大 limit 件）
function recommend(gifts, answers, limit) {
  limit = limit || 5;
  var ageRange = parseRange(answers.age);
  var budget = parseRange(answers.budget);
  var likes = answers.likes && answers.likes.length ? answers.likes : ["unknown"];

  var results = [];
  gifts.forEach(function (gift) {
    if (gift.sponsored) return; // PR は順位に混ぜない
    if (!overlaps(gift.age, ageRange)) return;
    if (!overlaps(gift.price, budget)) return;
    if (gift.onlyFor && gift.onlyFor.indexOf(answers.occasion) === -1) return;

    var score = 0;
    var matched = [];

    if (gift.occasions.indexOf(answers.occasion) !== -1) {
      score += 3;
      matched.push("お祝いの場面にぴったり");
    } else if (gift.occasions.length === 0) {
      score += 1;
    }

    var likeHits = likes.filter(function (l) {
      return l !== "unknown" && gift.likes.indexOf(l) !== -1;
    });
    if (likeHits.length) {
      score += 3 * likeHits.length;
      matched.push("好きなことに合う");
    }
    if (likes.indexOf("unknown") !== -1 && gift.likes.indexOf("unknown") !== -1) {
      score += 2;
      matched.push("好みを問わず喜ばれやすい");
    }

    if (answers.kind && answers.kind !== "any" && gift.kind === answers.kind) {
      score += 2;
      matched.push("希望の贈り方に合う");
    }

    results.push({ gift: gift, score: score, matched: matched });
  });

  results.sort(function (a, b) {
    return b.score - a.score;
  });
  return results.slice(0, limit);
}

// 企業の掲載（PR）のうち、年齢・予算・機会が合うもの
function sponsoredFor(gifts, answers) {
  var ageRange = parseRange(answers.age);
  var budget = parseRange(answers.budget);
  return gifts.filter(function (g) {
    return g.sponsored &&
      overlaps(g.age, ageRange) &&
      overlaps(g.price, budget) &&
      (g.occasions.length === 0 || g.occasions.indexOf(answers.occasion) !== -1);
  });
}

function formatPrice(range) {
  function yen(n) {
    if (n >= 10000 && n % 10000 === 0) return n / 10000 + "万円";
    return n.toLocaleString("ja-JP") + "円";
  }
  return yen(range[0]) + "〜" + yen(range[1]) + "くらい";
}

if (typeof module !== "undefined") {
  module.exports = {
    QUESTIONS: QUESTIONS,
    recommend: recommend,
    sponsoredFor: sponsoredFor,
    parseRange: parseRange,
    formatPrice: formatPrice
  };
}
