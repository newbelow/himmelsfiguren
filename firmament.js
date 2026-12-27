"use strict";

// Der Himmel hinter der Seite: Sterne, Milchstraße und echte Sternbilder, davor die Planetenbahnen um das Rad, unten die Berge.
const Firmament = (() => {
  const element = id => document.getElementById(id);
  const grad = Math.PI / 180;
  const rund = n => +n.toFixed(1);
  let saat = 5417;
  const zufall = () => (saat = saat * 16807 % 2147483647) / 2147483647;

  // Rektaszension (Stunden) und Deklination (Grad) als Bildpunkte; Osten liegt links wie am Himmel.
  // Der Hauptstern sitzt auf anker, drehung in Grad im Uhrzeigersinn: So steht das Bild, wenn es auf- oder untergeht.
  function orte(anker, haupt, daten, massstab, drehung = 0) {
    const [ra0, de0] = daten[haupt];
    const [c, s] = [Math.cos(drehung * grad), Math.sin(drehung * grad)];
    return Object.fromEntries(Object.entries(daten).map(([name, [ra, de]]) => {
      const x = -(ra - ra0) * 15 * Math.cos((de + de0) / 2 * grad) * massstab;
      const y = -(de - de0) * massstab;
      return [name, [rund(anker[0] + x * c - y * s), rund(anker[1] + x * s + y * c)]];
    }));
  }

  // Hinter dem Schriftzug bleibt der Himmel frei, sonst sehen Sterne dort wie Satzzeichen aus.
  const punkte = (liste, dicke) => `<path d="${liste.filter(([x, y]) => !(x > 80 && x < 570 && y > 14 && y < 78)).map(([x, y]) => `M${rund(x)} ${rund(y)}h0`).join("")}" stroke-width="${dicke}"/>`;
  const vierzack = (x, y, r) => `M${x} ${y - r}Q${x + r * .1} ${y - r * .1} ${x + r} ${y}Q${x + r * .1} ${y + r * .1} ${x} ${y + r}Q${x - r * .1} ${y + r * .1} ${x - r} ${y}Q${x - r * .1} ${y - r * .1} ${x} ${y - r}Z`;

  /* ---------- Sterne, Milchstraße, Sternbilder ---------- */
  const BILDER = [
    // Kassiopeia
    { anker: [742, 74], haupt: "g", massstab: 7.4, drehung: -14, daten: { b: [.153, 59.15], a: [.675, 56.54], g: [.945, 60.72], d: [1.43, 60.24], e: [1.906, 63.67] }, linien: ["b a g d e"] },
    // Großer Wagen
    { anker: [1408, 196], haupt: "me", massstab: 7.2, drehung: 24, daten: { du: [11.062, 61.75], mk: [11.031, 56.38], ph: [11.897, 53.69], me: [12.257, 57.03], al: [12.9, 55.96], mi: [13.399, 54.93], ak: [13.792, 49.31] }, linien: ["ak mi al me du mk ph me"] },
    // Orion
    { anker: [1500, 420], haupt: "an", massstab: 8.6, drehung: 8, daten: { bt: [5.919, 7.41], bl: [5.419, 6.35], mt: [5.533, -.3], an: [5.604, -1.2], at: [5.679, -1.94], sa: [5.796, -9.67], ri: [5.242, -8.2], me: [5.585, 9.93] }, linien: ["bt me bl mt an at bt", "at sa ri mt"] },
    // Schwan
    { anker: [112, 330], haupt: "s", massstab: 9, drehung: -30, daten: { de: [20.69, 45.28], s: [20.37, 40.26], ab: [19.512, 27.96], gi: [20.77, 33.97], fl: [19.749, 45.13] }, linien: ["de s ab", "gi s fl"] },
    // Leier
    { anker: [236, 96], haupt: "w", massstab: 10, drehung: -20, daten: { w: [18.616, 38.78], z: [18.746, 37.6], b: [18.835, 33.36], g: [18.982, 32.69], d: [18.908, 36.9] }, linien: ["w z b g d z"] }
  ];

  function sternhimmel() {
    const feld = (n, bis) => Array.from({ length: n }, () => [zufall() * 1600, zufall() ** 1.25 * bis]);
    // Die Milchstraße als Bogen: Mittellinie mit unruhigem Rand
    const mitte = t => [-80 + 1760 * t, 640 - 600 * Math.sin(Math.PI * (.1 + t * .86)) ** 1.25];
    const rand = (t, breite, k) => breite * (.78 + .24 * Math.sin(t * 19 + k) + .16 * Math.sin(t * 43 + k * 2.3) + .08 * Math.sin(t * 91 + k));
    const band = (breite, k) => {
      const [oben, unten] = [[], []];
      for (let i = 0; i <= 90; i++) {
        const t = i / 90;
        const [x, y] = mitte(t);
        const [u, v] = mitte(t + .004);
        const l = Math.hypot(u - x, v - y);
        const [nx, ny] = [-(v - y) / l, (u - x) / l];
        oben.push(`${rund(x + nx * rand(t, breite, k))} ${rund(y + ny * rand(t, breite, k))}`);
        unten.unshift(`${rund(x - nx * rand(t, breite, k + 4))} ${rund(y - ny * rand(t, breite, k + 4))}`);
      }
      return `<path d="M${oben.join("L")}L${unten.join("L")}Z"/>`;
    };
    const staub = Array.from({ length: 420 }, () => {
      const [x, y] = mitte(zufall());
      return [x + (zufall() + zufall() - 1) * 84, y + (zufall() + zufall() - 1) * 84];
    });
    const bilder = BILDER.map(b => {
      const o = orte(b.anker, b.haupt, b.daten, b.massstab, b.drehung);
      return `<path class="bild-linie" d="${b.linien.map(zug => `M${zug.split(" ").map(n => o[n]).join("L")}`).join("")}"/>
        <path class="bild-stern" d="${Object.values(o).map(([x, y]) => vierzack(x, y, 7)).join("")}"/>${punkte(Object.values(o), 4.6)}`;
    }).join("");
    return `<g class="milch">${band(74, 1)}${band(48, 2.2)}${band(24, 3.7)}</g>
      <g class="sterne">${punkte(staub.slice(0, 300), 1.5)}${punkte(staub.slice(300), 2.4)}${punkte(feld(150, 640), 1.7)}${punkte(feld(60, 600), 2.8)}${punkte(feld(16, 520), 4)}${bilder}</g>`;
  }

  /* ---------- Berge ---------- */
  const KAMM = {
    fern: "M-20 716L36 676Q50 664 64 676L118 712L236 690L330 658Q344 650 358 660L440 706L520 680L600 712L800 676Q812 668 826 678L900 712L980 682L1070 714L1160 672Q1172 664 1186 674L1250 708L1340 684L1420 712L1620 676V910H-20Z",
    fuji: "M1090 790C1240 740 1340 640 1416 548Q1436 530 1458 548C1520 622 1610 700 1740 750V910H1090Z",
    west: "M-60 800C20 752 80 690 128 636Q144 620 162 636C206 690 262 748 350 796V910H-60Z",
    mitte: "M520 806C600 766 650 712 690 668Q706 652 722 668C764 716 820 770 900 806V910H520Z",
    kette: "M-20 800L60 760Q76 752 92 762L170 798L270 756Q286 748 302 758L400 800L500 770Q514 764 528 772L620 806L770 764Q786 757 800 766L890 802L1010 762Q1026 754 1042 764L1140 804L1260 768Q1274 762 1290 770L1390 808L1500 772Q1516 766 1530 774L1620 800V910H-20Z"
  };
  const kiefer = (x, y, h) => `M${rund(x)} ${rund(y - h)}l${rund(h * .15)} ${rund(h * .34)}h${rund(-h * .06)}l${rund(h * .15)} ${rund(h * .3)}h${rund(-h * .08)}l${rund(h * .18)} ${rund(h * .34)}h${rund(-h * .3)}v${rund(h * .1)}h${rund(-h * .08)}v${rund(-h * .1)}h${rund(-h * .3)}l${rund(h * .18)} ${rund(-h * .34)}h${rund(-h * .08)}l${rund(h * .15)} ${rund(-h * .3)}h${rund(-h * .06)}Z`;
  // Bewaldeter Hügel: Die Bäume stehen genau auf der Kante.
  const huegel = kante => `M-20 910${Array.from({ length: 42 }, (_, i) => `L${i * 40 - 20} ${rund(kante(i * 40 - 20))}`).join("")}V910Z`;
  const hang = x => 822 + 15 * Math.sin(x / 150 + 1.2) + 5 * Math.sin(x / 57);
  const vorn = x => 872 + 6 * Math.sin(x / 190 + .6);
  function wald(dichte, hoehe, kante) {
    let d = "";
    for (let x = -10; x < 1610; x += 7 + zufall() * 20) if (zufall() < dichte(x)) d += kiefer(x, kante(x) + 4, hoehe * (.6 + zufall() * .75));
    return d;
  }
  function berge() {
    const schnee = (id, d) => `<clipPath id="schnee-${id}"><path d="${KAMM[id]}"/></clipPath><path clip-path="url(#schnee-${id})" d="${d}" fill="var(--schnee)"/>`;
    const kontur = d => `<path class="kontur" d="${d.replace(/V910.*/, "")}"/>`;
    return `<path d="${KAMM.fern}" fill="var(--berg-dunst)"/>
      <path d="${KAMM.fuji}" fill="var(--berg-fern)"/>${schnee("fuji", "M1330 500H1540V640L1514 616L1494 662L1470 622L1448 676L1424 624L1400 664L1380 628L1350 660Z")}${kontur(KAMM.fuji)}
      <path d="${KAMM.west}" fill="var(--berg-fern)"/>${schnee("west", "M60 600H230V704L206 688L186 722L164 690L144 728L124 692L102 720L84 700Z")}${kontur(KAMM.west)}
      <path d="${KAMM.mitte}" fill="var(--berg-fern)"/>${schnee("mitte", "M620 640H790V726L764 712L746 742L724 714L704 748L686 712L664 736L640 720Z")}${kontur(KAMM.mitte)}
      <g fill="var(--nagisa)" class="dunst"><path d="M-40 744H286a9 9 0 0 1 0 18H196a8 8 0 0 0 0 16H-40Z"/><path d="M1640 716H1356a9 9 0 0 0 0 18H1440a8 8 0 0 1 0 16H1250a8 8 0 0 0 0 16H1640Z"/><path d="M590 752H930a8 8 0 0 1 0 16H850a7 7 0 0 0 0 14H540a7 7 0 0 1 0-14H590a8 8 0 0 1 0-16Z"/></g>
      <path d="${KAMM.kette}" fill="var(--berg-mitte)"/>${kontur(KAMM.kette)}
      <path d="${huegel(hang)}${wald(() => .8, 25, hang)}" fill="var(--berg-nah)"/>
      <path d="${huegel(vorn)}${wald(x => Math.abs(x - 800) / 620, 56, vorn)}" fill="var(--berg-vorn)"/>
      <g id="nacht-land" fill="var(--sumi)"><path d="${KAMM.fern}"/><path d="${KAMM.fuji}"/><path d="${KAMM.west}"/><path d="${KAMM.mitte}"/></g>`;
  }

  /* ---------- Planetenbahnen um das Rad ---------- */
  // Radius und Größe in Prozent der Radbreite, Startwinkel in Grad (0 = rechts, −90 = oben), Umlauf in Sekunden
  const PLANETEN = [
    { r: 53.6, g: 2.8, w: -101, t: 480, bild: `<circle cx="50" cy="50" r="46" fill="var(--kiri-tief)"/><circle cx="36" cy="38" r="9"/><circle cx="62" cy="60" r="12"/><circle cx="66" cy="30" r="5"/>`, fleck: "var(--sumi-usu)" },
    { r: 57.8, g: 4.2, w: -13, t: 700, bild: `<circle cx="50" cy="50" r="46" fill="var(--nagisa)"/><path d="M0 30Q30 18 54 32T100 26V38Q70 48 48 42T0 44ZM0 62Q34 52 60 64T100 58V70Q74 80 50 74T0 76Z"/>`, fleck: "var(--karashi)" },
    { r: 62.4, g: 4.8, w: 24, t: 900, mond: true, bild: `<circle cx="50" cy="50" r="46" fill="var(--umi)"/><path d="M20 18Q44 10 50 26Q40 34 44 44Q30 52 22 42Q8 40 8 30ZM60 40Q80 34 90 48Q88 66 74 82Q62 74 64 60Q54 52 60 40ZM30 66Q44 64 46 76Q40 88 30 84Z"/>`, fleck: "var(--matsu)" },
    { r: 67, g: 3.8, w: -135, t: 1150, bild: `<circle cx="50" cy="50" r="46" fill="var(--kohaku)"/><path d="M6 52Q28 38 48 52T94 46Q90 66 66 64T10 68Z"/><path d="M32 6Q50 14 68 7L60 0H40Z" fill="var(--washi)"/>`, fleck: "var(--kohaku-tief)" },
    { r: 74.6, g: 9.6, w: -42, t: 1900, bild: `<circle cx="50" cy="50" r="46" fill="var(--nagisa)"/><path d="M0 20Q26 15 50 21T100 18V30Q74 34 50 29T0 32ZM0 43Q26 39 52 44T100 41V52Q76 57 50 53T0 55ZM0 74Q28 70 50 75T100 72V81Q70 85 50 82T0 84Z"/><path d="M0 60H100V66H0Z" fill="var(--karashi)"/><ellipse cx="66" cy="62" rx="12" ry="7" fill="var(--kohaku-tief)" stroke="var(--nagisa)" stroke-width="2.500"/>`, fleck: "var(--kohaku)" },
    { r: 84, g: 7.6, w: -136, t: 2600, ring: true, bild: `<circle cx="50" cy="50" r="46" fill="var(--karashi)"/><path d="M0 26Q50 34 100 26V36Q50 44 0 36ZM0 66Q50 74 100 66V74Q50 82 0 74Z"/>`, fleck: "var(--karashi-tief)" },
    { r: 93, g: 5.8, w: -30, t: 3400, bild: `<circle cx="50" cy="50" r="46" fill="var(--kiri)"/><path d="M30 0Q22 50 30 100H42Q34 50 42 0ZM66 0Q60 50 66 100H74Q68 50 74 0Z"/>`, fleck: "var(--umi)" },
    { r: 102, g: 5.6, w: 9, t: 4200, bild: `<circle cx="50" cy="50" r="46" fill="var(--umi)"/><path d="M0 36Q40 28 100 40V46Q50 38 0 44ZM20 62Q50 56 84 66Q54 66 20 62Z"/>`, fleck: "var(--washi)" }
  ];
  function planet({ r, g, w, t, bild, fleck, ring, mond }, i) {
    const reif = halb => `<path d="M-32 58A84 21 -14 0 ${halb} 132 38" fill="none" stroke="var(--sumi)" stroke-width="15"/><path d="M-32 58A84 21 -14 0 ${halb} 132 38" fill="none" stroke="var(--nagisa)" stroke-width="9.500"/>`;
    return `<div class="wandel" style="--r:${r}cqw;--g:${g}cqw;--w:${w}deg;--t:${t}s"><svg viewBox="0 0 100 100"><clipPath id="planet-${i}"><circle cx="50" cy="50" r="46"/></clipPath>
      ${ring ? reif(1) : ""}<g clip-path="url(#planet-${i})" fill="${fleck}">${bild}<path d="M100 0V100H0V88C52 96 88 62 80 0Z" fill="var(--sumi)" opacity=".3"/></g><circle cx="50" cy="50" r="46" fill="none" stroke="var(--sumi)" stroke-width="6"/>${ring ? reif(0) : ""}
      ${mond ? `<circle cx="122" cy="10" r="13" fill="var(--washi)" stroke="var(--sumi)" stroke-width="5"/>` : ""}</svg></div>`;
  }
  function bahnen() {
    const kreis = (r, klasse) => `<circle class="${klasse}" cx="500" cy="500" r="${r * 10}" pathLength="720"/>`;
    return `<svg viewBox="0 0 1000 1000"><defs><radialGradient id="schein"><stop offset=".56" stop-color="var(--schein)" stop-opacity=".6"/><stop offset="1" stop-color="var(--schein)" stop-opacity="0"/></radialGradient></defs>
      <circle cx="500" cy="500" r="860" fill="url(#schein)"/>
      ${PLANETEN.map(({ r }) => kreis(r, "bahn")).join("")}${kreis(64.6, "teilung fein")}${kreis(79.4, "teilung")}${kreis(97.6, "teilung fein")}${kreis(112, "bahn")}${kreis(126, "teilung")}</svg>${PLANETEN.map(planet).join("")}`;
  }

  element("firmament").innerHTML = sternhimmel();
  element("berge").innerHTML = berge();
  element("bahnen").innerHTML = bahnen();
  element("funkeln").innerHTML = [[3.5, 24, 15], [43, 12, 20], [37, 21, 12], [96, 34, 18], [89, 9, 13], [1.8, 58, 12], [97.5, 62, 14], [30, 5, 11]]
    .map(([x, y, g], i) => `<svg viewBox="-10 -10 20 20" style="left:${x}%;top:${y}%;width:${g}px;height:${g}px;--i:${i}"><path d="${vierzack(0, 0, 10)}"/></svg>`).join("") + "<i></i>";

  // Die Bahnen liegen als eigene Ebene hinter der Seite und folgen der Lage des Rads.
  function richte() {
    if (document.body.classList.contains("result")) return;
    const r = element("art").getBoundingClientRect();
    Object.assign(element("bahnen").style, { left: `${rund(r.left + scrollX)}px`, top: `${rund(r.top + scrollY)}px`, width: `${rund(r.width)}px` });
  }
  const waechter = new ResizeObserver(richte);
  waechter.observe(element("art"));
  waechter.observe(element("orakel"));
  addEventListener("scroll", richte, { passive: true });

  return { orte };
})();
