"use strict";

// Die übrigen elf Sternzeichen, gleiche Bauweise wie die Jungfrau in figuren.js.
// .gelenk dreht sich um --o aus der Stellung --von in die Ruhelage und pendelt dann um --amp.
// .auftritt schiebt sich aus --x/--y an seinen Platz und treibt dann um --ax/--ay. --t ist der Beginn.
(() => {
  const p = "var(--sumi)";
  const grad = Math.PI / 180;
  const rund = n => +n.toFixed(1);

  function zufall(saat) {
    return () => (saat = saat * 16807 % 2147483647) / 2147483647;
  }

  function himmel(id, unten = "--nagisa", mitte = "--umi") {
    const r = zufall(311);
    const maserung = Array.from({ length: 15 }, (_, i) => {
      const y = 12 + i * 15.5;
      return `<path d="M0 ${y}C90 ${rund(y - 5 + r() * 10)} 150 ${rund(y - 6 + r() * 12)} 220 ${rund(y + r() * 6)}S340 ${rund(y - 6 + r() * 12)} 400 ${y}"/>`;
    }).join("");
    return `<defs>
        <linearGradient id="${id}-h" x1="0" y1="0" x2="0" y2="1"><stop offset=".38" stop-color="var(--umi-tief)"/><stop offset=".62" stop-color="var(${mitte})"/><stop offset=".8" stop-color="var(${unten})"/></linearGradient>
        <pattern id="${id}-w" width="24" height="12" patternUnits="userSpaceOnUse"><path d="M0 12a12 12 0 0 1 24 0M4 12a8 8 0 0 1 16 0M8 12a4 4 0 0 1 8 0" fill="none" stroke="var(--kiri)" stroke-width="1.1" opacity=".62"/></pattern>
        <pattern id="${id}-r" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(8)"><path d="M6.5 2L11 6.5L6.5 11L2 6.5Z" fill="none" stroke="var(--karashi)" stroke-width="1.3"/></pattern>
      </defs>
      <rect width="400" height="400" fill="url(#${id}-h)"/>
      <g fill="none" stroke="var(--washi)" stroke-width=".8" opacity=".13">${maserung}</g>`;
  }

  const platte = (n, farbe, d, mehr = "") => `<path class="farbe" style="--n:${n}" fill="${farbe.startsWith("--") ? `var(${farbe})` : farbe}" d="${d}" ${mehr}/>`;
  const strich = (d, fein = false) => `<path class="strich${fein ? " fein" : ""}" pathLength="1" d="${d}"/>`;
  // Fläche mit Tuschekontur
  const form = (n, farbe, d, fein = false) => platte(n, farbe, d) + strich(d, fein);
  const scheibe = (x, y, r, farbe) => `<g class="farbe" style="--n:0"><circle cx="${x}" cy="${y}" r="${r}" fill="var(${farbe})"/></g>`;
  const nebel = (links, rechts) => `<g class="farbe nebel" style="--n:1" fill="var(--nagisa)"><path d="M-20 ${links}H92a8 8 0 0 1 0 16H40a7 7 0 0 0 0 14H-20Z"/><path d="M420 ${rechts}H318a8 8 0 0 0 0 16H352a7 7 0 0 1 0 14H420Z"/></g>`;
  const gelenk = (o, von, inhalt, { t = 2.7, amp = 3, d = 5 } = {}) =>
    `<g class="gelenk" style="--o:${o[0]}px ${o[1]}px;--von:${von}deg;--amp:${amp}deg;--t:${t}s;--d:${d}s">${inhalt}</g>`;
  const auftritt = (x, y, inhalt, { t = 2.4, ax = 0, ay = 3, d = 5 } = {}) =>
    `<g class="auftritt" style="--x:${x}px;--y:${y}px;--ax:${ax}px;--ay:${ay}px;--t:${t}s;--d:${d}s">${inhalt}</g>`;

  // Sternbild aus Rektaszension (Stunden) und Deklination (Grad); Osten liegt links wie am Himmel.
  // Der Hauptstern sitzt auf anker, drehung in Grad im Uhrzeigersinn: So steht das Bild, wenn es auf- oder untergeht.
  function sternbild(anker, haupt, daten, linien, massstab, drehung = 0) {
    const [ra0, de0] = daten[haupt];
    const [c, s] = [Math.cos(drehung * grad), Math.sin(drehung * grad)];
    const ort = {};
    for (const [name, [ra, de]] of Object.entries(daten)) {
      const x = -(ra - ra0) * 15 * Math.cos((de + de0) / 2 * grad) * massstab;
      const y = -(de - de0) * massstab;
      ort[name] = [rund(anker[0] + x * c - y * s), rund(anker[1] + x * s + y * c)];
    }
    const strecken = linien.flatMap(zug => zug.split(" ").slice(1).map((name, i) => [zug.split(" ")[i], name]));
    const takt = Math.min(1, 9 / strecken.length);
    const svg = `<g class="sternbild">${strecken.map(([a, b], i) => `<path class="sternlinie" pathLength="1" style="--i:${rund(i * takt)}" d="M${ort[a]}L${ort[b]}"/>`).join("")}${
      Object.entries(ort).filter(([name]) => name !== haupt).map(([, [x, y]], i) => `<circle class="sternpunkt" style="--i:${rund(i * takt)}" cx="${x}" cy="${y}" r="3"/>`).join("")}</g>`;
    return { svg, ort };
  }

  const leuchtstern = ([x, y], g = 1) => `<g class="spica" transform="translate(${x} ${y}) scale(${g})">
      <circle r="26" fill="var(--washi)" opacity=".16"/><circle r="15" fill="var(--washi)" opacity=".26"/>
      <path d="M0-24Q1.8-1.8 24 0Q1.8 1.8 0 24Q-1.8 1.8-24 0Q-1.8-1.8 0-24Z" fill="var(--washi)"/><circle r="5" fill="#fff"/></g>`;

  // Umriss aus Bögen: Wolle, Mähne, Gischt
  function locken(cx, cy, rx, ry, n, wulst = 1.12, ab = 0) {
    const punkte = Array.from({ length: n }, (_, i) => {
      const a = (ab + i * 360 / n) * grad;
      return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
    });
    return punkte.map(([x, y], i) => {
      const [u, v] = punkte[(i + 1) % n];
      const r = Math.hypot(u - x, v - y) / 2 * wulst;
      return `${i ? "" : `M${rund(x)} ${rund(y)}`}A${rund(r)} ${rund(r)} 0 0 1 ${rund(u)} ${rund(v)}`;
    }).join("") + "Z";
  }

  // Horn als Spirale, die nach innen dünner wird, mit Rillen
  function horn(cx, cy, von, umlauf, radius, dicke, ende = .22) {
    const aussen = [], innen = [], rillen = [];
    const schritte = 40;
    for (let i = 0; i <= schritte; i++) {
      const t = i / schritte;
      const a = (von + umlauf * t) * grad;
      const r = radius * (1 - (1 - ende) * t);
      const w = dicke * (1 - .88 * t);
      const pkt = q => `${rund(cx + q * Math.cos(a))} ${rund(cy + q * Math.sin(a))}`;
      aussen.push(pkt(r + w / 2));
      innen.unshift(pkt(r - w / 2));
      if (i % 3 === 2 && i < 36) rillen.push(`M${pkt(r + w / 2)}L${pkt(r - w / 2)}`);
    }
    return { form: `M${aussen.join("L")}L${innen.join("L")}Z`, rillen: rillen.join("") };
  }

  // Lidschlag wie bei der Jungfrau: erst geschlossen, dann offen
  const auge = (zu, auf) => `<path class="lid zu" d="${zu}"/><g class="lid auf">${auf}</g>`;

  /* ---------- Widder ---------- */
  function widder() {
    const bild = sternbild([268, 82], "a", { a: [2.12, 23.46], b: [1.91, 20.81], c: [1.892, 19.29], d: [2.833, 27.26] }, ["d a b c"], 11);
    const h = horn(236, 186, -52, -470, 37, 25);
    const wolle = locken(160, 226, 80, 52, 15, 1.1, 8);
    const kringel = [[104, 214], [128, 196], [160, 190], [192, 200], [118, 240], [148, 224], [180, 230], [206, 226], [140, 256], [172, 260], [200, 254]]
      .map(([x, y]) => `M${x - 9} ${y + 3}a9 9 0 1 1 13 6a5.5 5.5 0 1 1-3-9`).join("");
    const bein = (x, hinten) => form(hinten ? 2 : 4, "--kohaku-tief", `M${x} 262C${x - 2} 284 ${x + 6} 298 ${x + 3} 326H${x + 18}C${x + 19} 300 ${x + 24} 284 ${x + 26} 262Z`)
      + platte(6, "--sumi", `M${x + 3} 318H${x + 18}L${x + 19} 330H${x + 1}Z`);
    return `${himmel("wi", "--karashi")}
      ${scheibe(262, 212, 98, "--kohaku")}${nebel(196, 262)}
      <g class="farbe" style="--n:1"><path d="M-10 306C50 268 96 284 140 300S260 288 300 276S380 290 410 300V410H-10Z" fill="var(--matsu)"/>
        <path d="M-10 336C60 318 150 330 220 326S340 312 410 330V410H-10Z" fill="var(--karashi-tief)"/><path d="M-10 362C90 346 190 360 260 352S370 350 410 356V410H-10Z" fill="var(--kohaku-tief)"/></g>
      ${bild.svg}
      <g class="atmen">
        ${bein(112, true)}${bein(190, true)}${bein(92)}
        ${gelenk([222, 262], -26, bein(212), { t: 3, amp: -7, d: 3.4 })}
        ${platte(3, "--washi", wolle)}
        <path class="farbe" style="--n:6" d="${kringel}" fill="none" stroke="var(--umi)" stroke-width="2" stroke-linecap="round"/>
        ${strich(wolle)}
        ${platte(4, "--washi", locken(76, 212, 13, 11, 7))}${strich(locken(76, 212, 13, 11, 7), true)}
        ${gelenk([214, 214], 26, `
          ${form(4, "--kohaku-tief", "M236 164C250 156 268 160 276 172C286 186 298 196 306 208C311 217 306 228 295 230C286 232 278 230 270 232C256 236 240 230 232 216Z")}
          ${platte(5, "--washi", locken(248, 164, 18, 10, 8, 1.1, 10))}${strich(locken(248, 164, 18, 10, 8, 1.1, 10), true)}
          <path class="strich fein" pathLength="1" d="M306 222C298 222 290 220 286 215M300 207q4 1 4 5"/>
          ${auge("M264 187Q270 191 276 188", `<path d="M263 187Q270 179 277 188Q270 192 263 187Z" fill="#fff"/><circle cx="271" cy="186.500" r="3" fill="${p}"/>`)}
          ${platte(6, "--karashi", h.form)}
          <path class="farbe" style="--n:7" d="${h.rillen}" stroke="var(--karashi-tief)" stroke-width="2.4" fill="none"/>
          ${strich(h.form)}`, { t: 2.8, amp: 5, d: 5.6 })}
      </g>
      ${leuchtstern(bild.ort.a)}`;
  }

  /* ---------- Stier ---------- */
  function stier() {
    const bild = sternbild([152, 196], "a", { a: [4.598, 16.51], th: [4.478, 15.87], g: [4.33, 15.63], d: [4.382, 17.54], e: [4.477, 19.18], b: [5.438, 28.61], z: [5.627, 21.14], n: [3.791, 24.11] },
      ["z a th g d e b"], 8);
    const [bx, by] = bild.ort.b;
    const [zx, zy] = bild.ort.z;
    const [px, py] = bild.ort.n;
    const sieben = [[0, 0], [9, -5], [15, 2], [6, 8], [-7, 5], [17, -9], [-3, -9]].map(([x, y], i) => `<circle class="sternpunkt" style="--i:${i}" cx="${px + x}" cy="${py + y}" r="${i ? 2 : 3}"/>`).join("");
    const rumpf = "M196 150C214 120 246 100 280 108C318 118 360 134 420 132V420H214C214 380 218 352 208 326C196 304 178 292 172 262Z";
    return `${himmel("st")}
      <defs><linearGradient id="st-horn" gradientUnits="userSpaceOnUse" x1="${zx}" y1="0" x2="150" y2="0"><stop offset=".18" stop-color="var(--sumi)"/><stop offset=".62" stop-color="var(--washi)"/></linearGradient></defs>
      ${scheibe(150, 176, 104, "--karashi")}${nebel(246, 206)}
      <g class="farbe" style="--n:1"><path d="M-10 296C50 262 100 280 150 292S280 290 410 280V410H-10Z" fill="var(--matsu)"/><path d="M-10 336C60 320 140 334 220 330S340 322 410 332V410H-10Z" fill="var(--karashi-tief)"/></g>
      <g class="atmen">
        ${platte(3, "--kohaku-tief", rumpf)}
        ${platte(5, "--kohaku", "M206 156C226 128 252 116 280 122C318 132 360 146 420 144V212C370 214 330 206 304 222C276 240 262 276 236 290C212 280 190 250 192 216Z")}
        <path class="farbe" style="--n:6" fill="none" stroke="var(--sumi)" stroke-width="1.4" opacity=".55" d="M214 176C224 206 222 240 208 270M230 160C244 196 242 240 226 284M250 146C268 186 268 226 252 268M276 142C292 172 296 196 288 224M306 150C318 170 322 186 318 206M338 156C348 170 352 184 350 202"/>
        ${strich("M196 150C214 120 246 100 280 108C318 118 360 134 420 132M172 262C178 292 196 304 208 326C218 352 214 380 214 420M304 222C300 260 306 300 296 340C290 372 292 396 294 420")}
        ${gelenk([222, 214], -17, `
          ${form(4, "url(#st-horn)", `M182 140C146 154 88 142 ${bx + 1} ${by + 1}C86 118 130 124 168 112Z`)}
          ${form(6, "url(#st-horn)", `M172 182C130 194 74 186 ${zx + 1} ${zy + 1}C72 162 122 164 160 152Z`)}
          ${form(4, "--kohaku-tief", "M206 158C222 146 240 148 250 162C238 176 220 180 206 178Z")}
          ${platte(5, "--washi", "M212 164C222 156 234 156 242 163C234 170 222 172 212 172Z")}
          ${form(5, "--kohaku", "M156 150C176 138 202 146 212 168C222 196 214 226 196 246C182 262 166 276 146 288C128 298 104 294 100 274C98 260 106 248 116 236C124 222 128 206 132 190C136 172 142 158 156 150Z")}
          ${platte(6, "--nagisa", "M118 236C128 250 146 262 164 272C152 286 134 296 120 294C104 291 98 280 100 268C102 256 110 246 118 236Z")}
          ${platte(7, "--sumi", locken(174, 152, 22, 12, 9, 1.1, 20))}
          <path class="farbe" style="--n:7" fill="${p}" d="M112 258C118 256 122 260 120 266C114 270 108 266 112 258Z"/>
          <path class="strich fein" pathLength="1" d="M106 280C118 288 134 284 146 276M118 236C128 250 146 262 164 272M170 176C184 190 190 208 188 226"/>
          <path class="farbe" style="--n:8" d="M108 268C96 270 92 286 104 290C114 292 120 282 117 272" fill="none" stroke="var(--karashi)" stroke-width="4" stroke-linecap="round"/>
        `, { t: 2.8, amp: 3, d: 6 })}
        <g fill="none" stroke="var(--washi)" stroke-width="3" stroke-linecap="round"><path class="hauch" style="--i:0" d="M92 268c-12 0-16 8-28 6"/><path class="hauch" style="--i:1" d="M92 280c-10 4-18 12-30 8"/></g>
      </g>
      ${bild.svg}${sieben}
      ${leuchtstern(bild.ort.a, .9)}`;
  }

  /* ---------- Zwillinge ---------- */
  function zwillinge() {
    const bild = sternbild([169, 74], "po", { po: [7.755, 28.03], ka: [7.577, 31.89], ta: [7.185, 30.25], ep: [6.732, 25.13], mu: [6.383, 22.51], et: [6.248, 22.51], up: [7.598, 26.9], de: [7.335, 21.98], ze: [7.068, 20.57], ga: [6.628, 16.4] },
      ["ka ta ep mu et", "po up de ze ga", "ta up"], 12.4, 59);
    const kind = (n, stoff, muster, guertel) => `
      ${form(3, stoff, "M190 164C168 160 150 168 142 190C132 226 124 286 116 352C140 362 176 362 200 356V176Z")}
      ${platte(4, muster, "M190 164C168 160 150 168 142 190C132 226 124 286 116 352C140 362 176 362 200 356V176Z")}
      ${platte(5, "--nagisa", "M172 160L196 196L200 214L190 214C180 196 168 180 162 164Z")}
      ${form(5, guertel, "M137 214C156 222 180 224 200 220V246C176 250 150 248 132 240Z", true)}
      ${strich("M190 164C168 160 150 168 142 190C132 226 124 286 116 352C140 362 176 362 200 356V212")}
      ${strich("M158 250C152 286 148 322 146 356M182 250C182 290 180 326 176 358", true)}
      ${platte(6, "--sumi", "M126 352C144 360 168 362 186 359L184 370C166 374 142 372 124 364Z")}
      ${gelenk([150, 184], 38, `
        ${form(5, stoff, "M146 176C132 188 112 208 96 214C98 232 104 248 112 258C134 250 154 232 164 208C166 192 158 178 146 176Z")}
        ${platte(6, muster, "M146 176C132 188 112 208 96 214C98 232 104 248 112 258C134 250 154 232 164 208C166 192 158 178 146 176Z")}
        ${platte(6, "--nagisa", "M96 214L105 210C107 226 112 242 120 253L112 258C104 248 98 232 96 214Z")}
        ${form(7, "--washi", "M97 218C88 216 80 221 80 228C80 235 88 238 100 235Z", true)}
        <path class="strich fein" pathLength="1" d="M83 226V178"/>
        ${gelenk([83, 178], -12, `${form(8, "--karashi", "M71 184C64 194 64 214 71 224H95C102 214 102 194 95 184Z", true)}<path class="farbe" style="--n:8" fill="none" stroke="var(--kohaku)" stroke-width="1.6" d="M67 194H99M65 204H101M67 214H99"/>${platte(8, "--sumi", "M73 180H93V185H73ZM73 223H93V228H73Z")}`, { t: 3.2, amp: 7, d: 3.6 })}
      `, { t: 2.7, amp: 2.500, d: 5 + n })}
      ${platte(3, "--washi", "M160 142L162 168C170 176 182 176 188 168L186 142Z")}
      ${gelenk([172, 160], -7, `
        ${form(3, "--washi", "M148 116C148 98 162 92 176 94C190 96 196 108 195 122C195 138 186 150 173 150C158 150 148 134 148 116Z", true)}
        <circle class="farbe" style="--n:7" cx="183" cy="131" r="5.500" fill="var(--kohaku)" opacity=".28"/><circle class="farbe" style="--n:7" cx="157" cy="131" r="5" fill="var(--kohaku)" opacity=".28"/>
        ${platte(4, "--sumi", "M196 120C196 112 190 106 180 108C166 111 154 108 150 116C148 126 150 134 146 138C138 128 136 108 146 96C156 84 184 82 194 96C200 104 200 114 196 120Z")}
        ${platte(5, "--sumi", "M162 88C156 78 162 68 172 68C182 68 188 78 182 88Z")}${platte(6, guertel, "M160 84H184V90H160Z")}
        <path class="strich fein" pathLength="1" d="M168 140C172 143 177 143 180 140"/>
        ${auge("M160 123q4 3 8 0M178 123q4 3 8 0", `<path d="M159 123q5-5 10 0M177 123q5-5 10 0"/><circle cx="164" cy="123" r="2.600" fill="${p}"/><circle cx="182" cy="123" r="2.600" fill="${p}"/>`)}
      `, { t: 3, amp: 3, d: 4.600 + n })}`;
    return `${himmel("zw", "--kiri-tief")}
      ${scheibe(200, 176, 112, "--karashi")}${nebel(280, 268)}
      <g class="farbe" style="--n:1"><path d="M-10 318C60 286 130 300 200 304S330 288 410 312V410H-10Z" fill="var(--matsu)"/><path d="M-10 350C80 338 150 346 220 344S340 340 410 348V410H-10Z" fill="var(--karashi-tief)"/></g>
      <g transform="translate(-5 0)">${auftritt(-46, 0, kind(0, "--umi", "url(#zw-w)", "--kohaku"), { t: 2, ay: 0 })}</g>
      <g transform="translate(405 0) scale(-1 1)">${auftritt(-46, 0, kind(.7, "--kohaku-tief", "url(#zw-r)", "--umi-tief"), { t: 2, ay: 0 })}</g>
      ${bild.svg}${leuchtstern(bild.ort.po, .75)}${leuchtstern(bild.ort.ka, .6)}`;
  }

  /* ---------- Krebs ---------- */
  function krebs() {
    const bild = sternbild([200, 104], "m", { m: [8.673, 19.67], b: [8.275, 9.19], de: [8.745, 18.15], g: [8.722, 21.47], a: [8.975, 11.86], i: [8.778, 28.76] }, ["b de g i", "a de"], 5.6);
    const haufen = [[-6, -4], [5, -7], [8, 3], [-3, 7], [-10, 4], [1, 0], [12, -4]].map(([x, y], i) => `<circle class="sternpunkt" style="--i:${i}" cx="${200 + x}" cy="${104 + y}" r="1.900"/>`).join("");
    const bein = (i, y0, x1, y1, x2, y2) => gelenk([140, y0], i % 2 ? -7 : 7, `<path class="farbe" style="--n:3" d="M148 ${y0}Q${x1 + 8} ${y1 - 10} ${x1} ${y1}T${x2} ${y2}" fill="none" stroke="var(--kohaku-tief)" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
      <path class="farbe" style="--n:4" d="M148 ${y0}Q${x1 + 8} ${y1 - 10} ${x1} ${y1}T${x2} ${y2}" fill="none" stroke="var(--kohaku)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`, { t: 2.4 + i * .12, amp: i % 2 ? 6 : -6, d: 1.900 });
    const seite = `
      ${bein(0, 288, 92, 292, 62, 322)}${bein(1, 276, 82, 272, 46, 296)}${bein(2, 262, 80, 250, 40, 266)}
      ${gelenk([146, 244], -38, `
        ${form(4, "--kohaku", "M150 252C132 250 112 238 104 220C100 210 106 202 116 204C130 212 146 222 160 232Z")}
        ${gelenk([110, 212], -14, `
          ${form(5, "--kohaku", "M104 218C84 212 66 192 64 164C64 146 74 130 90 122C92 138 98 148 108 156C120 166 128 184 122 204C118 214 112 218 104 218Z")}
          ${platte(6, "--kohaku-tief", "M72 168C72 188 86 206 104 214C94 200 84 186 82 160Z")}
          ${gelenk([116, 172], 24, form(6, "--kohaku", "M108 158C112 146 114 134 110 122C124 128 134 144 132 164C131 176 126 184 120 186C112 178 108 168 108 158Z"), { t: 3.4, amp: 16, d: 2.8 })}
          <path class="farbe" style="--n:7" d="M88 176h.1M94 188h.1M82 160h.1M104 198h.1M110 182h.1" stroke="var(--nagisa)" stroke-width="4.500" stroke-linecap="round"/>
        `, { t: 3.1, amp: 4, d: 4 })}
      `, { t: 2.7, amp: 4, d: 4.400 })}`;
    const welle = (y, farbe, n, versatz) => `<g class="farbe" style="--n:${n}"><g class="gezeit" style="--d:${5 + n}s"><path d="M${-60 + versatz} ${y}${"q12-13 24 0t24 0".repeat(11)}V420H-60Z" fill="var(${farbe})" stroke="var(--washi)" stroke-width="2.200"/></g></g>`;
    return `${himmel("kr", "--umi", "--umi")}
      ${scheibe(200, 128, 92, "--karashi")}${nebel(196, 176)}
      ${welle(214, "--umi", 1, 0)}${welle(238, "--umi-tief", 2, 14)}
      <path class="farbe" style="--n:2" fill="var(--nagisa)" d="M-10 292C70 268 140 262 200 264S340 270 410 294V410H-10Z"/>
      <path class="farbe" style="--n:3" fill="none" stroke="var(--karashi-tief)" stroke-width="1.600" opacity=".7" d="M30 340q30-8 60 0M280 356q34-9 66 0M96 374q40-9 78 0M210 340q14-4 28 0"/>
      ${auftritt(56, 0, `
        ${seite}<g transform="translate(400 0) scale(-1 1)">${seite}</g>
        ${form(5, "--kohaku", "M128 262C126 232 160 214 200 214S274 232 272 262C270 296 238 314 200 314S130 296 128 262Z")}
        ${platte(6, "url(#kr-w)", "M136 260C136 236 166 222 200 222S264 236 264 260C250 282 226 290 200 290S150 282 136 260Z")}
        <path class="strich fein" pathLength="1" d="M136 268C150 288 174 296 200 296S250 288 264 268"/>
        <g class="farbe" style="--n:7"><path d="M182 218V202M218 218V202" stroke="var(--kohaku-tief)" stroke-width="6" stroke-linecap="round"/><circle cx="182" cy="199" r="8" fill="var(--washi)"/><circle cx="218" cy="199" r="8" fill="var(--washi)"/><circle cx="183.500" cy="198" r="4" fill="${p}"/><circle cx="216.500" cy="198" r="4" fill="${p}"/></g>
        <path class="strich fein" pathLength="1" d="M190 306q10 5 20 0"/>
      `, { t: 2, ax: -9, ay: 0, d: 4.600 })}
      ${bild.svg}${haufen}${leuchtstern([200, 104], .6)}`;
  }

  /* ---------- Löwe ---------- */
  function loewe() {
    const bild = sternbild([262, 262], "a", { a: [10.14, 11.97], et: [10.122, 16.76], g: [10.333, 19.84], z: [10.278, 23.42], mu: [9.88, 26.01], ep: [9.765, 23.77], d: [11.235, 20.52], th: [11.237, 15.43], b: [11.818, 14.57] },
      ["ep mu z g et a th b d g", "d th"], 7.4);
    const flammen = Array.from({ length: 13 }, (_, i) => {
      const a = 128 + i * 24.500;
      return `<g transform="rotate(${a} 262 176)"><g class="flamme" style="--i:${i}">${form(4, i % 2 ? "--kohaku" : "--kohaku-tief", "M296 158C318 156 334 166 350 160C344 176 330 194 300 196C290 184 290 170 296 158Z", true)}<path class="farbe" style="--n:6" d="M302 176C314 174 324 174 334 169" fill="none" stroke="var(--karashi)" stroke-width="2" stroke-linecap="round"/></g></g>`;
    }).join("");
    return `${himmel("lo", "--karashi")}
      ${scheibe(262, 176, 118, "--karashi")}${nebel(214, 238)}
      <g class="farbe" style="--n:1"><path d="M-10 300C40 270 90 268 140 284S290 296 410 276V410H-10Z" fill="var(--matsu)"/>
        <path d="M-10 330C70 312 150 318 230 316S350 314 410 322V410H-10Z" fill="var(--kohaku-tief)"/><path d="M-10 356C90 342 190 352 270 346S370 344 410 350V410H-10Z" fill="var(--sumi-usu)"/></g>
      <g class="atmen">
        ${gelenk([104, 292], 34, `<path class="farbe" style="--n:3" d="M108 294C78 300 52 284 56 254C58 236 72 230 80 218" fill="none" stroke="${p}" stroke-width="15" stroke-linecap="round"/><path class="farbe" style="--n:3" d="M108 294C78 300 52 284 56 254C58 236 72 230 80 218" fill="none" stroke="var(--karashi)" stroke-width="10.500" stroke-linecap="round"/>
          ${form(5, "--kohaku-tief", "M74 226C64 214 70 196 88 184C88 196 100 202 96 216C94 228 82 234 74 226Z", true)}`, { t: 3, amp: -14, d: 4.200 })}
        ${form(3, "--karashi", "M236 206C206 200 166 202 134 214C100 228 84 262 90 296C94 314 108 324 130 324H300C320 324 326 306 312 292L286 268Z")}
        ${platte(5, "--karashi-tief", "M94 290C98 306 112 316 132 318H180C166 306 164 284 176 268C160 262 140 268 130 284C122 296 108 298 94 290Z", 'opacity=".7"')}
        ${strich("M176 268C160 262 138 270 130 288C126 300 130 316 144 324M176 268C186 284 186 304 178 324", true)}
        ${form(5, "--karashi", "M150 304C138 302 128 310 130 322C132 330 142 332 152 332H196C206 330 208 318 200 310C188 302 166 304 150 304Z")}
        ${form(6, "--karashi", "M250 256C244 276 246 292 258 304H322C340 304 350 312 348 324C346 332 336 334 326 334H238C222 330 214 306 222 280Z")}
        ${strich("M330 306C334 312 334 320 332 326M318 306C322 312 322 320 320 326M182 308C186 314 186 320 184 326M170 308C174 314 174 320 172 326", true)}
        ${gelenk([256, 214], 14, `
          ${flammen}
          ${form(6, "--karashi", "M218 160C214 140 232 124 262 124S310 140 306 160C310 178 304 196 292 208C284 222 274 230 262 230S240 222 232 208C220 196 214 178 218 160Z")}
          ${form(6, "--kohaku", "M222 146C212 138 212 122 224 118C234 118 242 126 244 134Z", true)}${form(6, "--kohaku", "M302 146C312 138 312 122 300 118C290 118 282 126 280 134Z", true)}
          ${platte(7, "--nagisa", "M262 188C246 186 236 196 238 208C242 222 252 228 262 228S282 222 286 208C288 196 278 186 262 188Z")}
          ${platte(8, "--sumi", "M250 182C256 178 268 178 274 182C274 190 266 196 262 197C258 196 250 190 250 182Z")}
          <path class="strich fein" pathLength="1" d="M262 197V206M262 206C256 214 246 212 242 206M262 206C268 214 278 212 282 206M252 136C256 144 256 154 254 164M272 136C268 144 268 154 270 164"/>
          <path class="farbe" style="--n:8" d="M247 201h.1M243 208h.1M277 201h.1M281 208h.1" stroke="${p}" stroke-width="3" stroke-linecap="round"/>
          ${platte(8, "--sumi", "M228 150C234 142 244 142 252 150L250 155C244 150 236 149 230 154ZM296 150C290 142 280 142 272 150L274 155C280 150 288 149 294 154Z")}
          ${auge("M232 167q9 5 17 0M275 167q9 5 17 0", `<path d="M230 166Q240 156 251 169Q240 174 230 166ZM294 166Q284 156 273 169Q284 174 294 166Z" fill="#fff"/><circle cx="242" cy="166" r="3.800" fill="${p}"/><circle cx="282" cy="166" r="3.800" fill="${p}"/>`)}
        `, { t: 2.8, amp: -3, d: 6 })}
      </g>
      ${bild.svg}${leuchtstern(bild.ort.a, .85)}`;
  }

  // Glied aus einer dicken Linie mit Kontur
  const glied = (n, farbe, d, dicke) => `<path class="farbe" style="--n:${n}" d="${d}" fill="none" stroke="${p}" stroke-width="${dicke + 4.4}" stroke-linecap="round" stroke-linejoin="round"/><path class="farbe" style="--n:${n}" d="${d}" fill="none" stroke="var(${farbe})" stroke-width="${dicke}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const wellen = (y, farbe, n, versatz, hub = 13) => `<g class="farbe" style="--n:${n}"><g class="gezeit" style="--d:${5 + n % 3}s"><path d="M${-60 + versatz} ${y}${`q12-${hub} 24 0t24 0`.repeat(11)}V420H-60Z" fill="var(${farbe})" stroke="var(--washi)" stroke-width="2.200"/></g></g>`;

  // Profil nach rechts, dieselbe Zeichnung wie bei der Jungfrau, mit Haarknoten
  const kopf = band => `
    ${platte(3, "--washi", "M152 142L150 200C160 210 176 208 184 198C178 186 175 172 176 157Z")}
    ${platte(3, "--washi", "M170 98C179 101 186 109 188 117C188.700 121 188.200 122.500 189 124.500C191 128 195 132 197 135C197.400 137.200 193.500 137.800 191.300 137.900C192.800 139.200 194.200 140.600 193.600 142.200C192.800 143.300 191.400 143.300 190.800 143.700C192.200 144.400 193.200 145.800 192.200 147.400C191.200 148.800 189.700 149.200 189.700 150.800C191 153.400 190.400 157 187 159C180 162 170 158 162 152L140 146L142 104Z")}
    <circle class="farbe" style="--n:7" cx="178" cy="138" r="6" fill="var(--kohaku)" opacity=".2"/>
    ${strich("M170 98C179 101 186 109 188 117C188.700 121 188.200 122.500 189 124.500C191 128 195 132 197 135C197.400 137.200 193.500 137.800 191.300 137.900C192.800 139.200 194.200 140.600 193.600 142.200C192.800 143.300 191.400 143.300 190.800 143.700C192.200 144.400 193.200 145.800 192.200 147.400C191.200 148.800 189.700 149.200 189.700 150.800C191 153.400 190.400 157 187 159C183 161 179 160 176 158C175 172 178 186 184 198", true)}
    ${platte(6, "--sumi", "M173 114C178 108.500 184 108.500 188 111.500L187.500 114C183 112 178 112 174 116.500Z")}
    ${auge("M174.500 125.500C177.500 129 182.500 129.500 186.800 126.500", `<path d="M174.500 125.500C178 120.800 183.500 120.400 187 122.800C185.500 126.800 179 128 174.500 125.500Z" fill="#fff"/><circle cx="183.300" cy="123.900" r="2.500" fill="${p}"/>`)}
    ${platte(4, "--sumi", "M176 100C168 82 138 78 122 94C108 110 112 140 128 156C140 164 152 158 154 146C152 138 154 132 160 130C166 122 168 112 176 100Z")}
    ${platte(4, "--sumi", "M130 90C112 84 104 66 116 58C128 52 144 66 146 84Z")}${platte(6, band, "M124 86L146 77L149 85L128 94Z")}
    ${platte(4, "--washi", "M152 130C158 126 164 130 163 137C162 144 156 147 152 143Z")}${strich("M152 130C158 126 164 130 163 137C162 144 156 147 152 143", true)}`;

  /* ---------- Waage ---------- */
  function waage() {
    const bild = sternbild([204, 130], "b", { b: [15.283, -9.38], a: [14.848, -16.04], g: [15.592, -14.79], s: [15.068, -25.28] }, ["g b a s", "a g"], 13, -46);
    const [ax, ay] = bild.ort.a;
    const mx = (204 + ax) / 2;
    const schale = (x, y, last) => `<g class="ausgleich" style="--o:${x}px ${y}px;--s:-1">
        ${strich(`M${x} ${y}L${x - 30} ${y + 84}M${x} ${y}L${x + 30} ${y + 84}M${x} ${y}V${y + 84}`, true)}${last}
        ${form(6, "--karashi", `M${x - 35} ${y + 83}H${x + 35}C${x + 28} ${y + 104} ${x - 28} ${y + 104} ${x - 35} ${y + 83}Z`)}</g>`;
    const strahlen = Array.from({ length: 12 }, (_, i) => `<path d="M0-14L3-22L0-20L-3-22Z" transform="rotate(${i * 30})"/>`).join("");
    return `${himmel("wa")}
      ${scheibe(128, 196, 96, "--kohaku")}${nebel(250, 262)}
      <g class="farbe" style="--n:1"><path d="M-10 300C40 274 110 286 170 292S310 270 410 292V410H-10Z" fill="var(--matsu)"/></g>
      ${wellen(322, "--umi", 2, 0, 9)}
      <g class="atmen">
        ${glied(3, "--sumi-usu", "M128 262C140 276 150 282 160 288L132 298", 3.500)}
        ${glied(3, "--sumi-usu", "M112 262L116 300L114 352", 4)}
        ${gelenk([92, 246], 10, `${platte(4, "--sumi", "M108 232C80 232 48 248 28 282C44 274 52 272 60 268C52 280 48 290 47 302C60 286 70 280 80 274C76 284 74 292 75 300C92 280 112 268 128 258Z")}`, { amp: -4, d: 4.500 })}
        ${form(3, "--washi", "M66 240C84 208 120 198 146 206C166 212 176 228 168 246C156 266 128 274 104 268C88 264 76 256 66 240Z")}
        <path class="farbe" style="--n:6" d="M84 238C96 226 112 222 126 224M88 250C102 238 118 234 134 238M102 260C114 250 128 248 142 250" fill="none" stroke="var(--umi)" stroke-width="2" stroke-linecap="round"/>
        ${gelenk([158, 222], -9, `
          ${platte(3, "--washi", "M146 208C164 200 164 176 156 156C148 132 156 98 182 78L198 88C178 104 172 128 178 150C186 180 186 214 164 234Z")}
          ${platte(4, "--sumi", "M174 232C190 208 186 178 178 150C172 128 178 104 196 90L186 82C168 100 162 128 168 152C174 176 174 200 162 216Z")}
          ${strich("M146 208C164 200 164 176 156 156C148 132 156 98 182 78M198 88C178 104 172 128 178 150C186 180 186 214 170 238")}
          ${form(5, "--karashi-tief", "M208 72L266 85L210 88Z", true)}
          ${form(4, "--washi", "M180 80C182 66 198 60 208 68C216 74 214 86 206 92C194 98 180 94 180 80Z")}
          ${platte(6, "--kohaku", "M186 70C192 60 206 60 210 70C204 74 194 75 186 70Z")}
          ${auge("M196 79q4 2 7 0", `<circle cx="200" cy="79" r="2.800" fill="${p}"/>`)}
        `, { t: 2.400, amp: 1.500, d: 7 })}
        <g class="ausgleich" style="--o:${mx}px 88px;--s:.25">
          ${strich(`M${mx} 87V124`)}
          <g class="ausgleich" style="--o:${mx}px 130px;--s:1">
            ${form(5, "--kohaku-tief", `M${mx} 122C${mx + 24} 122 ${ax - 20} 126 ${ax + 8} 126V134C${ax - 20} 134 ${mx + 24} 138 ${mx} 138C${mx - 24} 138 224 134 196 134V126C224 126 ${mx - 24} 122 ${mx} 122Z`)}
            <circle class="farbe" style="--n:7" cx="${mx}" cy="130" r="8" fill="var(--karashi)" stroke="${p}" stroke-width="2.200"/>
            ${schale(204, 130, `<g class="farbe" style="--n:8"><g transform="translate(204 192)"><g fill="var(--kohaku)" stroke="${p}" stroke-width=".8">${strahlen}</g><circle r="13" fill="var(--karashi)" stroke="${p}" stroke-width="1.600"/></g></g>`)}
            ${schale(ax, ay, `<g class="farbe" style="--n:8"><path transform="translate(${ax} 194)" d="M6-18C-10-18-20-8-18 4C-16 16-2 22 12 14C0 14-6 6-5-3C-4-10 0-15 6-18Z" fill="var(--washi)" stroke="${p}" stroke-width="1.600"/></g>`)}
          </g>
        </g>
      </g>
      ${wellen(348, "--umi-tief", 5, 12, 9)}
      <g fill="none" stroke="var(--washi)" stroke-width="2" class="farbe" style="--n:6"><ellipse class="ring" style="--i:0" cx="114" cy="346" rx="16" ry="4"/><ellipse class="ring" style="--i:1" cx="114" cy="346" rx="16" ry="4"/></g>
      ${bild.svg}${leuchtstern(bild.ort.b, .7)}`;
  }

  /* ---------- Skorpion ---------- */
  function skorpion() {
    const bild = sternbild([232, 160], "a", { a: [16.49, -26.43], si: [16.353, -25.59], ta: [16.598, -28.22], de: [16.005, -22.62], be: [16.09, -19.81], pi: [15.981, -26.11], ep: [16.837, -34.29], mu: [16.865, -38.05], ze: [16.91, -42.36], et: [17.203, -43.24], th: [17.622, -43], io: [17.793, -40.13], ka: [17.708, -39.03], la: [17.56, -37.1] },
      ["be de pi", "de si a ta ep mu ze et th io ka la"], 10);
    const o = bild.ort;
    const plan = [["ep", "mu", 21], ["mu", "ze", 19], ["ze", "et", 17.500], ["et", "th", 16.500], ["th", "io", 15.500]];
    const teil = (n, farbe, x, y, lang, breit, w) => `<g transform="translate(${rund(x)} ${rund(y)}) rotate(${rund(w)})"><ellipse class="farbe" style="--n:${n}" rx="${rund(lang)}" ry="${rund(breit)}" fill="var(${farbe})" stroke="${p}" stroke-width="2.400"/><path class="farbe" style="--n:${n + 2}" d="M${rund(-lang * .1)} ${rund(-breit * .62)}Q${rund(lang * .35)} 0 ${rund(-lang * .1)} ${rund(breit * .62)}" fill="none" stroke="var(--karashi)" stroke-width="2.200" stroke-linecap="round"/></g>`;
    const stachel = `<g transform="translate(${o.la[0]} ${o.la[1]}) rotate(-52)">${form(6, "--kohaku-tief", "M-16 0C-16 -13 -2 -16 8 -10C18 -5 28 -4 38 4C28 5 20 8 12 11C0 16 -16 12 -16 0Z")}${platte(8, "--karashi", "M14 -6C22 -3 30 -1 38 4C30 4 22 5 16 7Z")}</g>`;
    const schwanz = plan.reduceRight((rest, [a, b, breit], i) => {
      const [[x, y], [u, v]] = [o[a], o[b]];
      const w = Math.atan2(v - y, u - x) / grad;
      return gelenk([x, y], 15, rest + teil(4 + i % 2, i % 2 ? "--kohaku" : "--kohaku-tief", (x + u) / 2, (y + v) / 2, Math.hypot(u - x, v - y) / 2 + 6, breit, w), { t: 2.500 + i * .14, amp: i % 2 ? 2.500 : -2, d: 4.200 });
    }, gelenk(o.io, 26, stachel, { t: 3.300, amp: -9, d: 2.800 }));
    // Rumpf aus Ringen zwischen Kopf und Schwanzansatz
    const [kx, ky] = [270, 122];
    const rumpf = Array.from({ length: 7 }, (_, i) => {
      const t = (6 - i) / 6;
      const [x, y] = [248 + (o.ep[0] - 248) * t - 6 * Math.sin(t * Math.PI), 146 + (o.ep[1] - 10 - 146) * t];
      return teil(3 + i % 2, i % 2 ? "--kohaku-tief" : "--kohaku", x, y, 13, 21 + 14 * Math.sin((.35 + .55 * (1 - t)) * Math.PI), 118 + 6 * t);
    }).join("");
    const bein = (i, seite) => {
      const t = i / 3;
      const [x, y] = [262 - 32 * t, 134 + 44 * t];
      const w = (seite > 0 ? 18 + 34 * t : 226 - 40 * t) * grad;
      const [kx1, ky1] = [x + 56 * Math.cos(w), y + 56 * Math.sin(w)];
      const w2 = w + seite * 62 * grad;
      return gelenk([x, y], i % 2 ? 9 : -9, glied(2, "--kohaku-tief", `M${rund(x)} ${rund(y)}L${rund(kx1)} ${rund(ky1)}L${rund(kx1 + 34 * Math.cos(w2))} ${rund(ky1 + 34 * Math.sin(w2))}`, 6), { t: 2.300 + i * .1, amp: i % 2 ? -5 : 5, d: 2.200 });
    };
    const zange = (x, y, w, s, von) => gelenk([x, y], von, `<g transform="translate(${x} ${y}) rotate(${w}) scale(${s} 1)">
        ${form(5, "--kohaku", "M-10 8C-30 -2 -36 -30 -24 -54C-20 -38 -14 -30 -4 -24C6 -14 10 -2 6 8Z")}
        ${gelenk([4, -8], 20, form(6, "--kohaku-tief", "M-2 -14C6 -26 8 -38 6 -52C20 -42 26 -20 17 -4C12 4 4 2 -2 -4Z"), { t: 3.400, amp: 15, d: 3 })}</g>`, { t: 2.700, amp: 4, d: 4.600 });
    return `${himmel("sk", "--kohaku-tief", "--umi-tief")}
      ${scheibe(206, 196, 142, "--karashi")}${nebel(300, 306)}
      <g class="farbe" style="--n:1"><path d="M-10 346C70 322 150 338 230 332S350 324 410 338V410H-10Z" fill="var(--kohaku-tief)"/><path d="M-10 372C90 354 180 368 270 360S370 360 410 364V410H-10Z" fill="var(--sumi)"/></g>
      <g transform="translate(14 34) scale(.88)"><g class="atmen">
        ${[0, 1, 2, 3].map(i => bein(i, 1) + bein(i, -1)).join("")}
        ${schwanz}${rumpf}
        ${glied(4, "--kohaku", "M264 104C250 88 250 74 262 62", 10)}${glied(4, "--kohaku", "M288 124C308 134 324 134 334 124", 10)}
        ${zange(266, 62, 24, -1, -18)}${zange(336, 122, 22, 1, 18)}
        <g transform="translate(${kx} ${ky}) rotate(-49)">${form(6, "--kohaku", "M-26 0C-26 -26 -6 -32 12 -28C28 -22 32 -10 32 0C32 10 28 22 12 28C-6 32 -26 26 -26 0Z")}
          <path class="farbe" style="--n:8" d="M-12 -16C0 -8 0 8 -12 16" fill="none" stroke="var(--karashi)" stroke-width="2.400" stroke-linecap="round"/>
          <g class="farbe" style="--n:8"><circle cx="14" cy="-8" r="5.500" fill="var(--washi)"/><circle cx="14" cy="8" r="5.500" fill="var(--washi)"/><circle cx="15.500" cy="-7.500" r="2.800" fill="${p}"/><circle cx="15.500" cy="7.500" r="2.800" fill="${p}"/></g></g>
      </g>
      ${bild.svg}${leuchtstern(o.a, .95)}</g>`;
  }

  /* ---------- Schütze ---------- */
  function schuetze() {
    const bild = sternbild([276, 150], "de", { de: [18.35, -29.83], g: [18.097, -30.42], ep: [18.403, -34.38], la: [18.466, -25.42], ph: [18.761, -26.99], si: [18.921, -26.3], ta: [19.116, -27.67], ze: [19.044, -29.88] },
      ["g de la ph si ta ze ep g", "la de ep", "de ph ze"], 15, -28);
    const o = bild.ort;
    return `${himmel("sc", "--karashi")}
      ${scheibe(150, 178, 112, "--kohaku")}${nebel(204, 286)}
      <g class="farbe" style="--n:1"><path d="M-10 318C50 286 120 300 190 310S320 296 410 304V410H-10Z" fill="var(--matsu)"/><path d="M-10 350C80 338 160 348 240 344S350 340 410 346V410H-10Z" fill="var(--karashi-tief)"/></g>
      <g class="atmen">
        ${gelenk([62, 250], -10, platte(4, "--sumi", "M64 240C36 232 18 256 20 298C28 286 32 284 38 280C34 298 36 312 42 324C46 300 56 282 72 268Z"), { t: 2.200, amp: 8, d: 3.600 })}
        ${glied(2, "--kohaku-tief", "M100 282C98 304 108 314 100 330L106 354", 12)}
        ${glied(2, "--kohaku-tief", "M172 284C174 310 170 330 172 354", 11)}
        ${form(3, "--nagisa", "M204 226C216 250 210 282 188 296C152 306 112 302 86 298C58 292 42 272 50 250C58 230 90 226 120 232Z")}
        ${glied(4, "--nagisa", "M74 280C66 302 74 312 62 328L70 354", 13)}${platte(4, "--nagisa", "M58 262C70 250 100 254 104 276C104 292 92 300 78 298C62 294 54 278 58 262Z")}
        ${gelenk([194, 280], 30, `${glied(4, "--nagisa", "M192 280C206 296 220 302 232 304L222 332", 12)}<path class="farbe" style="--n:6" d="M222 326L219 338" stroke="${p}" stroke-width="15" stroke-linecap="butt"/>`, { t: 2.600, amp: -8, d: 2.600 })}
        <g class="farbe" style="--n:6" stroke="${p}" stroke-width="15"><path d="M69 348L71 360M105 348L107 360M172 348V360"/></g>
        <path class="farbe" style="--n:6" d="M70 252q8 6 16 0M96 262q8 6 16 0M122 254q8 6 16 0M146 268q8 6 16 0M112 280q8 6 16 0M172 254q8 6 16 0M166 284q8 6 16 0" fill="none" stroke="var(--kohaku)" stroke-width="2.600" stroke-linecap="round"/>
        <!-- Zugarm hinten, Rumpf, Kopf -->
        ${form(4, "--umi", "M138 176C124 192 122 222 118 244C146 258 186 256 208 238C204 214 204 190 194 172C178 160 152 162 138 176Z")}
        ${platte(5, "url(#sc-w)", "M138 176C124 192 122 222 118 244C146 258 186 256 208 238C204 214 204 190 194 172C178 160 152 162 138 176Z")}
        ${form(6, "--kohaku-tief", "M120 230C150 244 184 242 206 226L209 242C186 260 146 262 116 248Z", true)}${platte(7, "url(#sc-r)", "M120 230C150 244 184 242 206 226L209 242C186 260 146 262 116 248Z")}
        <g transform="translate(4 -20)">${gelenk([164, 190], 8, kopf("--kohaku"), { t: 2.900, amp: 2, d: 6 })}</g>
        ${form(6, "--nagisa", "M152 168C160 184 176 188 188 176L196 184C190 206 180 220 168 230C168 208 158 188 146 178Z", true)}
        <!-- Bogen -->
        <path class="farbe" style="--n:6" d="M${o.la[0] - 14} ${o.la[1] - 8}Q${o.la[0] + 4} ${o.la[1] - 6} ${o.la[0] + 12} ${o.la[1] + 6}C264 122 284 144 292 176C297 194 304 206 ${o.ep[0] + 1} ${o.ep[1] + 4}Q${o.ep[0] - 2} ${o.ep[1] + 14} ${o.ep[0] + 4} ${o.ep[1] + 22}" fill="none" stroke="${p}" stroke-width="9" stroke-linecap="round"/>
        <path class="farbe" style="--n:7" d="M${o.la[0] - 14} ${o.la[1] - 8}Q${o.la[0] + 4} ${o.la[1] - 6} ${o.la[0] + 12} ${o.la[1] + 6}C264 122 284 144 292 176C297 194 304 206 ${o.ep[0] + 1} ${o.ep[1] + 4}Q${o.ep[0] - 2} ${o.ep[1] + 14} ${o.ep[0] + 4} ${o.ep[1] + 22}" fill="none" stroke="var(--kohaku)" stroke-width="4.600" stroke-linecap="round"/>
        <path class="sehne gespannt" d="M${o.la[0] - 14} ${o.la[1] - 8}L196 175L${o.ep[0] + 4} ${o.ep[1] + 22}"/><path class="sehne los" d="M${o.la[0] - 14} ${o.la[1] - 8}L${o.ep[0] + 4} ${o.ep[1] + 22}"/>
        <g class="pfeil"><g class="farbe" style="--n:7"><path d="M198 175L318 137" stroke="${p}" stroke-width="5"/><path d="M198 175L318 137" stroke="var(--washi)" stroke-width="2.200"/><path d="M336 131L314 130L319 146Z" fill="var(--karashi)" stroke="${p}" stroke-width="1.800"/><path d="M196 176L186 168L206 162L218 168ZM196 176L192 188L212 182L218 168Z" fill="var(--washi)" stroke="${p}" stroke-width="1.400"/></g></g>
        <!-- Arme -->
        ${glied(6, "--washi", "M236 163L274 152", 11)}
        ${form(6, "--umi", "M176 166C194 160 222 156 244 152L250 174C232 190 206 198 186 196Z")}${platte(7, "url(#sc-w)", "M176 166C194 160 222 156 244 152L250 174C232 190 206 198 186 196Z")}
        <circle class="farbe" style="--n:7" cx="277" cy="150" r="9" fill="var(--washi)" stroke="${p}" stroke-width="2"/>
        ${gelenk([146, 178], 0, `${glied(7, "--washi", "M124 200L192 177", 10)}
          ${form(7, "--umi", "M146 166C128 172 104 186 92 202C100 220 120 226 138 218C150 208 164 196 168 184Z")}${platte(8, "url(#sc-w)", "M146 166C128 172 104 186 92 202C100 220 120 226 138 218C150 208 164 196 168 184Z")}
          <circle class="farbe" style="--n:8" cx="196" cy="175" r="8" fill="var(--washi)" stroke="${p}" stroke-width="2"/>`, { t: 4.100, amp: 3, d: 5 })}
      </g>
      ${bild.svg}${leuchtstern(o.ep, .7)}`;
  }

  /* ---------- Steinbock ---------- */
  function steinbock() {
    const bild = sternbild([98, 178], "de", { de: [21.784, -16.13], a: [20.301, -12.54], b: [20.35, -14.78], ps: [20.768, -25.27], om: [20.863, -26.92], ze: [21.444, -22.41], g: [21.668, -16.66], io: [21.371, -16.83], th: [21.099, -17.23] },
      ["a b ps om ze de g io th b"], 8.5);
    const schuppe = "M186 226C172 250 148 250 132 230C120 214 112 202 106 184L86 196C88 242 110 290 160 306C198 316 230 304 248 284C222 276 202 258 186 226Z";
    const hornform = "M258 134C252 100 222 74 184 74C176 74 174 82 182 84C212 90 232 110 238 142Z";
    const gischt = Array.from({ length: 9 }, (_, i) => `<circle class="tropfen" style="--i:${i};--x:${(-60 + i * 15)}px;--y:${-70 - (i * 37) % 60}px" cx="${96 + i * 22}" cy="296" r="${3 + i % 3}" fill="var(--washi)"/>`).join("");
    return `${himmel("bo")}
      ${scheibe(236, 172, 106, "--karashi")}${nebel(228, 236)}
      <g class="farbe" style="--n:1"><path d="M-10 296L48 254L86 280L136 248L200 292L262 268L320 286L370 256L410 280V410H-10Z" fill="var(--matsu)"/><path d="M48 254L86 280L70 284L56 274L40 282L26 270ZM136 248L166 268L150 278L136 266L118 278L108 266ZM370 256L392 270L376 282L364 270L348 274Z" fill="var(--washi)"/></g>
      ${wellen(300, "--umi", 2, 0)}
      ${auftritt(0, 150, `
        ${gelenk([98, 188], -30, `${form(5, "--kohaku", "M88 206C66 190 48 160 46 126C68 134 84 144 94 160C100 140 114 122 134 112C138 142 126 176 106 198Z")}
          <path class="farbe" style="--n:7" d="M88 196C76 182 64 160 58 142M96 192C92 180 90 172 92 164M102 192C112 172 122 150 128 128" fill="none" stroke="var(--karashi)" stroke-width="2.200" stroke-linecap="round"/>`, { t: 3, amp: 12, d: 2.600 })}
        ${glied(3, "--kiri-tief", "M238 250C258 262 276 262 292 256L286 288", 11)}<path class="farbe" style="--n:6" d="M287 282L284 295" stroke="${p}" stroke-width="15"/>
        ${form(3, "--washi", "M236 142C222 176 204 200 186 226C196 262 222 290 250 284C272 268 282 236 284 184Z")}
        ${platte(4, "--umi", schuppe)}${platte(5, "url(#bo-w)", schuppe)}${strich(schuppe)}
        ${form(5, "--karashi", "M186 226C178 232 168 226 166 214C158 218 150 212 150 202C142 204 136 198 138 188C154 188 178 204 190 220Z", true)}
        ${gelenk([244, 232], 26, `${glied(5, "--washi", "M246 232C268 238 290 234 306 222L312 252", 12)}<path class="farbe" style="--n:7" d="M311 246L314 260" stroke="${p}" stroke-width="16"/>`, { t: 3, amp: -9, d: 2.800 })}
        <path class="farbe" style="--n:6" d="M216 206q6 8 12 0M234 222q6 8 12 0M218 236q6 8 12 0M244 198q6 8 12 0M236 176q6 8 12 0M256 218q6 8 12 0" fill="none" stroke="var(--umi)" stroke-width="2.200" stroke-linecap="round"/>
        ${gelenk([256, 184], 20, `
          <g transform="translate(16 -6)">${form(3, "--karashi-tief", hornform)}</g>
          ${form(4, "--washi", "M236 150C244 126 268 120 286 130C300 142 314 156 322 168C326 178 320 187 308 187C298 187 290 184 282 190C268 198 246 194 238 178Z")}
          ${form(5, "--kiri-tief", "M284 188C294 188 300 188 304 187C304 204 298 218 286 230C280 216 278 200 280 191Z", true)}
          ${form(5, "--kiri-tief", "M242 150C226 146 212 150 202 162C214 170 232 170 244 162Z", true)}
          ${form(6, "--karashi", hornform)}
          <path class="farbe" style="--n:7" d="M200 75L198 87M216 79L210 92M230 87L221 100M241 97L230 109M250 109L236 120M256 122L239 131" stroke="var(--karashi-tief)" stroke-width="2.600"/>
          ${auge("M270 150q6 4 12 1", `<path d="M269 150Q276 142 284 151Q276 156 269 150Z" fill="#fff"/><circle cx="277.500" cy="149.500" r="3" fill="${p}"/>`)}
          <path class="strich fein" pathLength="1" d="M322 176C314 177 306 176 300 172M314 164q4 0 5 4"/>
        `, { t: 2.900, amp: 4, d: 5.200 })}
      `, { t: 1.900, ay: 7, d: 4 })}
      ${wellen(312, "--umi", 4, 10, 16)}${gischt}${wellen(338, "--umi-tief", 5, 0, 16)}${wellen(366, "--umi", 6, 18, 14)}
      ${bild.svg}${leuchtstern(bild.ort.de, .8)}`;
  }

  /* ---------- Wassermann ---------- */
  function wassermann() {
    const bild = sternbild([292, 184], "be", { be: [21.526, -5.57], a: [22.097, -.32], g: [22.361, -1.39], ze: [22.48, -.02], et: [22.589, -.12], pi: [22.421, 1.38], ep: [20.795, -9.5], th: [22.28, -7.78], la: [22.877, -7.58], ta: [22.827, -13.59], de: [22.911, -15.82] },
      ["ep be a g ze et", "ze pi", "a th la ta de"], 7);
    const rock = "M150 194C132 200 122 214 116 236C104 282 92 340 84 408H276C268 360 252 318 232 288C226 262 220 238 208 220C201 209 192 201 180 195Z";
    const strahl = "M246 176C262 176 268 190 270 210C274 260 270 310 274 372H300C302 310 300 250 294 208C288 178 270 162 250 162Z";
    return `${himmel("wm", "--kiri-tief")}
      ${scheibe(262, 146, 100, "--karashi")}${nebel(226, 250)}
      <g class="farbe" style="--n:1"><path d="M-10 304C50 276 110 290 170 296S310 272 410 298V410H-10Z" fill="var(--matsu)"/></g>
      ${wellen(332, "--umi", 2, 0, 10)}
      <g transform="translate(410 0) scale(-1 1)">
        <g class="strom"><path d="${strahl}" fill="var(--umi)" stroke="${p}" stroke-width="2.200"/><path class="fluss" d="M254 170C272 176 278 194 280 214C284 264 280 316 284 372M250 168C276 170 286 192 288 214C292 264 290 316 292 372M250 172C266 180 272 196 274 216C278 264 276 316 278 372"/></g>
        <g class="atmen">
          ${form(4, "--kohaku-tief", rock)}${platte(5, "url(#wm-r)", rock)}
          ${strich("M190 306C196 340 196 372 190 406M218 304C232 336 240 368 242 406M158 306C156 340 150 376 140 406", true)}
          ${gelenk([158, 180], 8, kopf("--karashi"), { t: 2.900, amp: 2.500, d: 6 })}
          ${platte(6, "--washi", "M152 188C160 204 176 206 187 192L194 200C190 222 182 242 170 262L156 262C166 240 168 222 160 212C152 206 148 198 147 193Z")}
          ${strich("M187 192C187 218 180 242 168 264", true)}
          ${form(6, "--umi-tief", "M113 256C146 268 190 268 223 256L230 280C192 294 146 294 107 280Z")}
          ${gelenk([176, 214], 16, `
            ${gelenk([226, 176], -34, `
              ${form(5, "--washi", "M196 132C210 118 236 124 248 142L256 150C262 152 266 160 262 168C260 178 252 182 246 178L236 180C214 188 194 178 188 162C186 150 188 140 196 132Z")}
              ${platte(6, "--umi", "M192 138C200 150 214 164 236 180C214 188 194 178 188 162C186 152 188 144 192 138Z")}${platte(7, "url(#wm-w)", "M192 138C200 150 214 164 236 180C214 188 194 178 188 162C186 152 188 144 192 138Z")}
              ${form(7, "--karashi", "M250 144C260 146 268 158 264 170C260 180 250 184 244 180C250 170 252 156 250 144Z", true)}
              ${strich("M196 132C210 118 236 124 248 142M236 180C214 188 194 178 188 162")}
            `, { t: 2.900, amp: 2, d: 5 })}
            ${form(7, "--washi", "M206 188C214 178 226 176 234 180C240 186 236 194 226 198L212 204Z", true)}
            ${form(6, "--kohaku-tief", "M166 204C184 200 202 194 214 184C226 200 232 220 234 242C236 262 236 276 236 292C222 302 200 302 188 294C190 268 186 246 174 232Z")}
            ${platte(7, "url(#wm-r)", "M166 204C184 200 202 194 214 184C226 200 232 220 234 242C236 262 236 276 236 292C222 302 200 302 188 294C190 268 186 246 174 232Z")}
            ${platte(8, "--karashi", "M188 280C202 288 222 286 236 278V292C222 302 200 302 188 294Z")}${strich("M188 280C202 288 222 286 236 278M192 206C204 222 210 244 212 272", true)}
          `, { t: 2.700, amp: 1.500, d: 5 })}
        </g>
      </g>
      ${wellen(354, "--umi-tief", 5, 12, 11)}
      <g fill="none" stroke="var(--washi)" stroke-width="2.200" class="farbe" style="--n:8"><ellipse class="ring" style="--i:0" cx="122" cy="352" rx="20" ry="5"/><ellipse class="ring" style="--i:1" cx="122" cy="352" rx="20" ry="5"/></g>
      ${bild.svg}${leuchtstern(bild.ort.be, .8)}`;
  }

  /* ---------- Fische ---------- */
  function fische() {
    const bild = sternbild([104, 290], "a", { a: [2.034, 2.76], o: [1.757, 9.16], e: [1.525, 15.35], r: [1.438, 19.17], f: [1.229, 24.58], t: [1.194, 30.09], u: [1.324, 27.26], nu: [1.69, 5.49], ep: [1.049, 7.89], de: [.811, 7.59], om: [-.011, 6.86], io: [-.335, 5.63], th: [-.534, 6.38], g: [-.714, 3.28], ka: [-.552, 1.26], la: [-.3, 1.78] },
      ["a o e r f t u r", "a nu ep de om io th g ka la io"], 5.2);
    const koi = (grund, fleck, n) => `
      ${gelenk([20, 24], 14, form(n, grund, "M34 20C28 42 8 54 -10 50C-2 40 4 30 8 21Z", true), { t: 2.200, amp: 16, d: 2.200 })}${gelenk([20, -24], -14, form(n, grund, "M34 -20C28 -42 8 -54 -10 -50C-2 -40 4 -30 8 -21Z", true), { t: 2.200, amp: -16, d: 2.200 })}
      ${gelenk([-40, 0], 22, `${form(n, grund, "M-46 0C-66 -8 -84 -30 -108 -34C-102 -16 -92 -8 -92 0C-92 8 -102 16 -108 34C-84 30 -66 8 -46 0Z")}
        <path class="farbe" style="--n:${n + 3}" d="M-62 -3C-76 -10 -88 -20 -98 -25M-62 3C-76 10 -88 20 -98 25M-64 0H-84" fill="none" stroke="var(${fleck})" stroke-width="2.200" stroke-linecap="round"/>`, { t: 2, amp: -22, d: 1.700 })}
      ${form(n + 1, grund, "M80 0C74 -20 42 -28 10 -24C-18 -21 -42 -11 -58 0C-42 11 -18 21 10 24C42 28 74 20 80 0Z")}
      ${platte(n + 2, fleck, "M58 -20C46 -26 30 -27 18 -25C14 -12 24 0 38 2C52 2 60 -8 58 -20ZM4 -23C-14 -21 -28 -16 -34 -12C-30 2 -16 8 -4 4C6 0 8 -12 4 -23ZM20 24C10 24 -6 23 -18 19C-14 10 0 8 10 12C16 14 20 18 20 24Z")}
      ${platte(n + 3, "url(#fi-w)", "M34 -26C10 -28 -30 -18 -56 0C-30 18 10 28 34 26C40 10 40 -10 34 -26Z", 'opacity=".5"')}
      <path class="farbe" style="--n:${n + 3}" d="M30 0C10 -4 -14 -3 -34 0" fill="none" stroke="${p}" stroke-width="3" stroke-linecap="round"/>
      <path class="strich fein" pathLength="1" d="M48 -22C40 -10 40 10 48 22M76 -7C84 -12 90 -12 96 -8M76 7C84 12 90 12 96 8"/>
      <circle class="farbe" style="--n:${n + 3}" cx="62" cy="-12" r="3.200" fill="${p}"/><circle class="farbe" style="--n:${n + 3}" cx="62" cy="12" r="3.200" fill="${p}"/>`;
    const blatt = (x, y, r, w) => `<g transform="translate(${x} ${y}) rotate(${w})"><path class="farbe" style="--n:7" d="M0 0L${r} ${-r * .28}A${rund(r * 1.04)} ${rund(r * 1.04)} 0 1 0 ${r} ${r * .28}Z" fill="var(--matsu)" stroke="${p}" stroke-width="2.200"/><path class="farbe" style="--n:8" d="M0 0L${-r * .8} 0M0 0L${-r * .4} ${-r * .7}M0 0L${-r * .4} ${r * .7}M0 0L${r * .3} ${r * .75}M0 0L${r * .3} ${-r * .75}" stroke="var(--kiri-tief)" stroke-width="1.200" opacity=".6"/></g>`;
    const kreise = [0, 1, 2, 3, 4, 5].map(i => `<path d="M${-20 + (i % 2) * 34} ${60 + i * 58}q26-12 52 0t52 0t52 0t52 0t52 0t52 0t52 0t52 0"/>`).join("");
    const band1 = "M104 290C92 262 112 246 118 226S134 214 141 202";
    const band2 = "M104 290C130 312 150 288 172 296S198 298 208 290";
    return `${himmel("fi", "--umi-tief", "--umi-tief")}
      <rect class="farbe" style="--n:0" width="400" height="400" fill="var(--umi-tief)"/>
      <g class="farbe" style="--n:0"><circle cx="246" cy="156" r="92" fill="var(--karashi)"/><path d="M140 196H352M150 222H330M172 244H300" stroke="var(--umi-tief)" stroke-width="5" stroke-linecap="round"/></g>
      <g class="farbe" style="--n:1"><g class="gezeit" style="--d:7s" fill="none" stroke="var(--umi)" stroke-width="2.400">${kreise}</g></g>
      ${blatt(330, 92, 34, 130)}${blatt(66, 128, 30, 20)}${blatt(214, 366, 36, -70)}${blatt(264, 352, 20, 200)}
      <g class="farbe" style="--n:4" fill="none" stroke-linecap="round"><path d="${band1}M104 290C130 312 150 288 172 296S198 298 208 290" stroke="${p}" stroke-width="11"/><path d="${band1}" stroke="var(--kohaku)" stroke-width="6.600"/><path d="${band2}" stroke="var(--kohaku)" stroke-width="6.600"/>
        <path d="M104 290C84 282 72 296 84 304C94 308 100 298 104 290C96 310 92 322 82 334M104 290C108 308 112 322 122 332" stroke="${p}" stroke-width="10"/><path d="M104 290C84 282 72 296 84 304C94 308 100 298 104 290C96 310 92 322 82 334M104 290C108 308 112 322 122 332" stroke="var(--kohaku)" stroke-width="5.600"/></g>
      ${auftritt(-26, 62, `<g transform="translate(174 128) rotate(-67)">${koi("--washi", "--kohaku", 2)}</g>`, { t: 2, ax: 4, ay: -7, d: 5 })}
      ${auftritt(-66, 6, `<g transform="translate(288 282) rotate(-6)">${koi("--karashi", "--sumi", 3)}</g>`, { t: 2.200, ax: 8, ay: -2, d: 5.600 })}
      ${bild.svg}${leuchtstern(bild.ort.a, .8)}`;
  }

  Object.assign(Figuren, {
    0: { zeichne: widder, bild: () => tr("Der Widder hebt den Kopf und scharrt mit dem Huf. Über ihm leuchtet Hamal, der hellste Stern des Sternbilds. Der Name ist arabisch und bedeutet Lamm.",
      "Овен поднимает голову и бьёт копытом. Над ним сияет Гамаль, самая яркая звезда созвездия. Её имя по-арабски означает «ягнёнок».") },
    1: { zeichne: stier, bild: () => tr("Der Stier hebt den Kopf. Sein Auge ist Aldebaran, der hellste Stern des Sternbilds. Der arabische Name bedeutet „der Nachfolgende“: Er zieht den Plejaden hinterher, die über seinem Nacken stehen.",
      "Телец поднимает голову. Его глаз — Альдебаран, самая яркая звезда созвездия. Арабское имя означает «идущий следом»: звезда движется за Плеядами, которые видны над его загривком.") },
    2: { zeichne: zwillinge, bild: () => tr("Zwei Geschwister treffen sich mit Laternen. An ihren Köpfen stehen Kastor und Pollux, die beiden hellsten Sterne des Sternbilds. Pollux leuchtet etwas heller.",
      "Двое близнецов встречаются с фонарями в руках. У их голов горят Кастор и Поллукс, две самые яркие звезды созвездия. Поллукс светит чуть ярче.") },
    3: { zeichne: krebs, bild: () => tr("Der Krebs läuft seitwärts über den Strand und hebt die Scheren zum Mond. Dazwischen liegt die Krippe, ein Sternhaufen. In dunklen Nächten siehst du ihn ohne Fernglas als blassen Fleck.",
      "Рак бежит боком по берегу и поднимает клешни к луне. Между ними — звёздное скопление Ясли. В тёмную ночь его видно без бинокля как бледное пятнышко.") },
    4: { zeichne: loewe, bild: () => tr("Der Löwe richtet sich auf, seine Mähne lodert wie die Sonne. An seiner Brust sitzt Regulus, der hellste Stern des Sternbilds. Der Name ist lateinisch und bedeutet „kleiner König“.",
      "Лев поднимает голову, его грива пылает, как солнце. На груди сияет Регул, самая яркая звезда созвездия. Её имя на латыни означает «маленький царь».") },
    6: { zeichne: waage, bild: () => tr("Ein Kranich hält die Waage im Schnabel, bis Sonne und Mond gleich schwer sind. Wenn die Sonne in die Waage tritt, sind Tag und Nacht fast gleich lang. An den Enden des Balkens stehen die beiden hellsten Sterne des Sternbilds.",
      "Журавль держит весы в клюве, пока Солнце и Луна не уравновесятся. Когда Солнце входит в знак Весов, день и ночь почти равны. На концах коромысла горят две самые яркие звезды созвездия.") },
    7: { zeichne: skorpion, bild: () => tr("Der Skorpion hebt den Stachel, sein Körper folgt genau den Sternen. In der Brust leuchtet Antares. Der griechische Name bedeutet „Gegner des Ares“, denn der Stern ist so rötlich wie der Mars.",
      "Скорпион поднимает жало, его тело точно повторяет узор звёзд. В груди горит Антарес. Греческое имя означает «соперник Ареса»: звезда такая же красноватая, как Марс.") },
    8: { zeichne: schuetze, bild: () => tr("Der Schütze spannt den Bogen und lässt den Pfeil fliegen. Die Pfeilspitze zeigt ungefähr zur Mitte der Milchstraße. Am unteren Ende des Bogens leuchtet Kaus Australis, der hellste Stern des Sternbilds.",
      "Стрелец натягивает лук и выпускает стрелу. Её наконечник указывает примерно на центр Млечного Пути. На нижнем конце лука сияет Каус Аустралис, самая яркая звезда созвездия.") },
    9: { zeichne: steinbock, bild: () => tr("Der Steinbock ist halb Ziege, halb Fisch und springt aus den Wellen. An der Schwanzflosse sitzt Deneb Algedi, der hellste Stern des Sternbilds. Der arabische Name bedeutet „Schwanz des Böckchens“.",
      "Козерог — наполовину козёл, наполовину рыба. Он выпрыгивает из волн. На хвосте сияет Денеб Альгеди, самая яркая звезда созвездия. Арабское имя означает «хвост козлёнка».") },
    10: { zeichne: wassermann, bild: () => tr("Der Wassermann neigt den Krug, und das Wasser fließt in den Strom. An seiner Schulter leuchtet Sadalsuud, der hellste Stern des Sternbilds. Der arabische Name wird oft mit „Glück der Glücke“ übersetzt.",
      "Водолей наклоняет кувшин, и вода льётся в поток. У его плеча сияет Садальсууд, самая яркая звезда созвездия. Арабское имя часто переводят как «счастье из счастий».") },
    11: { zeichne: fische, bild: () => tr("Zwei Fische schwimmen auseinander, ein Band hält sie zusammen. Im Knoten sitzt der Stern Alrescha. Der arabische Name bedeutet „das Seil“.",
      "Две рыбы плывут в разные стороны, но их связывает лента. В узле сияет звезда Альриша. Её арабское имя означает «верёвка».") }
  });
})();
