// 画面の表示と操作
(function () {
  var app = document.getElementById("app");
  var STORE_KEY = "mago-oiwai-children";
  var SOON_DAYS = 30; // この日数以内なら「そろそろ準備を」と出す

  var state = {
    children: loadChildren(),
    flow: null,   // 質問の進み具合 { keys, index, answers, child, event }
    chosen: null  // 選んだ贈り物
  };

  // ---- 保存（この端末の中だけに保存する） ----
  function loadChildren() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || []; } catch (e) { return []; }
  }
  function saveChildren() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state.children)); } catch (e) { /* 保存できなくても動かす */ }
  }

  // ---- 要素を作る小さな関数 ----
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
  function btn(label, cls, onclick) {
    return h("button", { type: "button", class: "btn " + cls, onclick: onclick }, [label]);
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

  function question(key) {
    return QUESTIONS.filter(function (q) { return q.key === key; })[0];
  }
  function labelOf(key, value) {
    var o = question(key).options.filter(function (x) { return x.value === value; })[0];
    return o ? o.label : "";
  }
  function ageLabel(range) {
    var r = parseRange(range);
    return r[0] === r[1] ? r[0] + "歳" : labelOf("age", range);
  }
  function childById(id) {
    return state.children.filter(function (c) { return c.id === id; })[0];
  }

  // ---- ホーム ----
  function renderHome() {
    var today = new Date();
    var events = upcomingEvents(state.children, today, 365);
    var nodes = [];

    if (!state.children.length) {
      nodes.push(h("section", { class: "card intro" }, [
        h("h2", { text: "お孫さんへの贈り物、いっしょに考えましょう" }),
        h("p", { text: "お孫さんの誕生日を登録すると、お祝いの日をお知らせします。" }),
        h("ul", { class: "intro-list" }, [
          h("li", { text: "誕生日・七五三・入学・成人式などの日が分かります" }),
          h("li", { text: "年齢とお祝いに合った贈り物を「こんなのどう？」とご提案します" }),
          h("li", { text: "迷ったら、LINEで親御さんに相談できます" })
        ]),
        btn("孫を登録する", "btn-primary btn-big", function () { renderChildForm(null); })
      ]));
    } else {
      var soon = groupEvents(events).slice(0, 5);
      nodes.push(h("section", { class: "card" }, [
        h("h2", { text: "もうすぐのお祝い" }),
        soon.length
          ? h("ul", { class: "events" }, soon.map(renderEventItem))
          : h("p", { text: "1年以内のお祝いはありません。" }),
        events.length
          ? h("div", { class: "calendar-box" }, [
              h("p", { class: "note", text: "スマホのカレンダーに入れると、2週間前にお知らせが出ます。" }),
              btn("カレンダーに登録する", "btn-secondary", function () { downloadICS(events); })
            ])
          : null
      ]));

      nodes.push(h("section", { class: "card" }, [
        h("h2", { text: "登録したお孫さん" }),
        h("ul", { class: "children" }, state.children.map(function (c) {
          var age = ageOn(c.birthday, today);
          return h("li", { class: "child" }, [
            h("span", { class: "child-name", text: c.name }),
            h("span", { class: "child-age", text: age + "歳" }),
            btn("変更", "btn-small btn-secondary", function () { renderChildForm(c); })
          ]);
        })),
        btn("＋ 孫を追加する", "btn-secondary", function () { renderChildForm(null); })
      ]));
    }

    nodes.push(h("section", { class: "card" }, [
      h("h2", { class: "h-small", text: "登録しないで探す" }),
      h("p", { text: "年齢とお祝いを選んで、贈り物を探せます。" }),
      btn("贈り物を探す", "btn-secondary", startFreeSearch)
    ]));

    nodes.push(h("p", { class: "privacy note", text: "登録した内容は、このスマホ（パソコン）の中だけに保存されます。" }));
    show(nodes);
  }

  // 同じ日の同じお祝い（クリスマスなど）は、1枚のカードにまとめる
  function groupEvents(events) {
    var groups = [];
    var byKey = {};
    events.forEach(function (ev) {
      var key = toKey(ev.date) + "|" + ev.title;
      if (!byKey[key]) {
        byKey[key] = { date: ev.date, title: ev.title, note: ev.note, daysLeft: ev.daysLeft, events: [] };
        groups.push(byKey[key]);
      }
      byKey[key].events.push(ev);
    });
    return groups;
  }

  function renderEventItem(g) {
    var soon = g.daysLeft <= SOON_DAYS;
    var left = g.daysLeft === 0 ? "今日です" : "あと" + g.daysLeft + "日";
    var names = g.events.map(function (ev) { return ev.childName; }).join("・");
    var single = g.events.length === 1;
    return h("li", { class: "event" + (soon ? " is-soon" : "") }, [
      h("p", { class: "event-date" }, [formatDate(g.date) + "　", h("strong", { text: left })]),
      h("p", { class: "event-title", text: names + "の" + g.title }),
      g.note ? h("p", { class: "note", text: "※" + g.note }) : null,
      soon ? h("p", { class: "event-alert", text: "そろそろ準備を始めましょう" }) : null
    ].concat(g.events.map(function (ev) {
      var label = single ? "こんなのどう？ 贈り物を見る" : ev.childName + "への贈り物を見る";
      return btn(label, "btn-primary", function () { startEventSearch(ev); });
    })));
  }

  function downloadICS(events) {
    var blob = new Blob([toICS(events)], { type: "text/calendar;charset=utf-8" });
    var a = h("a", { href: URL.createObjectURL(blob), download: "mago-oiwai.ics" });
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  // ---- 孫の登録・変更 ----
  function renderChildForm(child) {
    var isNew = !child;
    var draft = child
      ? JSON.parse(JSON.stringify(child))
      : { id: "c" + Date.now(), name: "", birthday: "", gender: "", likes: [] };
    var today = new Date();
    var b = draft.birthday ? draft.birthday.split("-").map(Number) : [today.getFullYear() - 5, 1, 1];

    function select(id, from, to, value, unit) {
      var s = h("select", { id: id, class: "select" });
      for (var i = from; i <= to; i++) {
        var o = h("option", { value: String(i), text: i + unit });
        if (i === value) o.selected = true;
        s.appendChild(o);
      }
      return s;
    }
    var yearSel = select("b-year", today.getFullYear() - 30, today.getFullYear(), b[0], "年");
    var monthSel = select("b-month", 1, 12, b[1], "月");
    var daySel = select("b-day", 1, 31, b[2], "日");
    var nameInput = h("input", { id: "c-name", class: "text-input", type: "text", value: draft.name, placeholder: "例：はるちゃん", autocomplete: "off" });
    var error = h("p", { class: "error", role: "alert" });

    function toggleGroup(options, isOn, onPick) {
      return h("div", { class: "options options-compact" }, options.map(function (o) {
        var on = isOn(o.value);
        return h("button", {
          type: "button",
          class: "option" + (on ? " is-selected" : ""),
          "aria-pressed": String(on),
          onclick: function () { onPick(o.value); rerender(); }
        }, [h("span", { class: "option-label", text: o.label })]);
      }));
    }
    var genderBox = h("div");
    var likesBox = h("div");
    function rerender() {
      genderBox.innerHTML = "";
      genderBox.appendChild(toggleGroup(
        [{ value: "girl", label: "女の子" }, { value: "boy", label: "男の子" }, { value: "", label: "答えない" }],
        function (v) { return draft.gender === v; },
        function (v) { draft.gender = v; }
      ));
      likesBox.innerHTML = "";
      likesBox.appendChild(toggleGroup(
        question("likes").options.filter(function (o) { return o.value !== "unknown"; }),
        function (v) { return draft.likes.indexOf(v) !== -1; },
        function (v) {
          var i = draft.likes.indexOf(v);
          if (i === -1) draft.likes.push(v); else draft.likes.splice(i, 1);
        }
      ));
    }
    rerender();

    function save() {
      var y = Number(yearSel.value), m = Number(monthSel.value), d = Number(daySel.value);
      var date = new Date(y, m - 1, d);
      if (!nameInput.value.trim()) { error.textContent = "呼び名を入れてください。"; nameInput.focus(); return; }
      if (date.getMonth() !== m - 1) { error.textContent = m + "月" + d + "日はありません。日にちを確かめてください。"; return; }
      if (date > today) { error.textContent = "未来の日にちになっています。"; return; }
      draft.name = nameInput.value.trim();
      draft.birthday = toKey(date);
      if (isNew) state.children.push(draft);
      else state.children = state.children.map(function (c) { return c.id === draft.id ? draft : c; });
      saveChildren();
      renderHome();
    }
    function remove() {
      if (!window.confirm(draft.name + "の登録を消します。よろしいですか？")) return;
      state.children = state.children.filter(function (c) { return c.id !== draft.id; });
      saveChildren();
      renderHome();
    }

    show([
      h("section", { class: "card form" }, [
        h("h2", { text: isNew ? "お孫さんを登録する" : draft.name + "の登録を変える" }),
        h("label", { class: "field-label", for: "c-name", text: "呼び名" }),
        nameInput,
        h("p", { class: "field-label", text: "誕生日" }),
        h("div", { class: "date-row" }, [yearSel, monthSel, daySel]),
        h("p", { class: "field-label", text: "性別（ひな祭り・七五三のお知らせに使います）" }),
        genderBox,
        h("p", { class: "field-label", text: "好きなこと（分かれば。あとで変えられます）" }),
        likesBox,
        error
      ]),
      h("div", { class: "nav" }, [
        btn("◀ もどる", "btn-secondary", renderHome),
        btn("保存する", "btn-primary", save)
      ]),
      isNew ? null : h("div", { class: "nav" }, [btn("この登録を消す", "btn-danger", remove)])
    ]);
  }

  // ---- 質問の流れ ----
  function startFreeSearch() {
    state.flow = {
      keys: ["age", "occasion", "budget", "likes", "kind"],
      index: 0,
      answers: { likes: [] },
      child: null,
      event: null
    };
    renderQuestion();
  }

  function startEventSearch(ev) {
    var child = childById(ev.childId);
    var likes = child && child.likes.length ? child.likes.slice() : [];
    state.flow = {
      keys: likes.length ? ["budget", "kind"] : ["budget", "likes", "kind"],
      index: 0,
      answers: { age: ev.age + "-" + ev.age, occasion: ev.occasion, likes: likes },
      child: child,
      event: ev
    };
    renderQuestion();
  }

  function renderQuestion() {
    var f = state.flow;
    if (f.index < 0) { renderHome(); return; }
    if (f.index >= f.keys.length) { renderResults(); return; }

    var q = question(f.keys[f.index]);
    var total = f.keys.length;
    var selected = f.answers[q.key];

    var context = f.event
      ? h("p", { class: "context", text: f.event.childName + "の" + f.event.title + "（" + f.event.age + "歳）" })
      : null;

    var progress = h("div", { class: "progress" }, [
      h("p", { class: "progress-text", text: "質問 " + (f.index + 1) + " / " + total }),
      h("div", { class: "progress-bar", role: "progressbar", "aria-valuemin": "1", "aria-valuemax": String(total), "aria-valuenow": String(f.index + 1) }, [
        h("div", { class: "progress-fill", style: "width:" + ((f.index + 1) / total) * 100 + "%" })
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

    show([
      context,
      progress,
      h("section", { class: "card" }, [
        h("h2", { class: "question", text: q.title }),
        q.note ? h("p", { class: "note", text: q.note }) : null,
        options
      ]),
      h("div", { class: "nav" }, [
        btn("◀ もどる", "btn-secondary", function () { f.index--; renderQuestion(); }),
        q.multi
          ? btn(selected.length ? "つぎへ ▶" : "わからないので、つぎへ ▶", "btn-primary", function () { f.index++; renderQuestion(); })
          : null
      ])
    ]);
  }

  function choose(q, value) {
    var f = state.flow;
    if (q.multi) {
      var list = f.answers[q.key];
      var i = list.indexOf(value);
      if (value === "unknown") {
        f.answers[q.key] = i === -1 ? ["unknown"] : [];
      } else {
        list = list.filter(function (v) { return v !== "unknown"; });
        if (i === -1) list.push(value);
        else list.splice(list.indexOf(value), 1);
        f.answers[q.key] = list;
      }
      renderQuestion();
    } else {
      f.answers[q.key] = value;
      f.index++;
      renderQuestion();
    }
  }

  // ---- 結果 ----
  function giftActions(g) {
    var f = state.flow;
    var links = shopLinks(g);
    var rel = hasAffiliate(SHOP_CONFIG) ? "sponsored noopener" : "noopener";
    var text = consultText(f.child && f.child.name, f.event && f.event.title, g.name);
    return h("div", { class: "actions" }, [
      h("a", { class: "btn btn-line", href: lineShareUrl(text), target: "_blank", rel: "noopener" }, ["LINEで親御さんに相談する"]),
      links.length
        ? h("div", { class: "shop-links" }, links.map(function (l) {
            return h("a", { class: "btn btn-secondary", href: l.url, target: "_blank", rel: rel }, [l.label]);
          }))
        : null,
      btn("お店で見せるメモを作る", "btn-secondary", function () { state.chosen = g; renderMemo(); })
    ]);
  }

  function renderResults() {
    var f = state.flow;
    var a = f.answers;
    var results = recommend(GIFTS, a, 5);
    var pr = sponsoredFor(GIFTS, a);

    var title = f.event ? f.event.childName + "の" + f.event.title : labelOf("occasion", a.occasion);
    var summary = h("section", { class: "card summary" }, [
      h("h2", { text: "こんなのどう？" }),
      h("p", { class: "summary-text", text: title + "　／　" + ageLabel(a.age) + "　／　ご予算：" + labelOf("budget", a.budget) })
    ]);

    var list = !results.length
      ? h("section", { class: "card" }, [h("p", { text: "ぴったりの候補が見つかりませんでした。ご予算を変えて、もう一度お試しください。" })])
      : h("ol", { class: "results" }, results.map(function (r, i) {
          var g = r.gift;
          return h("li", { class: "card result" }, [
            h("p", { class: "rank", text: "おすすめ " + (i + 1) }),
            h("h3", { class: "result-name", text: g.name }),
            h("p", { class: "price", text: "値段の目安：" + formatPrice(g.price) }),
            r.matched.length ? h("ul", { class: "tags" }, r.matched.map(function (m) { return h("li", { text: m }); })) : null,
            h("p", { class: "reason", text: g.reason }),
            h("div", { class: "tip" }, [h("p", { class: "tip-title", text: "選ぶときのポイント" }), h("p", { text: g.tip })]),
            giftActions(g)
          ]);
        }));

    var prBox = pr.length
      ? h("section", { class: "card pr" }, [
          h("h2", { class: "h-small" }, [h("span", { class: "pr-label", text: "PR" }), " 企業からのおすすめ"]),
          h("ul", { class: "pr-list" }, pr.map(function (g) {
            return h("li", {}, [
              h("h3", { class: "result-name", text: g.name }),
              h("p", { class: "price", text: "値段の目安：" + formatPrice(g.price) }),
              h("p", { text: g.reason }),
              giftActions(g)
            ]);
          }))
        ])
      : null;

    var advice = h("section", { class: "card advice" }, [
      h("h2", { class: "h-small", text: "贈る前に、ひとこと確認を" }),
      h("ul", {}, [
        h("li", { text: "お孫さんに直接聞きにくいときは、「LINEで親御さんに相談する」を押してください。相談の文章ができあがります。" }),
        h("li", { text: "置き場所が必要なもの、ゲームやスマホに関わるものは、家庭のルールを聞いておきましょう。" }),
        h("li", { text: "手書きのひとことカードをそえると、気持ちがより伝わります。" })
      ])
    ]);

    var disclosure = hasAffiliate(SHOP_CONFIG)
      ? h("p", { class: "note", text: "※通販サイトのリンクから買い物をされると、運営者に紹介料が入ることがあります。" })
      : null;

    show([
      summary,
      list,
      prBox,
      advice,
      disclosure,
      h("div", { class: "nav" }, [
        btn("◀ もどる", "btn-secondary", function () { f.index = f.keys.length - 1; renderQuestion(); }),
        btn("ホームへ", "btn-secondary", renderHome)
      ])
    ]);
  }

  // ---- お店で見せるメモ ----
  function renderMemo() {
    var f = state.flow;
    var a = f.answers;
    var g = state.chosen;
    var rows = [
      ["ほしいもの", g.name],
      ["贈る相手", "孫（" + ageLabel(a.age) + "）"],
      ["お祝い", f.event ? f.event.title : labelOf("occasion", a.occasion)],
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
        h("div", { class: "tip" }, [h("p", { class: "tip-title", text: "選ぶときのポイント" }), h("p", { text: g.tip })])
      ]),
      h("div", { class: "nav no-print" }, [
        btn("◀ ほかの候補を見る", "btn-secondary", renderResults),
        btn("印刷する", "btn-primary", function () { window.print(); })
      ])
    ]);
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

  var title = document.querySelector(".site-title");
  title.addEventListener("click", renderHome);
  title.addEventListener("keydown", function (e) { if (e.key === "Enter") renderHome(); });
  renderHome();
})();
