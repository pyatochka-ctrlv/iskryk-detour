/* Пульт учительки: єдине місце, де змінюється стан гри. */
(function () {
  const D = window.GAME_DATA, LAST = D.levels.length - 1;
  const $ = s => document.querySelector(s);

  // scene: номер сценки. Новий номер = екран програє анімацію.
  const START = { phase: "start", level: 0, route: null, phrase: "", reply: "", sound: false, instant: true, scene: 0, stamp: 0 };
  let state, history, open = false;
  let screen = { seen: 0, stamp: 0, blocked: false, hiddenTab: false };

  const saved = Sync.load();
  state = saved ? saved.state : Object.assign({}, START);
  history = (saved && saved.history) || [];

  function commit(patch, fromHistory) {
    if (!fromHistory && !("sound" in patch)) {
      // у «Назад» зберігаємо крок без побічних сценок «а що буде, якщо…»
      const h = { phase: state.phase, level: state.level, route: state.route === "detour" ? "detour" : null, phrase: state.phrase, reply: state.reply };
      const top = history[history.length - 1];
      const same = (a, b) => a && a.phase === b.phase && a.level === b.level && a.route === b.route;
      if (!same(top, h) && !same(h, Object.assign({}, state, patch))) history.push(h);
      if (history.length > 60) history.shift();
    }
    const stamp = Math.max(Date.now(), state.stamp + 1);
    state = Object.assign({}, state, { instant: false }, patch, { stamp });
    if (!("sound" in patch)) state.scene = stamp;
    publish();
    render();
  }
  function publish() {
    Sync.save({ state, history });
    Sync.send("state", { state });
  }

  /* ---------- дії ---------- */
  const goLevel = n => { open = false; $("#ownText").value = ""; commit({ phase: "level", level: n, route: null, phrase: "", reply: "" }); };
  const goFinal = () => { open = false; commit({ phase: "final", route: null, phrase: "", reply: "" }); };
  function detour(phrase, reply) { commit({ route: "detour", phrase, reply }); }

  document.querySelectorAll(".route").forEach(b => b.onclick = () => {
    if (b.dataset.r === "detour") {
      open = !open; render();
      if (open) $("#phrases").scrollIntoView({ block: "nearest", behavior: "smooth" });
      return;
    }
    open = false;
    commit({ route: b.dataset.r, phrase: "", reply: "" });
  });
  $("#next").onclick = () => {
    if (state.phase === "start") goLevel(0);
    else if (state.level < LAST) goLevel(state.level + 1);
    else goFinal();
  };
  $("#final").onclick = goFinal;
  $("#restart").onclick = () => { open = false; commit({ phase: "start", level: 0, route: null, phrase: "", reply: "", instant: true }); };
  $("#back").onclick = () => {
    open = false;
    // «Врізатися» / «Образитися» → просто назад до шлагбаума
    if (state.route === "crash" || state.route === "sulk") return commit({ route: null, instant: true }, true);
    const h = history.pop();
    if (h) commit(Object.assign({ instant: true }, h), true);
  };
  $("#sound").onclick = () => commit({ sound: !state.sound });
  $("#own").onsubmit = e => {
    e.preventDefault();
    const text = $("#ownText").value.trim();
    if (!text) return $("#ownText").focus();
    detour(text, document.querySelector("#replies input:checked").value);
  };

  /* ---------- вигляд ---------- */
  let shownLevel = null;
  function button(text, onclick) {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = text; b.onclick = onclick;
    return b;
  }
  function renderLevel(l) {
    $("#examples").replaceChildren(...l.examples.map(x => {
      const text = x.text || x;
      return button(text, () => detour(text, x.reply || l.reply));
    }));
    $("#chips").replaceChildren(...D.phrases.map(p => button(p.text, () => detour(p.text, l.replies[p.id] || l.reply))));
    const answers = [...new Set([l.replyAny, l.reply])];
    $("#replies legend").textContent = l.whoName + " відповість:";
    $("#replies").replaceChildren($("#replies legend"), ...answers.map((a, i) => {
      const lab = document.createElement("label"), r = document.createElement("input");
      r.type = "radio"; r.name = "reply"; r.value = a; r.checked = i === 0;
      lab.append(r, a);
      return lab;
    }));
  }
  function render() {
    const lvl = state.phase === "level", l = D.levels[state.level], done = lvl && state.route === "detour";
    $("#level").textContent = lvl ? `Рівень ${state.level + 1} з ${LAST + 1}` : state.phase === "start" ? "Старт" : "Фінал";
    $("#storyHead").textContent = lvl ? "Зачитайте вголос" : "Що робити";
    $("#situation").textContent = lvl ? l.situation : state.phase === "start"
      ? "Покажіть дітям мапу: Іскрик їде до Галявини друзів, а на дорозі шлагбауми «НІ». Запитайте: «Допоможемо йому знайти об’їзди?» Потім натисніть «Почати: рівень 1»."
      : "Іскрик на Галявині друзів! Запитайте: «Які слова допомогли нам об’їхати “ні”?»";
    $("#hint").hidden = $("#routes").hidden = !lvl;
    $("#phrases").hidden = !lvl || !open;
    if (lvl && shownLevel !== state.level) { renderLevel(l); shownLevel = state.level; }
    document.querySelectorAll(".route").forEach(b => b.classList.toggle("now", state.route === b.dataset.r));
    document.querySelector(".detour").setAttribute("aria-expanded", open);
    const next = $("#next");
    next.textContent = state.phase === "start" ? "Почати: рівень 1" : state.level === LAST ? "До Галявини друзів" : "Наступний рівень";
    next.disabled = state.phase === "final" || (lvl && !done);
    next.title = lvl && !done ? "Спершу покажіть «Об’їзд», тоді дорога відкриється" : "";
    $("#final").disabled = state.phase === "final";
    $("#back").disabled = !history.length && !["crash", "sulk"].includes(state.route);
    $("#restart").disabled = state.phase === "start";
    $("#sound").setAttribute("aria-checked", state.sound);
    $("#sound span").textContent = state.sound ? "Звук увімкнено" : "Звук вимкнено";
    renderStatus();
  }
  function renderStatus() {
    const alive = Date.now() - screen.seen < 5500, st = $("#status");
    const hid = alive && screen.hiddenTab, ok = alive && screen.stamp === state.stamp;
    st.className = ok && !hid ? "ok" : alive ? "wait" : "";
    const text = hid ? "Екран відкрито, але його вкладка схована" : ok ? "Екран синхронізовано" : alive ? "Синхронізую…" : "Екран гри не відкрито";
    if (st.querySelector("span").textContent !== text) st.querySelector("span").textContent = text;
    const warn = alive && state.sound && screen.blocked;
    $("#warn").hidden = !warn;
    if (warn) $("#warn").textContent = "Щоб звук запрацював, клацніть один раз мишкою на вкладці «Екран гри».";
  }

  /* ---------- зв’язок з екраном ---------- */
  Sync.on(m => {
    if (m.type === "pong") {
      screen = { seen: Date.now(), stamp: m.stamp, blocked: m.blocked, hiddenTab: m.hiddenTab };
      if (m.stamp !== state.stamp && m.stamp < state.stamp) Sync.send("state", { state }); // екран відстав або щойно відкрився
      renderStatus();
    }
    // відкрито ще один пульт: підхоплюємо його стан
    if (m.type === "state" && m.state.stamp > state.stamp) {
      const d = Sync.load();
      state = m.state; history = (d && d.history) || history;
      render();
    }
  });
  setInterval(() => { Sync.send("ping"); renderStatus(); }, 2000);

  if (!state.stamp) { state.stamp = Date.now(); state.scene = state.stamp; }
  render();
  publish();
  Sync.send("ping");
})();
