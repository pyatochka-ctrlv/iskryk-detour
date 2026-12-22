/* Малюнки гри (SVG-рядки): машинка, шлагбаум, вогники, дерева, люди, предмети. */
(function () {
  const N = "#2B2266", Y = "#FFD43F", B = "#42A5FF", G = "#33D6A0", C = "#FF7A5E", V = "#8A6FE0", W = "#FFFDF7";
  const S = `stroke="${N}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;

  /* ---------- люди: ступні в точці (0,0), висота близько 128 ---------- */
  const PEOPLE = {
    teacher: { skin: "#FFD9BD", body: V, hair: "#8B4A2F" },
    friend:  { skin: "#F7C9A3", body: Y, hair: "#5B3A2E" },
    mom:     { skin: "#FFD9BD", body: C, hair: "#6B3F2A" },
    dad:     { skin: "#F7C9A3", body: G, hair: "#4A3328" },
    host:    { skin: "#FFD9BD", body: B, hair: "#D9D3EA" },
    girl:    { skin: "#E9B48C", body: "#FFA6C4", hair: "#3D2A3A" }
  };
  function arm(x1, y1, qx, qy, x2, y2, col, skin) {
    const d = `M${x1} ${y1} Q${qx} ${qy} ${x2} ${y2}`;
    return `<path d="${d}" fill="none" stroke="${N}" stroke-width="18" stroke-linecap="round"/>
      <path d="${d}" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round"/>
      <circle cx="${x2}" cy="${y2}" r="8" fill="${skin}" ${S}/>`;
  }
  function person(id) {
    const p = PEOPLE[id], h = p.hair;
    const back = {
      teacher: `<circle cx="0" cy="-126" r="14" fill="${h}" ${S}/>`,
      girl: `<circle cx="-34" cy="-88" r="13" fill="${h}" ${S}/><circle cx="34" cy="-88" r="13" fill="${h}" ${S}/>`,
      mom: `<path d="M-32 -92 Q-40 -58 -26 -52 L26 -52 Q40 -58 32 -92Z" fill="${h}" ${S}/>`,
      host: `<circle cx="-24" cy="-104" r="15" fill="${h}" ${S}/><circle cx="24" cy="-104" r="15" fill="${h}" ${S}/><circle cx="-31" cy="-84" r="12" fill="${h}" ${S}/><circle cx="31" cy="-84" r="12" fill="${h}" ${S}/>`
    }[id] || "";
    const bangs = `<path d="M-30 -91 Q-32 -124 0 -124 Q32 -124 30 -91 Q14 -98 6 -108 Q-8 -94 -30 -91Z" fill="${h}" ${S}/>`;
    const front = {
      teacher: bangs + `<g fill="none" stroke="${N}" stroke-width="3"><circle cx="-11" cy="-87" r="9"/><circle cx="11" cy="-87" r="9"/></g>`,
      girl: bangs + `<circle cx="-30" cy="-101" r="5" fill="${Y}" ${S}/><circle cx="30" cy="-101" r="5" fill="${Y}" ${S}/>`,
      friend: `<path d="M-30 -96 Q-30 -126 0 -126 Q30 -126 30 -96Z" fill="${B}" ${S}/><path d="M-32 -96 H-2 Q-8 -88 -40 -90 Q-42 -96 -32 -96Z" fill="${N}" ${S}/>`,
      mom: `<path d="M-31 -96 Q-30 -128 0 -128 Q30 -128 31 -96Z" fill="${Y}" ${S}/><rect x="-35" y="-104" width="70" height="13" rx="6.5" fill="${W}" ${S}/><circle cx="0" cy="-131" r="8" fill="${W}" ${S}/><rect x="-26" y="-64" width="52" height="13" rx="6.5" fill="${Y}" ${S}/><path d="M10 -54 V-34 H22 V-54" fill="${Y}" ${S}/>`,
      dad: `<path d="M-30 -84 Q-28 -54 0 -54 Q28 -54 30 -84 Q18 -74 0 -75 Q-18 -74 -30 -84Z" fill="${h}" ${S}/><path d="M-30 -94 Q-34 -124 0 -123 Q34 -124 30 -94 Q22 -106 0 -106 Q-22 -106 -30 -94Z" fill="${h}" ${S}/>`,
      host: `<path d="M-28 -98 Q-20 -124 0 -122 Q20 -124 28 -98 Q12 -108 0 -108 Q-12 -108 -28 -98Z" fill="${h}" ${S}/><path d="M-16 -46 H16 V-14 Q0 -6 -16 -14Z" fill="${W}" ${S}/>`
    }[id];
    const my = id === "dad" ? -66 : -73;
    return `<g class="person">
      <ellipse cx="0" cy="0" rx="36" ry="7" fill="${N}" opacity=".18"/>${back}
      <path d="M-15 -8 V0 M15 -8 V0" stroke="${N}" stroke-width="12" stroke-linecap="round"/>
      <path d="M-28 -8 V-34 Q-28 -60 0 -60 Q28 -60 28 -34 V-8 Q0 0 -28 -8Z" fill="${p.body}" ${S}/>
      <circle cx="0" cy="-88" r="30" fill="${p.skin}" ${S}/>
      <circle cx="-20" cy="-78" r="5" fill="${C}" opacity=".45"/><circle cx="20" cy="-78" r="5" fill="${C}" opacity=".45"/>
      ${front}
      <g class="m-no"><circle cx="-11" cy="-87" r="4" fill="${N}"/><circle cx="11" cy="-87" r="4" fill="${N}"/>
        <path d="M-7 ${my} Q0 ${my + 1} 7 ${my}" fill="none" stroke="${id === "dad" ? W : N}" stroke-width="4" stroke-linecap="round"/>
        ${arm(-24, -40, -42, -38, -44, -58, p.body, p.skin)}${arm(24, -40, 38, -30, 34, -16, p.body, p.skin)}</g>
      <g class="m-yes"><path d="M-16 -86 Q-11 -93 -6 -86 M6 -86 Q11 -93 16 -86" fill="none" stroke="${N}" stroke-width="4" stroke-linecap="round"/>
        <path d="M-10 ${my - 2} Q0 ${my + 12} 10 ${my - 2}Z" fill="#8B2E3C" ${S}/>
        <g class="wave">${arm(-24, -42, -44, -46, -48, -76, p.body, p.skin)}</g>${arm(24, -42, 44, -46, 48, -72, p.body, p.skin)}</g>
    </g>`;
  }

  /* ---------- предмети в бульбашці, 100×100 ---------- */
  const catHead = `<path d="M22 44 L20 14 L42 28 H58 L80 14 L78 44 Q86 84 50 86 Q14 84 22 44Z" fill="#FFB45E" ${S}/>
    <path d="M43 29 L46 40 M57 29 L54 40" ${S} fill="none"/><circle cx="37" cy="52" r="5" fill="${N}"/><circle cx="63" cy="52" r="5" fill="${N}"/>
    <path d="M46 62 H54 L50 67Z" fill="${C}" stroke="${N}" stroke-width="3" stroke-linejoin="round"/><path d="M50 67 Q44 76 38 70 M50 67 Q56 76 62 70 M10 56 L26 60 M10 70 L26 67 M90 56 L74 60 M90 70 L74 67" fill="none" stroke="${N}" stroke-width="3" stroke-linecap="round"/>`;
  const ICONS = {
    cat: catHead,
    catHands: `<g transform="translate(9 -4) scale(.82)">${catHead}</g><path d="M6 60 Q12 94 50 94 Q88 94 94 60" fill="none" stroke="${N}" stroke-width="18" stroke-linecap="round"/><path d="M6 60 Q12 94 50 94 Q88 94 94 60" fill="none" stroke="#FFA42E" stroke-width="10" stroke-linecap="round"/>`,
    scooter: `<path d="M64 12 H84 M72 14 L78 72 M22 74 H66 Q74 74 78 66" fill="none" stroke="${N}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><path d="M72 14 L78 72 M22 74 H66 Q74 74 78 66" fill="none" stroke="${B}" stroke-width="7" stroke-linecap="round"/><circle cx="20" cy="82" r="11" fill="${Y}" ${S}/><circle cx="80" cy="82" r="11" fill="${Y}" ${S}/>`,
    icecream: `<path d="M28 48 L50 94 L72 48Z" fill="#FFB45E" ${S}/><path d="M38 68 L62 50 M44 82 L68 56" stroke="${N}" stroke-width="3"/><circle cx="50" cy="26" r="19" fill="${W}" ${S}/><circle cx="35" cy="42" r="16" fill="#FFA6C4" ${S}/><circle cx="65" cy="42" r="16" fill="${G}" ${S}/><circle cx="50" cy="8" r="6" fill="${C}" ${S}/>`,
    tablet: `<rect x="6" y="18" width="88" height="64" rx="11" fill="${N}"/><rect x="15" y="26" width="70" height="48" rx="5" fill="${B}"/><path d="M42 36 L62 50 L42 64Z" fill="${Y}" ${S}/>`,
    dice: `<rect x="14" y="14" width="72" height="72" rx="17" fill="${V}" ${S} transform="rotate(8 50 50)"/><g fill="${W}"><circle cx="34" cy="31" r="7"/><circle cx="69" cy="36" r="7"/><circle cx="50" cy="50" r="7"/><circle cx="31" cy="64" r="7"/><circle cx="66" cy="69" r="7"/></g>`
  };
  const icon = id => `<svg viewBox="-2 -2 104 104">${ICONS[id] || ICONS.dice}</svg>`;

  /* ---------- машинка: центр дороги в (0,0), ніс праворуч ---------- */
  const wheel = x => `<g transform="translate(${x} 12)"><circle r="15" fill="${N}"/><g class="wheel"><circle r="8" fill="${W}"/><path d="M-7 0 H7 M0 -7 V7" stroke="${N}" stroke-width="3"/></g></g>`;
  const car = `<ellipse cx="0" cy="26" rx="66" ry="8" fill="${N}" opacity=".2"/>
    <g class="car-body">
      <path d="M-46 -26 Q-46 -46 -34 -50" fill="none" ${S}/>
      <image id="driver" href="assets/iskryk/iskryk-head-only.svg" x="-60" y="-111" width="106" height="106"/>
      <path d="M26 -28 L36 -58" stroke="${N}" stroke-width="11" stroke-linecap="round"/><path d="M27 -31 L35 -56" stroke="#CDEBFF" stroke-width="4" stroke-linecap="round"/>
      <path d="M-60 -16 Q-62 -34 -46 -35 Q-6 -24 26 -32 Q58 -32 62 -8 Q63 8 52 9 H-52 Q-61 8 -60 -16Z" fill="${B}" ${S}/>
      <path d="M-58 -8 H60" stroke="${W}" stroke-width="5"/>
      <circle cx="54" cy="-16" r="6.5" fill="${Y}" stroke="${N}" stroke-width="3.5"/>
      <rect x="50" y="-3" width="17" height="10" rx="5" fill="${W}" stroke="${N}" stroke-width="3.5"/>
      <rect x="-68" y="-3" width="15" height="10" rx="5" fill="${W}" stroke="${N}" stroke-width="3.5"/>
      <path d="M-14 -17 l3.5 7 7.5 1 -5.5 5.3 1.4 7.6 -6.9 -3.6 -6.9 3.6 1.4 -7.6 -5.5 -5.3 7.5 -1z" fill="${Y}" stroke="${N}" stroke-width="3" stroke-linejoin="round"/>
    </g>${wheel(-34)}${wheel(36)}`;

  /* ---------- шлагбаум: ближній стовпчик унизу, стріла через дорогу ---------- */
  function barrier(i, dir) {
    let stripes = "";
    for (let k = 0; k < 6; k++) stripes += `<rect x="${k * 20}" y="-9" width="20" height="18" fill="${k % 2 ? W : C}"/>`;
    return `<g transform="scale(${dir} 1)">
      <rect x="23" y="-88" width="14" height="44" rx="5" fill="${V}" ${S}/>
      <g transform="translate(-30 4)"><g class="arm">
        <clipPath id="ac${i}"><rect x="-6" y="-9" width="124" height="18" rx="9"/></clipPath>
        <g clip-path="url(#ac${i})"><rect x="-6" y="-9" width="10" height="18" fill="${C}"/>${stripes}</g>
        <rect x="-6" y="-9" width="124" height="18" rx="9" fill="none" ${S}/></g></g>
      <rect x="-40" y="-2" width="20" height="54" rx="7" fill="${V}" ${S}/><circle cx="-30" cy="6" r="6" fill="${Y}" ${S}/>
      <ellipse cx="-30" cy="53" rx="19" ry="6" fill="${N}"/>
      <g transform="translate(0 -44) scale(${dir} 1)"><g class="sign"><rect x="-35" y="-25" width="70" height="50" rx="14" fill="${W}" ${S}/>
        <text y="13" text-anchor="middle" font-size="37" font-weight="900" fill="${N}">НІ</text></g></g>
    </g>`;
  }

  const lamp = `<ellipse cx="0" cy="0" rx="16" ry="5" fill="${N}" opacity=".25"/>
    <circle class="halo" cx="0" cy="-84" r="44" fill="${Y}"/>
    <path d="M0 0 V-62" stroke="${N}" stroke-width="10" stroke-linecap="round"/>
    <path d="M-13 -66 H13 L9 -56 H-9Z" fill="${V}" ${S}/>
    <circle class="bulb" cx="0" cy="-84" r="19" ${S}/><path d="M-9 -90 Q-7 -96 -1 -97" stroke="${W}" stroke-width="4" stroke-linecap="round" fill="none"/>
    <path d="M-10 -103 H10 L0 -113Z" fill="${V}" ${S}/>
    <g class="rays">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path transform="translate(0 -84) rotate(${a})" d="M30 0 H46" stroke="${N}" stroke-width="6" stroke-linecap="round"/>`).join("")}</g>`;

  const TREES = [
    `<path d="M0 0 V-26" stroke="${N}" stroke-width="13" stroke-linecap="round"/><path d="M0 -2 V-26" stroke="#B9794F" stroke-width="6"/><circle cx="0" cy="-48" r="29" fill="${G}" ${S}/><path d="M-15 -55 Q-12 -66 -2 -67" stroke="#A6F2D6" stroke-width="5" stroke-linecap="round" fill="none"/>`,
    `<path d="M0 0 V-24" stroke="${N}" stroke-width="13" stroke-linecap="round"/><path d="M0 -2 V-24" stroke="#B9794F" stroke-width="6"/><circle cx="-14" cy="-36" r="18" fill="#5BE0B4" ${S}/><circle cx="15" cy="-37" r="19" fill="#5BE0B4" ${S}/><circle cx="0" cy="-56" r="22" fill="#5BE0B4" ${S}/><path d="M-17 -39 Q0 -28 18 -40 Q8 -52 -4 -48Z" fill="#5BE0B4"/>`,
    `<path d="M-30 0 Q-36 -22 -16 -23 Q-10 -38 6 -31 Q26 -34 26 -16 Q36 -6 28 0Z" fill="#7BE3BE" ${S}/>`,
    `<g stroke="${N}" stroke-width="2.5"><g fill="${W}"><circle cx="-6" cy="0" r="5"/><circle cx="6" cy="0" r="5"/><circle cx="0" cy="-6" r="5"/><circle cx="0" cy="6" r="5"/></g><circle r="4.5" fill="${Y}"/></g>`
  ];
  const house = `<rect x="-42" y="-54" width="84" height="54" rx="6" fill="${W}" ${S}/><path d="M-54 -50 L0 -96 L54 -50Z" fill="${C}" ${S}/><rect x="-28" y="-34" width="22" height="34" rx="6" fill="${V}" ${S}/><rect x="8" y="-38" width="22" height="20" rx="4" fill="${Y}" ${S}/>`;
  const pond = `<ellipse rx="82" ry="34" fill="${B}" ${S}/><path d="M-46 -6 q10 -8 20 0 t20 0 M6 12 q10 -8 20 0 t20 0" fill="none" stroke="#CDEBFF" stroke-width="4" stroke-linecap="round"/>`;
  const cat = `<g><path d="M20 -8 Q44 -10 36 -34" fill="none" stroke="${N}" stroke-width="13" stroke-linecap="round"/><path d="M20 -8 Q44 -10 36 -34" fill="none" stroke="#FFB45E" stroke-width="6" stroke-linecap="round"/><path d="M-20 0 Q-22 -34 0 -34 Q22 -34 20 0Z" fill="#FFB45E" ${S}/><g transform="translate(-29 -72) scale(.58)">${catHead}</g></g>`;
  const cloud = `<path d="M-52 16 Q-76 14 -70 -8 Q-64 -24 -46 -20 Q-38 -46 -10 -42 Q14 -56 34 -34 Q62 -38 66 -12 Q74 14 50 16Z" fill="#B9C3E6" ${S}/>
    ${[-42, -20, 2, 24, 44].map((x, i) => `<path class="drop" style="animation-delay:${-i * 0.37}s" d="M${x} 24 q-6 10 0 14 q6 -4 0 -14z" fill="${B}" stroke="${N}" stroke-width="2.5"/>`).join("")}`;

  window.Art = { person, icon, car, barrier, lamp, TREES, house, pond, cat, cloud, N, Y, B, G, C, V, W };
})();
