"use strict";

// Die drei Figuren im Ergebnis: Sonnenzeichen, Mondzeichen und Aszendent in runden Fenstern.
const Dreiklang = (() => {
  const MARKEN = [
    `<circle cx="12" cy="12" r="4.600" fill="var(--karashi)"/><path d="M12 2.500V5M12 19V21.500M2.500 12H5M19 12H21.500M5.300 5.300L7 7M17 17L18.700 18.700M5.300 18.700L7 17M17 7L18.700 5.300"/>`,
    `<path d="M14.500 3.500A8.800 8.800 0 1 0 20.500 15A7.200 7.200 0 0 1 14.500 3.500Z" fill="var(--karashi)"/>`,
    `<path d="M2.500 18.500H21.500M6 18.500A6 6 0 0 1 18 18.500"/><path d="M12 9.500V3M8.800 6L12 2.800L15.200 6"/>`
  ];
  // Auf kleinen Geräten bewegt sich nach dem Zeichnen immer nur eine Figur, sonst ruckelt es.
  const klein = matchMedia("(max-width: 900px)");
  const sichtbar = new Set();
  let feld, waechter, takt, dran = 0;

  // Jede Figur bekommt eigene Kennungen: Dasselbe Zeichen kann mehrfach auf der Seite stehen.
  function figur(zeichen, kennung) {
    return `<svg viewBox="0 0 400 400">${Figuren[zeichen].zeichne()
      .replace(/\bid="/g, `id="${kennung}`).replace(/url\(#/g, `url(#${kennung}`)}</svg>`;
  }

  // Ohne genaue Uhrzeit bleibt das dritte Fenster geschlossen: Himmel über dem Horizont, noch kein Zeichen.
  function geschlossen() {
    const sterne = [[92, 96, 3], [146, 60, 2], [128, 158, 2.5], [70, 190, 2], [262, 74, 2.500], [318, 128, 3], [276, 172, 2], [340, 206, 2], [226, 120, 2]]
      .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("");
    return `<svg viewBox="0 0 400 400"><rect width="400" height="400" fill="var(--umi-tief)"/><g fill="var(--washi)">${sterne}</g>
      <circle cx="200" cy="292" r="96" fill="none" stroke="var(--karashi)" stroke-width="4" stroke-linecap="round" stroke-dasharray=".1 13"/>
      <path d="M-10 288C70 262 130 296 200 286S330 268 410 290V410H-10Z" fill="var(--umi)"/><path d="M-10 326C90 306 180 336 270 320S370 318 410 326V410H-10Z" fill="var(--matsu)"/>
      <path d="M200 0V400" stroke="var(--sumi)" stroke-width="7"/><circle cx="184" cy="206" r="6" fill="var(--karashi)" stroke="var(--sumi)" stroke-width="3"/><circle cx="216" cy="206" r="6" fill="var(--karashi)" stroke="var(--sumi)" stroke-width="3"/></svg>`;
  }

  function zeichne(trio) {
    feld = document.getElementById("trio");
    leere();
    feld.innerHTML = trio.map(([name, text, zeichen], i) => {
      const bilder = zeichen.length === 1 || zeichen.length === 2 ? zeichen.map((z, k) => figur(z, `d${i}${k}-`)) : [geschlossen()];
      return `<div class="klang${bilder.length > 1 ? " doppelt" : ""}"><div class="paar" aria-hidden="true">${bilder.map(b => `<div class="rund">${b}</div>`).join("")}<svg class="marke" viewBox="0 0 24 24">${MARKEN[i]}</svg></div>
        <span>${name}</span><strong>${text}</strong></div>`;
    }).join("");
  }

  const bewegungen = klang => klang.getAnimations({ subtree: true });
  const gezeichnet = klang => bewegungen(klang).every(b => b.currentTime >= Math.min(7000, b.effect.getComputedTiming().endTime));

  function verteile() {
    const spielend = [...feld.children].filter(k => sichtbar.has(k) && k.classList.contains("spielt") && bewegungen(k).length);
    const fertig = klein.matches ? spielend.filter(gezeichnet) : [];
    const eine = fertig.length === spielend.length ? fertig[dran % fertig.length] : null;
    for (const klang of feld.children) klang.classList.toggle("ruht", !sichtbar.has(klang) || fertig.includes(klang) && klang !== eine);
  }

  // Eine Figur beginnt, sobald sie zu sehen ist, und ruht außerhalb des Bildes.
  function starte() {
    halte();
    waechter = new IntersectionObserver(meldungen => {
      let folge = 0;
      for (const { target, isIntersecting } of meldungen) {
        sichtbar[isIntersecting ? "add" : "delete"](target);
        if (isIntersecting && !target.classList.contains("spielt")) setTimeout(() => target.classList.add("spielt"), folge++ * (klein.matches ? 2400 : 700));
      }
      verteile();
    }, { threshold: .3 });
    for (const klang of feld.children) waechter.observe(klang);
    let schlag = 0;
    takt = setInterval(() => { if (++schlag % 6 === 0) dran++; verteile(); }, 1000);
  }

  function halte() {
    waechter?.disconnect();
    clearInterval(takt);
    sichtbar.clear();
  }

  function leere() {
    halte();
    feld?.replaceChildren();
  }

  // Zum Drucken springen alle Figuren auf das fertige Bild.
  function stillstand() {
    for (const klang of feld?.children ?? []) {
      klang.classList.add("spielt");
      for (const b of bewegungen(klang)) b.currentTime = 8200;
    }
  }

  return { zeichne, starte, leere, stillstand };
})();
