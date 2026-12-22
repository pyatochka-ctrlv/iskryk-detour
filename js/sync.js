/* Зв’язок «Пульт → Екран»: BroadcastChannel + запасний варіант через localStorage. */
(function () {
  const NAME = "iskryk-detour";
  const KEY = NAME + ":state";       // останній стан (щоб пережити перезавантаження вкладки)
  const MSG = NAME + ":msg:";        // запасний канал повідомлень
  const MAX_AGE = 3 * 60 * 60 * 1000; // старий урок не відновлюємо

  let bc = null;
  try { bc = new BroadcastChannel(NAME); } catch (e) { /* працюємо через storage */ }

  const handlers = [];
  const seen = [];
  function emit(m) {
    if (!m || !m.id || seen.includes(m.id)) return; // те саме повідомлення прийшло двома шляхами
    seen.push(m.id);
    if (seen.length > 60) seen.shift();
    handlers.forEach(h => h(m));
  }
  if (bc) bc.onmessage = e => emit(e.data);
  window.addEventListener("storage", e => {
    if (!e.key || !e.key.startsWith(MSG) || !e.newValue) return;
    try { emit(JSON.parse(e.newValue)); } catch (err) { /* чужі дані */ }
  });

  window.Sync = {
    on(h) { handlers.push(h); },
    send(type, data) {
      const m = Object.assign({ type, id: Date.now() + "-" + Math.random().toString(36).slice(2) }, data);
      if (bc) bc.postMessage(m);
      try { localStorage.setItem(MSG + type, JSON.stringify(m)); } catch (e) { /* приватний режим */ }
    },
    save(data) { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* - */ } },
    load() {
      try {
        const d = JSON.parse(localStorage.getItem(KEY));
        return d && d.state && Date.now() - d.state.stamp < MAX_AGE ? d : null;
      } catch (e) { return null; }
    }
  };
})();
