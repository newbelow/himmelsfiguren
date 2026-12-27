"use strict";

// Das Rad: ein drehbarer Ring aus zwölf Feldern, in der Mitte ein Mondfenster mit zwei Schiebetüren.
const Wheel = (() => {
  const radian = Math.PI / 180;
  const zodiac = [
    "M18 34C18 27 17 4 9 4C1 4 1 14 6 16M18 34C18 27 19 4 27 4C35 4 35 14 30 16",
    "M3 3C10 3 8 13 18 13S26 3 33 3M18 13a10 10 0 1 1 0 20a10 10 0 1 1 0-20",
    "M4 3Q18 9 32 3M4 33Q18 27 32 33M11 5.3V30.7M25 5.3V30.7",
    "M33 8Q28 4 18 5T3 15a6 6 0 1 0 6-6q-4 0-6 6M3 28Q8 32 18 31t15-10a6 6 0 1 0-6 6q4 0 6-6",
    "M14 23a6 6 0 1 1-12 0a6 6 0 1 1 12 0C14 17 9 14 9 10C9-2 30 0 28 12C27 17 23 22 23 28C23 35 31 35 34 29",
    "M1 4Q5 4 5 10V27M5 10C8 2 14 1 14 10V27M14 10C17 2 23 1 23 10V24Q23 31 33 33M23 15Q33 3 33 16T17 33",
    "M2 29H34M2 22H13A10 10 0 1 1 23 22H34",
    "M1 4Q5 4 5 10V28M5 10C8 2 14 1 14 10V28M14 10C17 2 23 1 23 10V23Q23 33 34 28M29 25L34 28 32 33",
    "M4 32L32 4M14 4H32V22M6 12L24 30",
    "M1 8Q6 1 9 10L14 27Q16 3 20 4C25 4 16 28 27 28A6 6 0 1 0 22 19Q18 33 11 33",
    "M1 15L9 9 12 15 20 9 23 15 32 9 35 15M1 27L9 21 12 27 20 21 23 27 32 21 35 27",
    "M5 3C15 11 15 25 5 33M31 3C21 11 21 25 31 33M2 18H34"
  ];
  const elementFarbe = ["var(--kohaku)", "var(--matsu)", "var(--nagisa)", "var(--umi)"];
  const zeiten = [["21. März", "20. April", "21 марта", "20 апреля"], ["21. April", "20. Mai", "21 апреля", "20 мая"],
    ["21. Mai", "21. Juni", "21 мая", "21 июня"], ["22. Juni", "22. Juli", "22 июня", "22 июля"],
    ["23. Juli", "22. August", "23 июля", "22 августа"], ["23. August", "22. September", "23 августа", "22 сентября"],
    ["23. September", "22. Oktober", "23 сентября", "22 октября"], ["23. Oktober", "21. November", "23 октября", "21 ноября"],
    ["22. November", "21. Dezember", "22 ноября", "21 декабря"], ["22. Dezember", "19. Januar", "22 декабря", "19 января"],
    ["20. Januar", "18. Februar", "20 января", "18 февраля"], ["19. Februar", "20. März", "19 февраля", "20 марта"]];

  function polar(degree, radius) {
    return [Math.cos(degree * radian) * radius, Math.sin(degree * radian) * radius];
  }
  const punkt = (degree, radius) => polar(degree, radius).map(n => (n + 360).toFixed(2)).join(" ");

  function feld(index) {
    const mitte = -90 - index * 30;
    const [a, b] = [mitte - 15, mitte + 15];
    const hell = index % 4 === 2;
    const segment = (aussen, innen) => `M${punkt(a, aussen)}A${aussen} ${aussen} 0 0 1 ${punkt(b, aussen)}L${punkt(b, innen)}A${innen} ${innen} 0 0 0 ${punkt(a, innen)}Z`;
    return `<g class="feld-zeichen" role="button" tabindex="0" data-i="${index}">
      <path class="grund" d="${segment(294, 212)}" fill="${elementFarbe[index % 4]}"/>
      <path class="namensfeld" d="${segment(334, 294)}"/>
      <path id="bogen-${index}" d="M${punkt(a, 307)}A307 307 0 0 1 ${punkt(b, 307)}" fill="none"/>
      <text><textPath href="#bogen-${index}" startOffset="50%" text-anchor="middle"></textPath></text>
      <g transform="rotate(${-index * 30} 360 360) translate(360 107) scale(1.32) translate(-18 -18)"><path class="glyphe${hell ? " dunkel" : ""}" d="${zodiac[index]}"/></g>
    </g>`;
  }

  function nachthimmel(verlauf = "rad-himmel") {
    let saat = 937;
    const zufall = () => (saat = saat * 16807 % 2147483647) / 2147483647;
    let sterne = "";
    for (let i = 0; i < 46; i++) {
      const [x, y] = [160 + zufall() * 400, 156 + zufall() * 210];
      if (Math.hypot(x - 360, y - 340) > 112) sterne += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1 + zufall() ** 3 * 2.4).toFixed(1)}"/>`;
    }
    const welle = (y, farbe, versatz) => {
      let pfad = `M${120 - versatz} ${y}`;
      for (let x = 120 - versatz; x < 600; x += 48) pfad += `q12-15 24-3t24 3`;
      return `<path d="${pfad}V600H100Z" fill="${farbe}"/><path d="${pfad}" fill="none" stroke="var(--washi)" stroke-width="2.2"/>`;
    };
    return `<rect x="150" y="150" width="420" height="420" fill="url(#${verlauf})"/>
      <g fill="var(--washi)">${sterne}</g>
      <circle cx="360" cy="340" r="98" fill="var(--karashi)"/>
      <g fill="var(--karashi-tief)" opacity=".5"><circle cx="330" cy="306" r="17"/><circle cx="392" cy="330" r="25"/><circle cx="340" cy="368" r="12"/><circle cx="378" cy="386" r="9"/></g>
      <g fill="var(--nagisa)"><path d="M150 400H300a7 7 0 0 1 0 14H240a6 6 0 0 0 0 12H150Z"/><path d="M570 372H430a7 7 0 0 0 0 14H470a6 6 0 0 1 0 12H570Z"/></g>
      ${welle(462, "var(--umi)", 0)}${welle(490, "var(--umi-tief)", 21)}${welle(520, "var(--umi)", 9)}${welle(548, "var(--umi-tief)", 30)}`;
  }

  let art, ring, szene;
  let winkel = 0;
  let aktiv = null;
  let uhr = [];
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)");
  const schmal = matchMedia("(max-width: 730px)");
  const spaeter = (zeit, tun) => uhr.push(setTimeout(tun, ruhig.matches ? 0 : zeit));

  function init() {
    art = document.getElementById("art");
    art.innerHTML = `<svg id="rad" viewBox="0 0 720 720">
      <defs>
        <linearGradient id="rad-himmel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--umi-tief)"/><stop offset=".45" stop-color="var(--umi-tief)"/><stop offset=".8" stop-color="var(--umi)"/></linearGradient>
        <clipPath id="fenster"><circle cx="360" cy="360" r="205"/></clipPath>
        <clipPath id="halb-l"><rect x="150" y="150" width="210.5" height="420"/></clipPath>
        <clipPath id="halb-r"><rect x="360" y="150" width="210" height="420"/></clipPath>
      </defs>
      <circle class="scheibe" cx="360" cy="360" r="341"/>
      <g id="ring">${zodiac.map((_, i) => feld(i)).join("")}</g>
      <circle cx="360" cy="360" r="212" class="scheibe"/>
      <g clip-path="url(#fenster)">
        <svg id="szene" x="155" y="155" width="410" height="410" viewBox="0 0 400 400"></svg>
        <g class="tuer links"><g clip-path="url(#halb-l)">${nachthimmel()}<path class="kante" d="M359 150V570"/></g></g>
        <g class="tuer rechts"><g clip-path="url(#halb-r)">${nachthimmel()}<path class="kante" d="M361 150V570"/></g></g>
      </g>
      <circle cx="360" cy="360" r="205" class="rahmen"/>
      <path class="zeiger" d="M360 34L346 6Q360 1 374 6Z"/>
    </svg>`;
    ring = document.getElementById("ring");
    szene = document.getElementById("szene");
    ring.addEventListener("click", event => {
      const ziel = event.target.closest("[data-i]");
      if (ziel) zeige(Number(ziel.dataset.i));
    });
    ring.addEventListener("keydown", event => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      zeige(Number(event.target.closest("[data-i]").dataset.i));
    });
    document.getElementById("stern-zu").addEventListener("click", () => {
      schliesse();
      if (schmal.matches) window.scrollTo({ top: 0, behavior: "instant" });
      document.getElementById("date").focus({ preventScroll: true });
    });
  }

  function rename(index, name) {
    const element = ring.children[index];
    element.setAttribute("aria-label", name);
    element.querySelector("textPath").textContent = name;
  }

  function erzaehle() {
    if (aktiv === null) return;
    const [von, bis, s, po] = zeiten[aktiv];
    document.getElementById("stern-name").textContent = Reading.signs[aktiv];
    document.getElementById("stern-zeit").textContent = tr(`etwa ${von} bis ${bis}`, `примерно с ${s} по ${po}`);
    document.getElementById("stern-bild").textContent = Figuren[aktiv]?.bild()
      ?? tr("Die Figur zu diesem Zeichen wird noch gezeichnet.", "Рисунок для этого знака ещё готовится.");
    const text = document.getElementById("stern-text");
    text.innerHTML = Reading.glossary(aktiv);
    text.querySelector("h3")?.remove();
  }

  function zeige(index) {
    const hero = document.getElementById("orakel");
    const blatt = document.getElementById("sternblatt");
    uhr.forEach(clearTimeout);
    uhr = [];
    const warOffen = art.classList.contains("offen");
    art.classList.remove("offen", "spielt");
    aktiv = index;
    [...ring.children].forEach((g, i) => g.classList.toggle("gewaehlt", i === index));

    // Kürzester Weg nach oben; steht das Zeichen schon dort, dreht sich das Rad einmal ganz.
    let weg = ((index * 30 - winkel) % 360 + 540) % 360 - 180;
    if (Math.abs(weg) < 1) weg = 360;
    winkel += weg;
    ring.style.transform = `rotate(${winkel}deg)`;

    if (schmal.matches) art.scrollIntoView({ behavior: ruhig.matches ? "auto" : "smooth", block: "start" });
    spaeter(warOffen ? 500 : 0, () => {
      const figur = Figuren[index];
      szene.innerHTML = figur ? figur.zeichne()
        : `<rect width="400" height="400" fill="${elementFarbe[index % 4]}"/><g transform="translate(200 200) scale(5) translate(-18 -18)"><path class="glyphe${index % 4 === 2 ? " dunkel" : ""}" d="${zodiac[index]}"/></g>`;
    });
    spaeter(1250, () => art.classList.add("offen"));
    spaeter(1500, () => art.classList.add("spielt"));
    spaeter(1700, () => {
      erzaehle();
      // Das Formular über dem Rad verschwindet; auf dem Handy rückt die Seite mit, damit das Rad stehen bleibt.
      const vorher = art.getBoundingClientRect().top;
      hero.classList.add("zeichen");
      blatt.hidden = false;
      if (schmal.matches) window.scrollBy({ top: art.getBoundingClientRect().top - vorher, behavior: "instant" });
      document.getElementById("stern-name").focus({ preventScroll: true });
    });
  }

  function schliesse() {
    if (!art) return;
    uhr.forEach(clearTimeout);
    uhr = [];
    aktiv = null;
    art.classList.remove("offen", "spielt");
    document.getElementById("orakel").classList.remove("zeichen");
    document.getElementById("sternblatt").hidden = true;
    [...ring.children].forEach(g => g.classList.remove("gewaehlt"));
  }

  // Geburtskarte. Die Klassen und --i steuern die Reihenfolge beim Aufbau, siehe reise.js.
  const planetFarbe = [["--karashi", "--sumi"], ["--washi", "--sumi"], ["--umi", "--washi"], ["--nagisa", "--sumi"], ["--kohaku", "--washi"],
    ["--kohaku-tief", "--washi"], ["--karashi-tief", "--sumi"], ["--kiri-tief", "--sumi"], ["--matsu", "--washi"], ["--sumi", "--washi"]];
  const aspektFarbe = { 0: "var(--nagisa)", 60: "#8fb3bd", 90: "#d08a52", 120: "var(--kiri-tief)", 180: "var(--karashi)" };

  // Beschriftungen rücken auseinander und behalten ihre Reihenfolge, die Punkte bleiben auf dem genauen Winkel.
  function auseinander(winkelListe, abstand = 13) {
    const rund = w => (w % 360 + 360) % 360;
    const folge = winkelListe.map((w, i) => ({ i, w: rund(w) })).sort((a, b) => a.w - b.w);
    // Der Kreis wird an der größten Lücke aufgeschnitten.
    let schnitt = 0;
    let luecke = -1;
    folge.forEach((p, k) => {
      const davor = rund(p.w - folge[(k + folge.length - 1) % folge.length].w);
      if (davor > luecke) [luecke, schnitt] = [davor, k];
    });
    const reihe = [...folge.slice(schnitt), ...folge.slice(0, schnitt).map(p => ({ i: p.i, w: p.w + 360 }))];
    // Zu enge Nachbarn bilden eine Gruppe, die sich um ihre gemeinsame Mitte auffächert.
    const gruppen = [];
    reihe.forEach((p, k) => {
      let g = { von: k, summe: p.w - k * abstand, zahl: 1 };
      while (gruppen.length && gruppen.at(-1).summe / gruppen.at(-1).zahl > g.summe / g.zahl) {
        const vor = gruppen.pop();
        g = { von: vor.von, summe: vor.summe + g.summe, zahl: vor.zahl + g.zahl };
      }
      gruppen.push(g);
    });
    const labels = [];
    for (const g of gruppen) {
      for (let k = g.von; k < g.von + g.zahl; k++) labels[reihe[k].i] = g.summe / g.zahl + k * abstand;
    }
    return labels;
  }

  function drawChart(data) {
    const origin = 180 + (data.asc ?? 0);
    const segment = i => {
      const [a, b] = [origin - i * 30 - 30, origin - i * 30];
      const [x, y] = punkt((a + b) / 2, 264).split(" ");
      return `<path d="M${punkt(a, 311)}A311 311 0 0 1 ${punkt(b, 311)}L${punkt(b, 214)}A214 214 0 0 0 ${punkt(a, 214)}Z" fill="${elementFarbe[i % 4]}" stroke="var(--sumi)" stroke-width="4"/>
        <g transform="translate(${x} ${y}) scale(1.2) translate(-18 -18)"><path class="glyphe${i % 4 === 2 ? " dunkel" : ""}" d="${zodiac[i]}"/></g>`;
    };
    let striche = "";
    for (let i = 0; i < 360; i += 2) striche += `M${punkt(origin - i, 207)}L${punkt(origin - i, i % 10 === 0 ? 197 : 202)}`;

    const angles = data.points.map(p => origin - p.longitude);
    const labels = auseinander(angles);
    const names = tr(["So", "Mo", "Me", "Ve", "Ma", "Ju", "Sa", "Ur", "Ne", "Pl"], ["Со", "Лу", "Ме", "Ве", "Ма", "Юп", "Са", "Ур", "Не", "Пл"]);
    const planeten = angles.map((angle, i) => {
      const [x, y] = polar(labels[i], 169);
      return `<g class="planet" style="--i:${i};--x:${(-x).toFixed(1)}px;--y:${(-y).toFixed(1)}px">
        <path d="M${punkt(angle, 136)}L${punkt(labels[i], 169)}" stroke="var(--nagisa)" stroke-width="1.2"/>
        <circle cx="${punkt(angle, 136).split(" ")[0]}" cy="${punkt(angle, 136).split(" ")[1]}" r="4.5" fill="var(--washi)"/>
        <circle cx="${(x + 360).toFixed(1)}" cy="${(y + 360).toFixed(1)}" r="${i < 2 ? 20 : 17.5}" fill="var(${planetFarbe[i][0]})" stroke="var(--washi)" stroke-width="1.6"/>
        <text x="${(x + 360).toFixed(1)}" y="${(y + 366).toFixed(1)}" fill="var(${planetFarbe[i][1]})">${names[i]}</text></g>`;
    }).join("");
    const aspekte = data.aspects.map(({ i, j, angle }, n) =>
      `<path class="aspekt" pathLength="1" style="--i:${n}" d="M${punkt(angles[i], 136)}L${punkt(angles[j], 136)}" stroke="${aspektFarbe[angle]}"/>`).join("");
    const horizont = data.asc === null ? "" : `<path d="M150 360H570V570H150Z" fill="var(--sumi)" opacity=".42"/>
      <path class="aspekt" pathLength="1" style="--i:0" d="M155 360H565" stroke="var(--nagisa)"/><path d="M174 353L157 360L174 367" fill="none" stroke="var(--washi)" stroke-width="2.6"/>`;

    document.getElementById("chart").innerHTML = `<defs>
        <linearGradient id="kt-himmel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--umi-tief)"/><stop offset=".45" stop-color="var(--umi-tief)"/><stop offset=".8" stop-color="var(--umi)"/></linearGradient>
        <clipPath id="kt-fenster"><circle cx="360" cy="360" r="208"/></clipPath>
        <clipPath id="kt-l"><rect x="145" y="145" width="215.5" height="430"/></clipPath><clipPath id="kt-r"><rect x="360" y="145" width="215" height="430"/></clipPath>
      </defs>
      <circle cx="360" cy="360" r="318" class="scheibe"/>
      <g id="kt-ring">${zodiac.map((_, i) => segment(i)).join("")}</g>
      <circle cx="360" cy="360" r="214" class="scheibe"/>
      <g clip-path="url(#kt-fenster)">
        <circle cx="360" cy="360" r="208" fill="var(--umi-tief)"/>${horizont}
        <path d="${striche}" stroke="var(--nagisa)" stroke-width="1.1"/>
        <circle cx="360" cy="360" r="136" fill="none" stroke="var(--nagisa)" stroke-width="1"/>
        <g fill="none" stroke-width="1.8">${aspekte}</g>
        ${planeten}
        <g id="kt-tueren" hidden></g>
      </g>
      <circle cx="360" cy="360" r="208" class="rahmen"/>`;
  }

  // Das geschlossene Mondfenster vor der Geburtskarte, mit Platz für die Jahreszahl.
  function doors() {
    const himmel = nachthimmel("kt-himmel");
    const element = document.getElementById("kt-tueren");
    element.removeAttribute("hidden");
    element.innerHTML = `<g class="tuer links"><g clip-path="url(#kt-l)">${himmel}<path class="kante" d="M359 145V575"/></g></g>
      <g class="tuer rechts"><g clip-path="url(#kt-r)">${himmel}<path class="kante" d="M361 145V575"/></g></g>
      <g id="kt-zahl"><circle cx="360" cy="340" r="98" fill="var(--karashi)"/><text id="kt-jahr" x="360" y="358"></text><text id="kt-tag" x="360" y="390"></text></g>`;
    return element;
  }

  return { init, rename, retell: erzaehle, close: schliesse, drawChart, doors };
})();
