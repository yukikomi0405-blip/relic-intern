// 画面の表示と操作
(function () {
  var app = document.getElementById("app");
  var STORE_KEY = "mago-oiwai-children";
  var children = loadChildren();

  // ---- 保存（この端末の中だけに保存する） ----
  function loadChildren() {
    try {
      var list = JSON.parse(localStorage.getItem(STORE_KEY)) || [];
      return list.map(function (c) {
        return { id: c.id, name: c.name, birthday: c.birthday, memos: c.memos || [] };
      });
    } catch (e) {
      return [];
    }
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(children)); } catch (e) { /* 保存できなくても動かす */ }
  }
  function childById(id) {
    return children.filter(function (c) { return c.id === id; })[0];
  }

  // ---- 要素を作る小さな関数 ----
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "class") el.className = attrs[k];
      else if (k === "text") el.textContent = attrs[k];
      else if (k.indexOf("on") === 0) el.addEventListener(k.slice(2), attrs[k]);
      else el.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) {
      if (c) el.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return el;
  }
  function btn(label, cls, onclick) {
    return h("button", { type: "button", class: "btn " + cls, onclick: onclick }, [label]);
  }
  function back(label, onclick) {
    return h("div", { class: "nav" }, [btn("◀ " + label, "btn-secondary", onclick)]);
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

  function picked(child) {
    return pickTopic(child, new Date(), child.memos);
  }
  function memoLine(p) {
    if (!p.memo) return null;
    var what = p.memo.text ? "「" + p.memo.text + "」" : "「" + categoryLabel(p.memo.category) + "」のこと";
    return "前に" + what + "とメモされていましたね。";
  }

  // ---- ホーム ----
  function renderHome() {
    if (!children.length) {
      show([
        h("section", { class: "card intro" }, [
          h("h2", { text: "お孫さんと話すきっかけを、お届けします" }),
          h("p", { text: "お孫さんの学年と季節に合わせて、こんなことをお知らせします。" }),
          h("ul", { class: "intro-list" }, [
            h("li", { text: "今、聞いてみるといい話題" }),
            h("li", { text: "ちょっとした応援の贈り物" })
          ]),
          h("p", { text: "登録するのは、呼び名と誕生日だけです。" }),
          btn("孫を登録する", "btn-primary btn-big", function () { renderChildForm(null); })
        ]),
        h("p", { class: "privacy note", text: "登録した内容は、このスマホ（パソコン）の中だけに保存されます。" })
      ]);
      return;
    }

    var cards = children.map(function (c) {
      var p = picked(c);
      return h("section", { class: "card child-card" }, [
        h("div", { class: "child-head" }, [
          h("h2", { class: "child-name" }, [c.name, h("span", { class: "child-grade", text: "（" + p.grade.short + "）" })]),
          btn("変更", "btn-small btn-secondary", function () { renderChildForm(c); })
        ]),
        h("p", { class: "topic-title", text: p.topic.title }),
        memoLine(p) ? h("p", { class: "memo-line", text: memoLine(p) }) : null,
        h("div", { class: "actions" }, [
          btn("聞いてみること を見る", "btn-primary", function () { renderQuestions(c); }),
          btn("応援の贈り物 を見る", "btn-primary", function () { renderGifts(c); }),
          btn("聞いた話を メモする", "btn-secondary", function () { renderMemo(c); })
        ])
      ]);
    });

    show(cards.concat([
      h("div", { class: "nav" }, [btn("＋ 孫を追加する", "btn-secondary btn-wide", function () { renderChildForm(null); })]),
      h("p", { class: "privacy note", text: "登録した内容は、このスマホ（パソコン）の中だけに保存されます。" })
    ]));
  }

  // ---- 孫の登録・変更 ----
  function renderChildForm(child) {
    var isNew = !child;
    var today = new Date();
    var b = child ? child.birthday.split("-").map(Number) : [today.getFullYear() - 10, 4, 1];

    function select(id, from, to, value, unit, label) {
      var s = h("select", { id: id, class: "select", "aria-label": label });
      for (var i = from; i <= to; i++) {
        var o = h("option", { value: String(i), text: i + unit });
        if (i === value) o.selected = true;
        s.appendChild(o);
      }
      return s;
    }
    var yearSel = select("b-year", today.getFullYear() - 25, today.getFullYear(), b[0], "年", "生まれた年");
    var monthSel = select("b-month", 1, 12, b[1], "月", "生まれた月");
    var daySel = select("b-day", 1, 31, b[2], "日", "生まれた日");
    var nameInput = h("input", { id: "c-name", class: "text-input", type: "text", value: child ? child.name : "", placeholder: "例：はるちゃん", autocomplete: "off" });
    var gradeHint = h("p", { class: "grade-hint", "aria-live": "polite" });
    var error = h("p", { class: "error", role: "alert" });

    function readDate() {
      var y = Number(yearSel.value), m = Number(monthSel.value), d = Number(daySel.value);
      var date = new Date(y, m - 1, d);
      return date.getMonth() === m - 1 ? date : null;
    }
    function updateHint() {
      var date = readDate();
      gradeHint.textContent = date && date <= today ? "→ 今は「" + gradeOf(toKey(date), today).label + "」です" : "";
    }
    [yearSel, monthSel, daySel].forEach(function (s) { s.addEventListener("change", updateHint); });
    updateHint();

    function submit() {
      var date = readDate();
      if (!nameInput.value.trim()) { error.textContent = "呼び名を入れてください。"; nameInput.focus(); return; }
      if (!date) { error.textContent = monthSel.value + "月" + daySel.value + "日はありません。日にちを確かめてください。"; return; }
      if (date > today) { error.textContent = "未来の日にちになっています。"; return; }
      if (isNew) {
        children.push({ id: "c" + Date.now(), name: nameInput.value.trim(), birthday: toKey(date), memos: [] });
      } else {
        child.name = nameInput.value.trim();
        child.birthday = toKey(date);
      }
      save();
      renderHome();
    }
    function remove() {
      if (!window.confirm(child.name + "の登録を消します。メモも消えます。よろしいですか？")) return;
      children = children.filter(function (c) { return c.id !== child.id; });
      save();
      renderHome();
    }

    show([
      h("section", { class: "card form" }, [
        h("h2", { text: isNew ? "お孫さんを登録する" : child.name + "の登録を変える" }),
        h("label", { class: "field-label", for: "c-name", text: "呼び名" }),
        nameInput,
        h("p", { class: "field-label", text: "誕生日" }),
        h("div", { class: "date-row" }, [yearSel, monthSel, daySel]),
        gradeHint,
        error
      ]),
      h("div", { class: "nav" }, [
        btn("◀ もどる", "btn-secondary", renderHome),
        btn("保存する", "btn-primary", submit)
      ]),
      isNew ? null : h("div", { class: "nav" }, [btn("この登録を消す", "btn-danger", remove)])
    ]);
  }

  // ---- 聞いてみること ----
  function renderQuestions(child) {
    var p = picked(child);
    show([
      h("section", { class: "card" }, [
        h("p", { class: "context", text: child.name + "（" + p.grade.short + "）　" + p.topic.title }),
        h("h2", { text: "電話やLINEで、聞いてみませんか" }),
        h("ul", { class: "question-list" }, questionsFor(p).map(function (q) { return h("li", { text: q }); })),
        p.topic.note ? h("p", { class: "note", text: "※" + p.topic.note }) : null,
        h("p", { class: "hint", text: "聞いた話は、メモしておくと次の話題に使えます。" }),
        btn("聞いた話を メモする", "btn-primary btn-wide", function () { renderMemo(child); })
      ]),
      back("もどる", renderHome)
    ]);
  }

  // ---- 応援の贈り物 ----
  var TYPE_LABEL = { free: "お金のかからない応援", cash: "お金＋ひとこと", item: "贈り物" };

  function renderGifts(child) {
    var p = picked(child);
    show([
      h("section", { class: "card summary" }, [
        h("p", { class: "context", text: child.name + "（" + p.grade.short + "）　" + p.topic.title }),
        h("h2", { text: "応援の贈り物" })
      ]),
      h("ol", { class: "results" }, p.topic.gifts.map(function (g) {
        return h("li", { class: "card result" }, [
          h("p", { class: "gift-type type-" + g.type, text: TYPE_LABEL[g.type] }),
          h("h3", { class: "result-name", text: g.name }),
          g.price ? h("p", { class: "price", text: "目安：" + g.price }) : null,
          h("div", { class: "message-box" }, [
            h("p", { class: "tip-title", text: "添えるひとことの例" }),
            h("p", { class: "message", text: "「" + g.message + "」" })
          ]),
          h("div", { class: "actions" }, [
            h("a", { class: "btn btn-line", href: lineShareUrl(g.message), target: "_blank", rel: "noopener" }, ["このひとことを LINEで送る"]),
            g.type === "item" ? btn("この贈り物の 手配をたのむ", "btn-primary", function () { renderOrder(child, p, g); }) : null
          ])
        ]);
      })),
      back("もどる", renderHome)
    ]);
  }

  // ---- 手配の申し込み（試作） ----
  function renderOrder(child, p, g) {
    var rows = [
      ["贈る相手", child.name + "（" + p.grade.label + "）"],
      ["贈り物", g.name],
      ["目安", g.price],
      ["添えるカード", "「" + g.message + "」"],
      ["手配の料金", "検討中"]
    ];
    show([
      h("section", { class: "card memo" }, [
        h("h2", { text: "手配のお申し込み" }),
        h("p", { text: "購入・包装・発送を、こちらで代わりに行います。" }),
        h("dl", { class: "memo-list" }, rows.reduce(function (acc, r) {
          acc.push(h("dt", { text: r[0] }));
          acc.push(h("dd", { text: r[1] }));
          return acc;
        }, [])),
        h("p", { class: "trial", text: "これは試作版です。申し込んでも、実際の注文はされません。" })
      ]),
      h("div", { class: "nav" }, [
        btn("◀ もどる", "btn-secondary", function () { renderGifts(child); }),
        btn("申し込む", "btn-primary", function () { renderOrderDone(child, g); })
      ])
    ]);
  }

  function renderOrderDone(child, g) {
    show([
      h("section", { class: "card" }, [
        h("h2", { text: "お申し込みを受けつけました（試作）" }),
        h("p", { text: "「" + g.name + "」を" + child.name + "にお届けする準備をします。" }),
        h("p", { class: "hint", text: "届いたころに、電話で感想を聞いてみてください。聞いた話はメモしておけます。" }),
        btn("ホームへ", "btn-primary btn-wide", renderHome)
      ])
    ]);
  }

  // ---- メモ ----
  function renderMemo(child) {
    var category = null;
    var catBox = h("div", { class: "options options-compact" });
    var textInput = h("input", { id: "m-text", class: "text-input", type: "text", autocomplete: "off", placeholder: "例：バスケ部に入った" });
    var error = h("p", { class: "error", role: "alert" });

    function drawCats() {
      catBox.innerHTML = "";
      MEMO_CATEGORIES.forEach(function (c) {
        var on = category === c.value;
        catBox.appendChild(h("button", {
          type: "button",
          class: "option" + (on ? " is-selected" : ""),
          "aria-pressed": String(on),
          onclick: function () { category = c.value; textInput.placeholder = c.example; error.textContent = ""; drawCats(); }
        }, [h("span", { class: "option-label", text: c.label })]));
      });
    }
    drawCats();

    function submit() {
      if (!category) { error.textContent = "どんな話だったか、1つ選んでください。"; return; }
      child.memos.push({ date: toKey(new Date()), category: category, text: textInput.value.trim() });
      save();
      renderHome();
    }
    function removeMemo(m) {
      if (!window.confirm("このメモを消します。よろしいですか？")) return;
      child.memos = child.memos.filter(function (x) { return x !== m; });
      save();
      renderMemo(child);
    }

    var past = child.memos.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).slice(0, 5);

    show([
      h("section", { class: "card form" }, [
        h("h2", { text: child.name + "について聞いた話" }),
        h("p", { class: "field-label", text: "1. どんな話でしたか？" }),
        catBox,
        h("label", { class: "field-label", for: "m-text", text: "2. ひとことで（書かなくても大丈夫です）" }),
        textInput,
        error,
        btn("メモを残す", "btn-primary btn-wide", submit)
      ]),
      past.length
        ? h("section", { class: "card" }, [
            h("h2", { class: "h-small", text: "これまでのメモ" }),
            h("ul", { class: "past-memos" }, past.map(function (m) {
              return h("li", {}, [
                h("span", { class: "past-date", text: formatDate(parseDate(m.date)) }),
                h("span", { class: "past-text", text: categoryLabel(m.category) + (m.text ? "：" + m.text : "") }),
                btn("消す", "btn-small btn-secondary", function () { removeMemo(m); })
              ]);
            }))
          ])
        : null,
      back("もどる", renderHome)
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
