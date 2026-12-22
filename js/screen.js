/* Екран гри. Лише показує стан, який надсилає пульт. */
(function () {
  const D = window.GAME_DATA, A = window.Art;
  const $ = s => document.querySelector(s);
  const preview = new URLSearchParams(location.search).has("preview"); // мініатюра в пульті
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const stage = $("#stage"), svg = $("#world");
  if (preview) document.body.classList.add("preview");

  /* ================= Мапа ================= */
  const ROAD = "M95 925 C260 940 330 890 480 895 S800 925 1000 910 S1330 875 1500 885 C1790 900 1800 615 1550 605 S1200 625 960 612 S620 585 440 602 C150 630 140 345 400 335 S700 350 900 335 S1200 300 1370 306 S1500 306 1560 306";
  const STOPS = [[640, 905], [1060, 905], [1330, 612], [850, 605], [600, 342], [1110, 318]]; // приблизні точки зупинок
  const ZOOM = 2.1, WAIT = 105, AFTER = 150; // машинка чекає за 105 од. до шлагбаума, об’їзд закінчується через 150

  const NS = "http://www.w3.org/2000/svg";
  const meas = document.createElementNS(NS, "path");
  meas.setAttribute("d", ROAD);
  const roadLen = meas.getTotalLength();
  const at = (path, d) => path.getPointAtLength(d);
  const samples = [];
  for (let d = 0; d <= roadLen; d += 4) { const p = at(meas, d); samples.push([p.x, p.y, d]); }

  const stops = STOPS.map(([x, y]) => {
    const n = samples.reduce((a, b) => Math.hypot(a[0] - x, a[1] - y) < Math.hypot(b[0] - x, b[1] - y) ? a : b);
    const dir = at(meas, n[2] + 5).x > n[0] ? 1 : -1;
    const s = at(meas, n[2] - WAIT), e = at(meas, n[2] + AFTER), low = n[1] + 112;
    return {
      x: n[0], y: n[1], len: n[2], dir,
      detour: `M${s.x} ${s.y} C${s.x + 55 * dir} ${s.y + 6} ${n[0] - 100 * dir} ${low} ${n[0]} ${low} S${e.x - 60 * dir} ${e.y + 6} ${e.x} ${e.y}`
    };
  });

  function scenery() {
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const items = [[1845, 760, A.house], [870, 480, A.pond, 105], [70, 700, A.house]];
    const put = items.map(i => [i[0], i[1], i[3] || 75]);
    const free = (x, y, r) =>
      samples.every(p => Math.hypot(p[0] - x, p[1] - y) > 62 + r) &&
      put.every(p => Math.hypot(p[0] - x, p[1] - y) > p[2] + r) &&
      stops.every(s => { // місце для об’їзду, вогника і людини
        const u = (x - s.x) * s.dir, v = y - s.y;
        return !(u > -170 - r && u < 200 + r && v > 0 && v < 160 + r * 1.9) &&
               !(u > 60 - r && u < 350 + r && v < 0 && v > -215);
      }) && !(x > 1390 && y < 420);
    for (const [kind, r, count] of [[0, 30, 34], [1, 32, 26], [2, 30, 18], [3, 9, 60]]) {
      for (let t = 0, c = 0; t < 1500 && c < count; t++) {
        const x = rnd() * 2000 - 40, y = rnd() * 1080 + 50;
        if (free(x, y, r)) { items.push([x, y, A.TREES[kind]]); put.push([x, y, r]); c++; }
      }
    }
    return items.sort((a, b) => a[1] - b[1]).map(i => `<g transform="translate(${i[0].toFixed()} ${i[1].toFixed()})">${i[2]}</g>`).join("");
  }

  function meadow() {
    const pts = [0, 1, 2, 3, 4, 5].map(i => { const t = (i + 0.5) / 6; return [1490 + 350 * t, 82 + 4 * 46 * t * (1 - t)]; });
    return `<ellipse cx="1665" cy="235" rx="238" ry="148" fill="#E4F9C4" stroke="${A.N}" stroke-width="5"/>
      <g fill="#C9EFA0"><ellipse cx="1760" cy="330" rx="50" ry="11"/><ellipse cx="1540" cy="175" rx="34" ry="9"/></g>
      <path d="M1490 82 V212 M1840 34 V212" stroke="${A.N}" stroke-width="10" stroke-linecap="round"/>
      <g transform="translate(1843 36)"><path id="flag" d="M0 0 Q20 -10 36 0 T66 0 V40 Q50 50 34 40 T0 42Z" fill="${A.C}" stroke="${A.N}" stroke-width="4" stroke-linejoin="round"/></g>
      <path d="M1490 82 Q1665 174 1840 82" fill="none" stroke="${A.N}" stroke-width="4"/>
      ${pts.map(p => `<g transform="translate(${p[0]} ${p[1]})"><circle class="gbulb" cx="0" cy="13" r="12" stroke="${A.N}" stroke-width="4"/><rect x="-6" y="-4" width="12" height="8" rx="2" fill="${A.V}" stroke="${A.N}" stroke-width="3"/></g>`).join("")}
      <g class="yes"><g transform="translate(1642 262) scale(.8)">${A.person("friend")}</g>
      <g transform="translate(1740 272) scale(.8)">${A.person("girl")}</g></g>
      <g transform="translate(1815 290) scale(.9)">${A.cat}</g>`;
  }

  svg.innerHTML = `<g id="cam">
    <rect x="-600" y="-600" width="3120" height="2280" fill="#BFEFD9"/>
    <g fill="#AEE8CD"><ellipse cx="300" cy="760" rx="240" ry="70"/><ellipse cx="1050" cy="760" rx="300" ry="60"/><ellipse cx="1700" cy="1010" rx="260" ry="60"/><ellipse cx="760" cy="200" rx="330" ry="60"/><ellipse cx="1130" cy="470" rx="240" ry="50"/></g>
    <g id="detours">${stops.map((s, i) => `<mask id="dm${i}" maskUnits="userSpaceOnUse" x="-100" y="-100" width="2200" height="1400"><path class="dmask" d="${s.detour}" fill="none" stroke="#fff" stroke-width="90" stroke-linecap="round"/></mask>
      <g class="detour" mask="url(#dm${i})" fill="none" stroke-linecap="round"><path d="${s.detour}" stroke="${A.N}" stroke-width="74"/><path d="${s.detour}" stroke="${A.V}" stroke-width="64"/><path d="${s.detour}" stroke="${A.Y}" stroke-width="15" stroke-dasharray="24 27"/></g>`).join("")}</g>
    <g fill="none" stroke-linecap="round"><path d="${ROAD}" stroke="${A.N}" stroke-width="96"/><path d="${ROAD}" stroke="#9D97C4" stroke-width="86"/><path d="${ROAD}" stroke="${A.W}" stroke-width="6" stroke-dasharray="26 28"/></g>
    ${meadow()}${scenery()}
    ${stops.map((s, i) => `<g class="lamp" transform="translate(${s.x + 95 * s.dir} ${s.y - 50})">${A.lamp}</g><g class="barrier" transform="translate(${s.x} ${s.y})">${A.barrier(i, s.dir)}</g>`).join("")}
    <g id="who"><g class="pop"></g></g>
    <g id="fx"></g>
    <g id="car">${A.car}</g>
    <g id="cloudAt"><g id="cloud">${A.cloud}</g></g>
    <g id="boomAt"><g id="boom"><path d="M0 -58 L13 -32 L40 -46 L34 -18 L64 -10 L40 8 L54 34 L22 28 L8 54 L-10 30 L-40 42 L-34 14 L-64 4 L-38 -12 L-46 -40 L-16 -32Z" fill="${A.Y}" stroke="${A.N}" stroke-width="4" stroke-linejoin="round"/><text y="11" text-anchor="middle" font-size="30" font-weight="900" fill="${A.N}">БУМ!</text></g></g>
  </g>`;

  const cam = $("#cam"), carEl = $("#car"), who = $("#who"), fx = $("#fx");
  const lamps = [...document.querySelectorAll(".lamp")], gbulbs = [...document.querySelectorAll(".gbulb")];
  const barriers = [...document.querySelectorAll(".barrier")], detours = [...document.querySelectorAll(".detour")];
  const dmasks = [...document.querySelectorAll(".dmask")], dlens = dmasks.map(m => m.getTotalLength());
  const wheels = [...document.querySelectorAll(".wheel")];
  $("#title").textContent = D.title;
  $("#other").textContent = D.tryOther;
  $("#finalText").textContent = D.finalText;
  D.steps.forEach(t => { const s = document.createElement("span"); s.textContent = t; $("#steps").append(s); });
  document.querySelectorAll(".bubble").forEach(b => b.insertAdjacentHTML("beforeend",
    `<svg class="tail" viewBox="0 0 72 59"><path d="M8 2 Q22 34 36 55 Q50 34 64 2" fill="${b.id === "bSay" ? "#FFF0B0" : A.W}" stroke="${A.N}" stroke-width="5" stroke-linejoin="round"/><rect x="5" y="-3" width="62" height="6" fill="${b.id === "bSay" ? "#FFF0B0" : A.W}"/></svg>`));

  /* ================= Рушій анімації ================= */
  // Новий стан скасовує попередню сценку: її проміси просто більше не завершуються.
  let run = 0;
  const wait = ms => { const r = run; return new Promise(ok => setTimeout(() => r === run && ok(), ms)); };
  const E = {
    lin: t => t, io: t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
    in: t => t * t * t, out: t => 1 - Math.pow(1 - t, 3)
  };
  function tween(ms, fn, ease = E.io) {
    const r = run, t0 = performance.now();
    return new Promise(ok => {
      (function step(now) {
        if (r !== run) return;
        const t = Math.min(1, Math.max(0, (now - t0) / ms));
        fn(ease(t));
        t < 1 ? requestAnimationFrame(step) : ok();
      })(t0);
    });
  }

  let camera = { x: 960, y: 540, z: 1 };
  const MAP = { x: 960, y: 540, z: 1 };
  const closeUp = i => ({ x: stops[i].x - 19 * stops[i].dir, y: stops[i].y - 82, z: ZOOM });
  const PARTY = { x: 1372, y: 262, z: 1.75 };
  function setCam(c) {
    camera = c;
    cam.setAttribute("transform", `translate(960 540) scale(${c.z}) translate(${-c.x} ${-c.y})`);
  }
  function camTo(c, ms) {
    if (calm.matches) { setCam(c); return Promise.resolve(); }
    const a = camera;
    return tween(ms, t => setCam({ x: a.x + (c.x - a.x) * t, y: a.y + (c.y - a.y) * t, z: a.z * Math.pow(c.z / a.z, t) }));
  }

  /* машинка */
  const car = { d: 0, face: 1, roll: 0, x: 0, y: 0 };
  function placeCar(path, d, max, o = {}) {
    d = Math.max(0, Math.min(max, d));
    const p = at(path, d), a = at(path, Math.max(0, d - 3)), b = at(path, Math.min(max, d + 3));
    const dx = b.x - a.x, dy = b.y - a.y, want = dx >= 0 ? 1 : -1;
    if (o.snap) car.face = want; else car.face += (want - car.face) * 0.2;
    const f = Math.abs(car.face) < 0.25 ? 0.25 * Math.sign(car.face || 1) : car.face;
    let ang = Math.atan2(dy, Math.abs(dx)) * 180 / Math.PI;
    ang = Math.max(-22, Math.min(22, ang)) + (o.tilt || 0);
    car.roll += Math.hypot(p.x - car.x, p.y - car.y) * 3.8 * (o.back ? -1 : 1);
    car.x = p.x; car.y = p.y;
    carEl.setAttribute("transform", `translate(${p.x} ${p.y - (o.hop || 0)}) scale(${f * (o.sx || 1)} ${o.sy || 1}) rotate(${ang})`);
    wheels.forEach(w => w.setAttribute("transform", `rotate(${car.roll % 360})`));
  }
  const onRoad = (d, o) => { car.d = d; placeCar(meas, d, roadLen, o); };
  async function drive(to, ms, ease, o = {}) {
    const from = car.d;
    carEl.classList.add("moving");
    await tween(ms, t => onRoad(from + (to - from) * t, Object.assign({ back: to < from }, o, o.fn ? o.fn(t) : null)), ease);
    carEl.classList.remove("moving");
  }

  /* дрібні ефекти на мапі */
  function addFx(html, ms) {
    const g = document.createElementNS(NS, "g");
    g.innerHTML = html;
    fx.append(g);
    setTimeout(() => g.remove(), ms);
  }
  const star = (x, y, s = 1) => addFx(`<g transform="translate(${x} ${y}) scale(${s})"><path class="spark" d="M0 -13 L4 -4 L13 0 L4 4 L0 13 L-4 4 L-13 0 L-4 -4Z" fill="${A.Y}" stroke="${A.N}" stroke-width="2.5" stroke-linejoin="round"/></g>`, 1300);
  function steam(x, y) {
    let h = "";
    for (let i = 0; i < 9; i++) h += `<g transform="translate(${x + (i % 3 - 1) * 14} ${y})"><circle class="puff" r="${11 + i % 3 * 4}" fill="${A.W}" stroke="${A.N}" stroke-width="3" style="--dx:${(i % 4 - 1.5) * 22}px;animation-delay:${i * 0.24}s"/></g>`;
    addFx(h, 4200);
  }
  function setDetour(i, t) { // t: частка намальованого об’їзду
    detours[i].style.display = t > 0 ? "" : "none";
    dmasks[i].style.strokeDasharray = `${dlens[i]} ${dlens[i] + 200}`;
    dmasks[i].style.strokeDashoffset = dlens[i] * (1 - t);
  }
  const setLit = n => { lamps.forEach((l, i) => l.classList.toggle("lit", i < n)); gbulbs.forEach((l, i) => l.classList.toggle("lit", i < n)); };

  /* бульбашки */
  const show = (sel, v = true) => $(sel).classList.toggle("show", v);
  function fill(sel, text, maxH) {
    const b = $(sel), t = b.querySelector(".txt");
    t.textContent = text;
    let size = 54;
    b.style.fontSize = size + "px";
    while (b.offsetHeight > maxH && size > 34) b.style.fontSize = (size -= 2) + "px";
  }
  const screenX = x => 960 + (x - closeUp(cur).x) * ZOOM; // точка мапи → координата екрана
  function tail(sel, sx) {
    const b = $(sel);
    b.style.setProperty("--tail", Math.max(80, Math.min(b.offsetWidth - 90, sx - b.offsetLeft - (b.shift || 0))) + "px");
  }
  // бульбашка з фразою їде над машинкою, але не наїжджає на відповідь
  function follow(sx) {
    const b = $("#bSay"), n = $("#bNo"), w = b.offsetWidth, dir = stops[cur].dir;
    let x = sx - w / 2;
    if (dir > 0) x = Math.max(b.offsetLeft, Math.min(x, n.offsetLeft - w - 24));
    else x = Math.min(b.offsetLeft, Math.max(x, n.offsetLeft + n.offsetWidth + 24));
    b.shift = Math.max(30, Math.min(1890 - w, x)) - b.offsetLeft;
    b.style.translate = b.shift + "px 0";
    tail("#bSay", sx);
  }
  function mood(m) {
    show("#mood", !!m);
    // водій у кабіні відчуває те саме, що й на портреті
    $("#driver").setAttribute("href", `assets/iskryk/iskryk-${{ angry: "angry", cry: "cry" }[m] || "head-only"}.svg`);
    if (!m) return;
    $("#mood").dataset.m = m;
    document.querySelectorAll("#mood img").forEach(i => i.classList.toggle("on", i.dataset.m === m));
  }
  const steps = n => { show("#steps", n >= 0); document.querySelectorAll("#steps span").forEach((s, i) => s.classList.toggle("on", i < n)); };

  /* ================= Сцени ================= */
  let cur = 0;
  const base = i => stops[i].len - WAIT;

  function clearUi() {
    ["#bAsk", "#bNo", "#bSay", "#title", "#other", "#finalText", "#party", "#cloud", "#boom"].forEach(s => show(s, false));
    mood(null); steps(-1);
    stage.classList.remove("gloomy");
    fx.innerHTML = "";
    carEl.classList.remove("moving");
    $("#driver").style.display = "";
    barriers.forEach(b => b.classList.remove("dropping", "hit"));
    lamps.forEach(l => l.classList.remove("burst"));
    confetti(false);
  }
  function setPerson(i) {
    const l = D.levels[i], s = stops[i];
    who.setAttribute("transform", `translate(${s.x + 270 * s.dir} ${s.y - 52})`);
    who.firstElementChild.innerHTML = `<g transform="scale(${s.dir} 1)">${A.person(l.who)}</g>`;
    who.classList.remove("yes");
  }
  function prepLevel(i) { // тексти і сторона сцени
    cur = i;
    const l = D.levels[i], s = stops[i];
    stage.classList.toggle("flip", s.dir < 0);
    fill("#bAsk", l.ask, 260);
    $("#bAsk .ico").innerHTML = A.icon(l.icon);
    $("#bNo .name").textContent = l.whoName;
    fill("#bNo", l.no, 262);
    setPerson(i);
    tail("#bAsk", screenX(s.x - (WAIT + 8) * s.dir));
    tail("#bNo", screenX(s.x + 270 * s.dir));
  }
  function setMapFor(n, doneCount, downCount) {
    stops.forEach((_, i) => { setDetour(i, i < doneCount ? 1 : 0); barriers[i].classList.toggle("down", i < downCount); });
    setLit(n);
  }

  /* миттєво показати стан (перезавантаження, «Назад», прихована вкладка) */
  function settle(s) {
    clearUi();
    if (s.phase === "start") {
      setMapFor(0, 0, 0); who.classList.remove("show");
      onRoad(0, { snap: 1 }); setCam(MAP); show("#title");
      return;
    }
    if (s.phase === "final") {
      setMapFor(6, 6, 6); who.classList.remove("show");
      onRoad(roadLen, { snap: 1 }); setCam(PARTY); party();
      return;
    }
    const i = s.level, done = s.route === "detour";
    levelBase(i);
    if (s.route === "sulk") { sulkOn(); show("#other"); }
    if (done) {
      setDetour(i, 1); setLit(i + 1);
      onRoad(stops[i].len + AFTER, { snap: 1 });
      show("#bAsk", false);
      say(s.phrase, car.x); answer(s.reply); follow(screenX(car.x)); mood("calm"); steps(3);
    }
  }
  function levelBase(i) { // машинка чекає перед опущеним шлагбаумом
    clearUi(); prepLevel(i); setMapFor(i, i, i + 1);
    onRoad(base(i), { snap: 1 }); setCam(closeUp(i));
    who.classList.add("show"); show("#bAsk"); show("#bNo");
  }
  function say(text, x) { fill("#bSay", text, 300); $("#bSay").shift = 0; $("#bSay").style.translate = "none"; tail("#bSay", screenX(x)); show("#bSay"); }
  function answer(text) { fill("#bNo", text, 262); tail("#bNo", screenX(stops[cur].x + 270 * stops[cur].dir)); show("#bNo"); who.classList.add("yes"); }
  function sulkOn() {
    show("#bAsk", false);
    stage.classList.add("gloomy");
    $("#cloudAt").setAttribute("transform", `translate(${car.x} ${car.y - 138})`);
    show("#cloud"); mood("cry");
  }
  function party() {
    $("#driver").style.display = "none";
    show("#finalText"); show("#party"); confetti(true);
  }

  async function toLevel(i) {
    clearUi(); who.classList.remove("show");
    setMapFor(i, i, i);
    const far = base(i) - car.d;
    camTo(MAP, 1100);
    await wait(500);
    const ms = Math.max(1800, Math.min(3400, far * 3.6));
    const go = drive(base(i), ms, E.io);
    await wait(Math.max(700, ms - 900));
    await Promise.all([go, camTo(closeUp(i), 1300)]);
    onRoad(base(i), { snap: 1 });
    prepLevel(i);
    barriers[i].classList.add("down", "dropping");
    Sound.play("barrier");
    await wait(850);
    show("#bAsk");
    await wait(1300);
    who.classList.add("show");
    await wait(300);
    show("#bNo");
  }

  async function crash(i) {
    levelBase(i);
    const b = base(i), s = stops[i];
    await wait(250);
    await drive(b - 75, 700, E.io);
    Sound.play("horn");
    await wait(480);
    await drive(b + 27, 480, E.in);
    Sound.play("boom");
    barriers[i].classList.remove("dropping"); void barriers[i].getBoundingClientRect(); barriers[i].classList.add("hit");
    $("#boomAt").setAttribute("transform", `translate(${s.x - 4 * s.dir} ${s.y - 70})`);
    show("#boom"); show("#bAsk", false);
    if (calm.matches) onRoad(b - 40);
    else {
      await tween(110, t => onRoad(b + 27, { sx: 1 - .2 * t, sy: 1 + .13 * t }), E.out);
      await drive(b - 82, 720, E.out, { fn: t => ({ hop: Math.sin(t * Math.PI) * 46, tilt: -Math.sin(t * Math.PI) * 17, sx: .8 + .2 * Math.min(1, t * 2), sy: 1.13 - .13 * Math.min(1, t * 2) }) });
      await tween(260, t => onRoad(b - 82, { hop: Math.sin(t * Math.PI) * 12 }), E.lin);
    }
    steam(car.x + 42 * s.dir, car.y - 36);
    mood("angry");
    await wait(4000);
    show("#boom", false); mood(null);
    await drive(b, 900, E.io);
    show("#bAsk");
  }

  async function sulk(i) {
    levelBase(i);
    await wait(200);
    sulkOn();
    Sound.play("drip");
    await wait(4000);
    show("#other");
  }

  async function detour(i, phrase, reply) {
    levelBase(i);
    const s = stops[i], path = dmasks[i], L = dlens[i];
    show("#bAsk", false); mood("calm");
    // крок 1: видих
    steps(1); Sound.play("sigh");
    await wait(1900);
    // крок 2: «Добре», і фраза дитини
    steps(2); show("#bNo", false);
    say(phrase, car.x);
    await wait(900);
    Sound.play("draw");
    let mark = 0;
    await tween(1500, t => {
      setDetour(i, t);
      if (t * L > mark) { const p = at(path, t * L); star(p.x, p.y, 1.3); mark += 45; }
    });
    // крок 3: їдемо в об’їзд
    steps(3);
    fill("#bNo", reply, 262); // ще прихована: потрібна ширина, щоб розминутися
    await wait(250);
    carEl.classList.add("moving");
    mark = 40;
    await tween(2700, t => {
      placeCar(path, L * t, L);
      follow(screenX(car.x));
      if (t * L > mark) { star(car.x - 60 * s.dir, car.y - 10); mark += 55; }
    });
    onRoad(s.len + AFTER);
    carEl.classList.remove("moving");
    answer(reply);
    await wait(700);
    setLit(i + 1);
    lamps[i].classList.add("burst");
    Sound.play("bell");
  }

  async function finale() {
    clearUi(); who.classList.remove("show");
    setMapFor(Math.min(6, cur + 1), 6, 6);
    camTo(MAP, 1200);
    await wait(600);
    const go = drive(roadLen, Math.max(1500, Math.min(4200, (roadLen - car.d) * 2.6)), E.io);
    await go;
    setLit(6);
    for (const l of lamps) { l.classList.add("burst"); await wait(170); }
    Sound.play("bell");
    await wait(1100);
    await camTo(PARTY, 1500);
    Sound.play("party");
    party();
  }

  /* ================= Конфетті (плавне, без миготіння) ================= */
  let conf = 0;
  function confetti(on) {
    const id = ++conf, c = $("#confetti"), g = c.getContext("2d");
    g.clearRect(0, 0, 1920, 1080);
    if (!on) return;
    const cols = [A.Y, A.B, A.G, A.C, A.V], ps = [];
    for (let i = 0; i < 90; i++) ps.push({ x: Math.random() * 1920, y: Math.random() * -1100, v: 130 + Math.random() * 130, a: Math.random() * 6, w: 14 + Math.random() * 14, c: cols[i % 5], s: Math.random() * 6 });
    const draw = (p, y) => {
      g.save(); g.translate(p.x + Math.sin(p.s + y / 130) * 40, y); g.rotate(p.a + y / 260);
      g.fillStyle = p.c; g.strokeStyle = A.N; g.lineWidth = 3;
      g.beginPath(); p.w > 21 ? g.arc(0, 0, p.w / 2, 0, 7) : g.rect(-p.w / 2, -p.w / 3, p.w, p.w / 1.5); g.fill(); g.stroke(); g.restore();
    };
    if (calm.matches) { ps.forEach(p => draw(p, -p.y)); return; }
    let last = performance.now();
    (function f(now) {
      if (id !== conf) return;
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      g.clearRect(0, 0, 1920, 1080);
      ps.forEach(p => { p.y += p.v * dt; if (p.y > 1110) p.y = -40; draw(p, p.y); });
      requestAnimationFrame(f);
    })(last);
  }

  /* ================= Стан ================= */
  let state = null;
  function apply(s) {
    if (!s || (state && s.stamp <= state.stamp)) return;
    const prev = state;
    state = s;
    if (!preview) Sound.set(!!s.sound);
    // змінився лише звук: сценку не перериваємо
    if (prev && s.scene === prev.scene) return;
    run++;
    if (!prev || s.instant || document.hidden || s.phase === "start") return settle(s);
    if (s.phase === "final") return finale();
    if (s.route === "crash") return crash(s.level);
    if (s.route === "sulk") return sulk(s.level);
    if (s.route === "detour") return detour(s.level, s.phrase, s.reply);
    toLevel(s.level);
  }
  function pong() {
    if (!preview) Sync.send("pong", { stamp: state ? state.stamp : 0, blocked: Sound.blocked(), hiddenTab: document.hidden });
  }
  Sync.on(m => {
    if (m.type === "state") { apply(m.state); pong(); }
    if (m.type === "ping") pong();
  });

  /* ================= Вікно ================= */
  function fit() {
    const k = Math.min(innerWidth / 1920, innerHeight / 1080);
    stage.style.transform = `translate(${(innerWidth - 1920 * k) / 2}px, ${(innerHeight - 1080 * k) / 2}px) scale(${k})`;
  }
  addEventListener("resize", fit); fit();

  let mt;
  addEventListener("mousemove", () => { document.body.classList.add("mouse"); clearTimeout(mt); mt = setTimeout(() => document.body.classList.remove("mouse"), 2500); });
  addEventListener("pointerdown", () => { Sound.unlock(); setTimeout(pong, 200); });
  addEventListener("visibilitychange", pong);
  $("#fs").onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();

  const saved = Sync.load();
  settle({ phase: "start" });
  // бульбашки вимірюємо вже зі шрифтом Nunito, але довго на нього не чекаємо
  const fonts = document.fonts ? Promise.all([800, 900].map(w => document.fonts.load(w + " 54px Nunito", "Об’їзд"))).catch(() => {}) : null;
  Promise.race([fonts, new Promise(ok => setTimeout(ok, 1500))]).then(() => {
    if (!state && saved) apply(saved.state);
    pong();
  });
})();
