// 画面の表示と操作
(function () {
  var app = document.getElementById("app");
  var state = { step: -1, answers: { likes: [] }, chosen: null };

  // 要素を作る小さな関数
  function h(tag, attrs, children) {
    var el = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "class") el.className = attrs[k];
      else if (k === "text") el.textContent = attrs[k];
      else if (k.indexOf("on") === 0) el.addEventListener(k.slice(2), attrs[k]);
      else el.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) {
      if (c) el.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return el;
  }

  function show(nodes) {
    app.innerHTML = "";
    nodes.forEach(function (n) { if (n) app.appendChild(n); });
    window.scrollTo(0, 0);
    var heading = app.querySelector("h2");
    if (heading) {
      heading.setAttribute("tabindex", "-1");
      heading.focus();
    }
  }

  function labelOf(key, value) {
    var q = QUESTIONS.filter(function (x) { return x.key === key; })[0];
    var o = q.options.filter(function (x) { return x.value === value; })[0];
    return o ? o.label : "";
  }

  // ---- はじめの画面 ----
  function renderStart() {
    show([
      h("section", { class: "card intro" }, [
        h("h2", { text: "お孫さんへの贈り物、いっしょに考えましょう" }),
        h("p", { text: "かんたんな質問に5つ答えるだけで、おすすめの贈り物をご紹介します。" }),
        h("ul", { class: "intro-list" }, [
          h("li", { text: "1問ずつ、ボタンを押して答えます" }),
          h("li", { text: "まちがえても「もどる」でやり直せます" }),
          h("li", { text: "最後に、お店で見せるメモも作れます" })
        ]),
        h("button", { type: "button", class: "btn btn-primary btn-big", onclick: function () { goTo(0); } }, ["はじめる"])
      ])
    ]);
  }

  // ---- 質問の画面 ----
  function renderQuestion(index) {
    var q = QUESTIONS[index];
    var total = QUESTIONS.length;
    var selected = state.answers[q.key];

    var progress = h("div", { class: "progress" }, [
      h("p", { class: "progress-text", text: "質問 " + (index + 1) + " / " + total }),
      h("div", { class: "progress-bar", role: "progressbar", "aria-valuemin": "1", "aria-valuemax": String(total), "aria-valuenow": String(index + 1) }, [
        h("div", { class: "progress-fill", style: "width:" + ((index + 1) / total) * 100 + "%" })
      ])
    ]);

    var options = h("div", { class: "options" }, q.options.map(function (o) {
      var isOn = q.multi ? selected.indexOf(o.value) !== -1 : selected === o.value;
      return h("button", {
        type: "button",
        class: "option" + (isOn ? " is-selected" : ""),
        "aria-pressed": String(isOn),
        onclick: function () { choose(q, o.value); }
      }, [
        h("span", { class: "option-label", text: o.label }),
        o.sub ? h("span", { class: "option-sub", text: o.sub }) : null,
        q.multi ? h("span", { class: "option-check", "aria-hidden": "true", text: isOn ? "✓ 選択中" : "" }) : null
      ]);
    }));

    var nav = h("div", { class: "nav" }, [
      h("button", { type: "button", class: "btn btn-secondary", onclick: function () { goTo(index - 1); } }, ["◀ もどる"]),
      q.multi
        ? h("button", {
            type: "button",
            class: "btn btn-primary",
            onclick: function () { goTo(index + 1); }
          }, [selected.length ? "つぎへ ▶" : "わからないので、つぎへ ▶"])
        : null
    ]);

    show([
      progress,
      h("section", { class: "card" }, [
        h("h2", { class: "question", text: q.title }),
        q.note ? h("p", { class: "note", text: q.note }) : null,
        options
      ]),
      nav
    ]);
  }

  function choose(q, value) {
    if (q.multi) {
      var list = state.answers[q.key];
      var i = list.indexOf(value);
      if (value === "unknown") {
        state.answers[q.key] = i === -1 ? ["unknown"] : [];
      } else {
        list = list.filter(function (v) { return v !== "unknown"; });
        if (i === -1) list.push(value);
        else list.splice(list.indexOf(value), 1);
        state.answers[q.key] = list;
      }
      renderQuestion(state.step);
    } else {
      state.answers[q.key] = value;
      goTo(state.step + 1);
    }
  }

  // ---- 結果の画面 ----
  function renderResults() {
    var a = state.answers;
    var results = recommend(GIFTS, a, 5);

    var summary = h("section", { class: "card summary" }, [
      h("h2", { text: "おすすめの贈り物" }),
      h("p", { class: "summary-text" }, [
        "お孫さん：" + labelOf("age", a.age) + "　／　" + labelOf("occasion", a.occasion) + "　／　ご予算：" + labelOf("budget", a.budget)
      ])
    ]);

    var list;
    if (!results.length) {
      list = h("section", { class: "card" }, [
        h("p", { text: "ぴったりの候補が見つかりませんでした。ご予算を変えて、もう一度お試しください。" })
      ]);
    } else {
      list = h("ol", { class: "results" }, results.map(function (r, i) {
        var g = r.gift;
        return h("li", { class: "card result" }, [
          h("p", { class: "rank", text: "おすすめ " + (i + 1) }),
          h("h3", { class: "result-name", text: g.name }),
          h("p", { class: "price", text: "値段の目安：" + formatPrice(g.price) }),
          r.matched.length ? h("ul", { class: "tags" }, r.matched.map(function (m) { return h("li", { text: m }); })) : null,
          h("p", { class: "reason", text: g.reason }),
          h("div", { class: "tip" }, [
            h("p", { class: "tip-title", text: "選ぶときのポイント" }),
            h("p", { text: g.tip })
          ]),
          h("button", { type: "button", class: "btn btn-primary", onclick: function () { state.chosen = g; renderMemo(); } }, ["これにする"])
        ]);
      }));
    }

    var advice = h("section", { class: "card advice" }, [
      h("h2", { text: "贈る前に、ひとこと確認を" }),
      h("ul", {}, [
        h("li", { text: "親御さん（お子さん）に「これを贈ろうと思う」と伝えると、ほかの人と重なりません。" }),
        h("li", { text: "置き場所が必要なもの、ゲームやスマホに関わるものは、家庭のルールを聞いておきましょう。" }),
        h("li", { text: "手書きのひとことカードをそえると、気持ちがより伝わります。" })
      ])
    ]);

    show([
      summary,
      list,
      advice,
      h("div", { class: "nav" }, [
        h("button", { type: "button", class: "btn btn-secondary", onclick: function () { goTo(QUESTIONS.length - 1); } }, ["◀ もどる"]),
        h("button", { type: "button", class: "btn btn-secondary", onclick: restart }, ["最初からやり直す"])
      ])
    ]);
  }

  // ---- お店で見せるメモ ----
  function renderMemo() {
    var a = state.answers;
    var g = state.chosen;
    var rows = [
      ["ほしいもの", g.name],
      ["贈る相手", "孫（" + labelOf("age", a.age) + "）"],
      ["お祝い", labelOf("occasion", a.occasion)],
      ["予算", labelOf("budget", a.budget)],
      ["お願い", "プレゼント用の包装をお願いします"]
    ];

    show([
      h("section", { class: "card memo" }, [
        h("h2", { text: "お店で見せるメモ" }),
        h("p", { class: "note no-print", text: "この画面をお店の人に見せるか、印刷してお持ちください。" }),
        h("dl", { class: "memo-list" }, rows.reduce(function (acc, row) {
          acc.push(h("dt", { text: row[0] }));
          acc.push(h("dd", { text: row[1] }));
          return acc;
        }, [])),
        h("div", { class: "message-box" }, [
          h("p", { class: "tip-title", text: "カードにそえる言葉の例" }),
          h("p", { class: "message", text: "「" + g.message + "」" })
        ]),
        h("div", { class: "tip" }, [
          h("p", { class: "tip-title", text: "選ぶときのポイント" }),
          h("p", { text: g.tip })
        ])
      ]),
      h("div", { class: "nav no-print" }, [
        h("button", { type: "button", class: "btn btn-secondary", onclick: renderResults }, ["◀ ほかの候補を見る"]),
        h("button", { type: "button", class: "btn btn-primary", onclick: function () { window.print(); } }, ["印刷する"])
      ])
    ]);
  }

  // ---- 画面の切りかえ ----
  function goTo(step) {
    state.step = step;
    if (step < 0) renderStart();
    else if (step < QUESTIONS.length) renderQuestion(step);
    else renderResults();
  }

  function restart() {
    state = { step: -1, answers: { likes: [] }, chosen: null };
    goTo(-1);
  }

  // ---- 文字の大きさ ----
  var fontButtons = document.querySelectorAll(".font-btn");
  function setFontSize(size) {
    document.documentElement.classList.toggle("text-large", size === "large");
    fontButtons.forEach(function (b) {
      var on = b.getAttribute("data-size") === size;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", String(on));
    });
    try { localStorage.setItem("mago-font", size); } catch (e) { /* 保存できなくても動かす */ }
  }
  fontButtons.forEach(function (b) {
    b.addEventListener("click", function () { setFontSize(b.getAttribute("data-size")); });
  });
  try { setFontSize(localStorage.getItem("mago-font") || "normal"); } catch (e) { setFontSize("normal"); }

  goTo(-1);
})();
