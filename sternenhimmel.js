"use strict";

// Der echte Himmel über dem Geburtsort: Sterne, Milchstraße, Planeten und Mond, wie sie an diesem Tag standen.
// Blick zum Himmelsäquator: auf der Nordhalbkugel nach Süden, auf der Südhalbkugel nach Norden. Der Horizont liegt auf der Bergkante.
const Sternenhimmel = (() => {
  const element = id => document.getElementById(id);
  const grad = Math.PI / 180;
  const leinwand = element("sterne");
  const stift = leinwand.getContext("2d");
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)");
  const HEIMAT = { lat: 51.2, lon: 10.4, zone: "Europe/Berlin" };
  const [HORIZONT, WEITE] = [700, 640];
  const PLANETEN = [["Mercury", "Merkur", "Меркурий", "--nagisa"], ["Venus", "Venus", "Венера", "--washi"], ["Mars", "Mars", "Марс", "--kohaku"],
    ["Jupiter", "Jupiter", "Юпитер", "--nagisa"], ["Saturn", "Saturn", "Сатурн", "--karashi"]];

  const richtung = (ra, de) => [Math.cos(de * grad) * Math.cos(ra * 15 * grad), Math.cos(de * grad) * Math.sin(ra * 15 * grad), Math.sin(de * grad)];
  const einheit = v => { const l = Math.hypot(...v); return v.map(n => n / l); };
  const mische = (a, b, p) => einheit(a.map((n, i) => n + (b[i] - n) * p));
  const drehe = (m, [x, y, z]) => [m[0][0] * x + m[1][0] * y + m[2][0] * z, m[0][1] * x + m[1][1] * y + m[2][1] * z, m[0][2] * x + m[1][2] * y + m[2][2] * z];

  /* ---------- Feststehendes: Sterne, Linien, Milchstraße, Tierkreisbahn ---------- */
  const sterne = [];
  const bilder = Object.entries(Sternbilder).map(([kuerzel, { de, ru, s, linien = [] }]) => {
    for (const [ra, dek, hell, rot] of Object.values(s)) sterne.push({ v: richtung(ra, dek), hell, rot });
    const ort = name => {
      const [bild, stern] = name.includes(":") ? name.split(":") : [kuerzel, name];
      return richtung(...Sternbilder[bild].s[stern]);
    };
    const mitte = Object.values(s).reduce((summe, [ra, dek]) => richtung(ra, dek).map((n, i) => n + summe[i]), [0, 0, 0]);
    return { de, ru, mitte: einheit(mitte), sterne: Object.values(s).map(([ra, dek]) => richtung(ra, dek)), linien: linien.map(zug => zug.split(" ").map(ort)) };
  });
  const galaxie = Astronomy.Rotation_GAL_EQJ().rot;
  const milch = (laenge, breite) => drehe(galaxie, richtung(laenge / 15, breite));
  // Alle weiteren sichtbaren Sterne aus dem Katalog in vier Stufen: Grenze der Helligkeit, Deckkraft
  const STUFEN = [[3.5, 1], [4.5, .85], [5.3, .62], [9, .42]].map(([bis, deckkraft]) => ({ bis, deckkraft, sterne: [] }));
  for (let i = 0; i < STERNKATALOG.length; i += 3) {
    const hell = STERNKATALOG[i + 2] / 10;
    STUFEN.find(stufe => hell <= stufe.bis).sterne.push({ v: richtung(STERNKATALOG[i] / 1500, STERNKATALOG[i + 1] / 100), r: Math.max(.5, 3.3 - .56 * hell) });
  }
  // Drei Lagen wie Farbplatten übereinander, zum Schützen hin breiter
  const band = [1, .66, .36].map((anteil, lage) => Array.from({ length: 121 }, (_, i) => {
    const l = i * 3;
    const breite = (8 + 5 * Math.exp(-((((l + 180) % 360 - 180) / 45) ** 2)) + 1.6 * Math.sin(l * .19 + lage) + 1.1 * Math.sin(l * .47 + lage * 2)) * anteil;
    const versatz = 1.2 * Math.sin(l * .11 + 1);
    return [milch(l, versatz + breite), milch(l, versatz - breite)];
  }));
  const schiefe = 23.44;
  const tierkreis = Array.from({ length: 181 }, (_, i) => {
    const l = i * 2 * grad;
    return [Math.cos(l), Math.sin(l) * Math.cos(schiefe * grad), Math.sin(l) * Math.sin(schiefe * grad)];
  });

  /* ---------- Himmel für einen Zeitpunkt ---------- */
  function lage(instant, ort) {
    const zeit = Astronomy.MakeTime(new Date(instant));
    const beobachter = new Astronomy.Observer(ort.lat, ort.lon, 0);
    const vektor = koerper => { const v = Astronomy.GeoVector(koerper, zeit, true); return einheit([v.x, v.y, v.z]); };
    const praezession = Astronomy.Rotation_EQJ_EQD(zeit).rot;
    return {
      praezession, lat: ort.lat,
      sternzeit: (Astronomy.SiderealTime(zeit) * 15 + ort.lon) % 360,
      sonne: vektor("Sun"), mond: vektor("Moon"), beleuchtet: Astronomy.Illumination("Moon", zeit).phase_fraction,
      planeten: PLANETEN.map(([koerper]) => ({ v: vektor(koerper), hell: Astronomy.Illumination(koerper, zeit).mag }))
    };
  }
  const sonnenhoehe = (instant, ort) => {
    const beobachter = new Astronomy.Observer(ort.lat, ort.lon, 0);
    const zeit = new Date(instant);
    const sonne = Astronomy.Equator("Sun", zeit, beobachter, true, true);
    return Astronomy.Horizon(zeit, beobachter, sonne.ra, sonne.dec).altitude;
  };
  // Die Geburtszeit, wenn es da dunkel war, sonst der Abend desselben Tages
  function nachtstunde(tag, uhrzeit, ort) {
    const versuche = [uhrzeit, 22 * 60, 23 * 60].filter(m => m !== undefined).map(m => tag + m * 60000);
    for (const wand of versuche) {
      const instant = Sky.instants(wand, ort.zone)[0];
      if (instant !== undefined && sonnenhoehe(instant, ort) < -6) return [wand, instant];
    }
    const wand = versuche.at(-1);
    return [wand, Sky.instants(wand, ort.zone)[0] ?? wand];
  }

  // Tag und Sternzeit zu Horizontrichtungen: vorn, rechts, oben
  function blick({ sternzeit, lat, praezession, nachSueden }, zusatz = 0) {
    const [s, b] = [(sternzeit + zusatz) * grad, lat * grad];
    const seite = lat < 0 && !nachSueden ? -1 : 1;
    const oben = [Math.cos(b) * Math.cos(s), Math.cos(b) * Math.sin(s), Math.sin(b)];
    const sued = [Math.sin(b) * Math.cos(s), Math.sin(b) * Math.sin(s), -Math.cos(b)].map(n => n * seite);
    const west = [Math.sin(s), -Math.cos(s), 0].map(n => n * seite);
    // gleich in J2000 umrechnen, dann genügt je Stern eine Multiplikation
    const zurueck = v => praezession.map(zeile => zeile[0] * v[0] + zeile[1] * v[1] + zeile[2] * v[2]);
    return [sued, west, oben].map(zurueck);
  }
  const punkt = ([f, r, o], v) => {
    const vorn = f[0] * v[0] + f[1] * v[1] + f[2] * v[2];
    if (vorn < -.6) return null;
    const hoch = o[0] * v[0] + o[1] * v[1] + o[2] * v[2];
    const k = WEITE / (1 + vorn);
    return [800 + k * (r[0] * v[0] + r[1] * v[1] + r[2] * v[2]), HORIZONT - k * hoch, hoch];
  };

  /* ---------- Zeichnen ---------- */
  let farben = {};
  let masse = { breite: 0, hoehe: 0, s: 1 };
  function vermesse() {
    const [breite, hoehe] = [leinwand.clientWidth, leinwand.clientHeight];
    const dichte = Math.min(devicePixelRatio || 1, 2);
    if (!breite) return;
    leinwand.width = Math.round(breite * dichte);
    leinwand.height = Math.round(hoehe * dichte);
    masse = { breite, hoehe, dichte, s: Math.max(breite / 1600, hoehe / 900) };
    const stil = getComputedStyle(document.documentElement);
    farben = Object.fromEntries(["--washi", "--kiri", "--nagisa", "--karashi", "--kohaku", "--n2"].map(f => [f, stil.getPropertyValue(f).trim()]));
    farben.schrift = stil.getPropertyValue("--serif");
  }
  const amSchirm = (x, y) => [masse.breite / 2 + (x - 800) * masse.s, masse.hoehe + (y - 900) * masse.s];
  // Hinter Schriftzug und Menü wirken Sterne wie Satzzeichen, hinter Kasten und Rad wären Namen abgeschnitten.
  function hindernisse(auswahl) {
    return [...document.querySelectorAll(auswahl)].map(e => e.getBoundingClientRect()).filter(r => r.width);
  }
  const trifft = (liste, x, y, b = 0, h = 0) => liste.some(r => x + b > r.left - 5 && x - b < r.right + 5 && y + h > r.top - 5 && y - h < r.bottom + 5);

  function zacken(x, y, r) {
    stift.moveTo(x, y - r);
    stift.quadraticCurveTo(x + r * .1, y - r * .1, x + r, y);
    stift.quadraticCurveTo(x + r * .1, y + r * .1, x, y + r);
    stift.quadraticCurveTo(x - r * .1, y + r * .1, x - r, y);
    stift.quadraticCurveTo(x - r * .1, y - r * .1, x, y - r);
  }
  const kreis = (x, y, r) => { stift.moveTo(x + r, y); stift.arc(x, y, r, 0, 7); };
  const klar = hoch => Math.min(1, Math.max(0, hoch * 6)); // Dunst am Horizont

  const MONDRADIUS = 17;
  function mondbild(achsen, { mond, sonne, beleuchtet }, p) {
    const zur = punkt(achsen, mische(mond, sonne, .02)) ?? p; // Die helle Seite zeigt zur Sonne.
    const r = MONDRADIUS;
    stift.save();
    stift.translate(p[0], p[1]);
    stift.rotate(Math.atan2(zur[1] - p[1], zur[0] - p[0]));
    stift.fillStyle = farben["--n2"];
    stift.beginPath(); kreis(0, 0, r); stift.fill();
    stift.globalAlpha = .45; stift.strokeStyle = farben["--washi"]; stift.lineWidth = 1; stift.stroke(); stift.globalAlpha = 1;
    stift.fillStyle = farben["--washi"];
    stift.beginPath();
    stift.arc(0, 0, r, -Math.PI / 2, Math.PI / 2);
    stift.ellipse(0, 0, r * Math.abs(1 - 2 * beleuchtet), r, 0, Math.PI / 2, -Math.PI / 2, beleuchtet < .5);
    stift.fill();
    stift.restore();
  }

  // frei: Kreise [x, y, r], hinter denen kein Stern stehen darf (Sonne und Mond der Zeitreise)
  function zeichne(himmel, zusatz = 0, frei = null) {
    if (!masse.breite) return;
    const { breite, hoehe, dichte, s } = masse;
    const achsen = blick(himmel, zusatz);
    const ort = v => punkt(achsen, v);
    const amMond = frei ? null : ort(himmel.mond);
    const mondort = amMond?.[2] > 0 ? amMond : null;
    const kopf = hindernisse("header .brand, header nav > *, .preferences");
    const sperre = frei ? hindernisse("#horoskop .wheel, #reise-weiter") : hindernisse((document.body.classList.contains("himmelblick") ? "" : "#orakel > div:first-child, #art, #sternblatt, ") + "header .brand, header nav > *, .preferences");
    const rand = breite / 2 / s + 12;
    const sichtbar = p => p && p[2] > 0 && Math.abs(p[0] - 800) < rand && p[1] > -20
      && !(mondort && Math.hypot(p[0] - mondort[0], p[1] - mondort[1]) < MONDRADIUS + 4 && p !== mondort)
      && !(frei ? frei.some(([x, y, r]) => Math.hypot(p[0] - x, p[1] - y) < r) : trifft(kopf, ...amSchirm(p[0], p[1])));
    stift.setTransform(1, 0, 0, 1, 0, 0);
    stift.clearRect(0, 0, leinwand.width, leinwand.height);
    stift.setTransform(s * dichte, 0, 0, s * dichte, (breite / 2 - 800 * s) * dichte, (hoehe - 900 * s) * dichte);
    stift.lineJoin = stift.lineCap = "round";

    stift.fillStyle = farben["--kiri"];
    stift.globalAlpha = .075;
    for (const lage of band) {
      stift.beginPath();
      for (let i = 1; i < lage.length; i++) {
        const ecken = [lage[i - 1][0], lage[i][0], lage[i][1], lage[i - 1][1]].map(ort);
        if (ecken.some(e => !e) || ecken.every(e => e[2] < -.2)) continue;
        ecken.forEach(([x, y], k) => k ? stift.lineTo(x, y) : stift.moveTo(x, y));
        stift.closePath();
      }
      stift.fill("nonzero");
    }

    stift.fillStyle = farben["--washi"];
    for (const { bis, deckkraft, sterne } of STUFEN) {
      // Solange sich der Himmel schnell dreht, fehlen die schwächsten Sterne. Das hält die Zeitreise flüssig.
      const anteil = bis > 6 ? Math.max(0, 1 - Math.abs(zusatz) / 60) : 1;
      if (!anteil) continue;
      stift.globalAlpha = deckkraft * anteil;
      stift.beginPath();
      for (const { v, r } of sterne) {
        const p = ort(v);
        if (!sichtbar(p) || p[2] < .05) continue;
        if (r > .8) kreis(p[0], p[1], r);
        else stift.rect(p[0] - r, p[1] - r, 2 * r, 2 * r); // so klein, dass man die Ecken nicht sieht
      }
      stift.fill();
    }

    const zug = liste => {
      let offen = false;
      for (const v of liste) {
        const p = ort(v);
        if (!p || p[2] < -.05) { offen = false; continue; }
        offen ? stift.lineTo(p[0], p[1]) : stift.moveTo(p[0], p[1]);
        offen = true;
      }
    };
    stift.globalAlpha = .55;
    stift.strokeStyle = farben["--karashi"];
    stift.lineWidth = 1.5;
    stift.setLineDash([.1, 8]);
    stift.beginPath(); zug(tierkreis); stift.stroke();
    stift.setLineDash([]);
    stift.globalAlpha = .38;
    stift.strokeStyle = farben["--washi"];
    stift.lineWidth = 1.2;
    stift.beginPath();
    for (const bild of bilder) bild.linien.forEach(zug);
    stift.stroke();

    const helle = [];
    for (const stern of sterne) {
      const p = ort(stern.v);
      if (!sichtbar(p)) continue;
      stift.globalAlpha = klar(p[2]);
      stift.fillStyle = farben[stern.rot && stern.hell < 2.6 ? "--karashi" : "--washi"];
      const r = Math.max(1, 3.5 - .6 * Math.max(0, stern.hell));
      stift.beginPath();
      kreis(p[0], p[1], r);
      if (stern.hell < 2.3) { zacken(p[0], p[1], r * 3); helle.push([stern.hell, p, stift.fillStyle]); }
      stift.fill();
    }

    const schilder = []; // [Text, x, mögliche Höhen, hervorgehoben]
    himmel.planeten.forEach((planet, i) => {
      const p = ort(planet.v);
      if (!sichtbar(p)) return;
      const r = Math.min(6.5, Math.max(3.2, 4.6 - .5 * planet.hell));
      stift.globalAlpha = klar(p[2]);
      stift.fillStyle = farben[PLANETEN[i][3]];
      stift.beginPath(); kreis(p[0], p[1], r); stift.fill();
      stift.strokeStyle = farben["--karashi"]; stift.lineWidth = 1.3;
      stift.beginPath(); kreis(p[0], p[1], r + 4); stift.stroke();
      schilder.push([tr(PLANETEN[i][1], PLANETEN[i][2]), p[0], [p[1] + r + 19, p[1] - r - 10], true]);
    });
    stift.globalAlpha = 1;
    if (!frei && mondort) {
      mondbild(achsen, himmel, mondort);
      schilder.push([tr("Mond", "Луна"), mondort[0], [mondort[1] + MONDRADIUS + 17, mondort[1] - MONDRADIUS - 8], true]);
    }
    if (!zusatz) beschrifteBilder(ort, schilder, sperre, mondort);
    stift.globalAlpha = 1;
    if (!zusatz && !frei) funkle(helle, sperre);
  }

  function beschrifteBilder(ort, schilder, sperre, mondort) {
    const hindern = mondort ? [[mondort[0], mondort[1], MONDRADIUS]] : [];
    for (const [, x, [y]] of schilder) hindern.push([x, y - 20, 6]);
    for (const bild of bilder) {
      const punkte = bild.sterne.map(ort).filter(p => p && p[2] > 0);
      punkte.forEach(([x, y]) => hindern.push([x, y, 4]));
      for (const zug of bild.linien) zug.slice(1).forEach((v, i) => {
        const [a, b] = [ort(zug[i]), ort(v)];
        if (!a || !b) return;
        const teile = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 9);
        for (let k = 1; k < teile; k++) hindern.push([a[0] + (b[0] - a[0]) * k / teile, a[1] + (b[1] - a[1]) * k / teile, 1]);
      });
      const p = bild.de && ort(bild.mitte);
      if (!p || p[2] < .1 || punkte.length < bild.sterne.length * .6) continue;
      const hoehen = punkte.map(q => q[1]);
      const [oben, unten] = [Math.min(...hoehen), Math.max(...hoehen)];
      schilder.push([tr(bild.de, bild.ru), p[0], [p[1] + 5, p[1] - 13, p[1] + 23, unten + 20, oben - 12], false]);
    }
    const { breite, s } = masse;
    const belegt = [];
    stift.textAlign = "center";
    for (const [text, x, hoehen, hell] of schilder) {
      const b = text.length * 3.7;
      const stoerung = y => {
        const [u, v] = amSchirm(x, y - 4);
        if (u - b * s < 6 || u + b * s > breite - 6 || v < 12 || y > HORIZONT - 45 || trifft(sperre, u, v, b * s, 9)) return Infinity;
        if (belegt.some(([p, q, w]) => Math.abs(p - x) < b + w && Math.abs(q - y) < 18)) return Infinity;
        return hindern.filter(([p, q, r]) => Math.abs(p - x) < b + 3 + r && Math.abs(q - y + 4) < 8 + r).length;
      };
      const wahl = hoehen.map(y => [stoerung(y), y]).sort((a, c) => a[0] - c[0])[0];
      if (wahl[0] > (hell ? 1e6 : 2)) continue;
      belegt.push([x, wahl[1], b]);
      stift.font = `italic ${hell ? 600 : 400} ${hell ? 14 : 13}px ${farben.schrift}`;
      stift.strokeStyle = farben["--n2"];
      stift.lineWidth = 3;
      stift.globalAlpha = hell ? .7 : .25;
      stift.strokeText(text, x, wahl[1]);
      stift.globalAlpha = hell ? 1 : .66;
      stift.fillStyle = farben[hell ? "--karashi" : "--washi"];
      stift.fillText(text, x, wahl[1]);
    }
  }

  // Die hellsten freien Sterne funkeln.
  function funkle(helle, sperre) {
    const plaetze = helle.sort((a, b) => a[0] - b[0]).map(([hell, p, farbe]) => [hell, amSchirm(p[0], p[1]), farbe]).filter(([, [x, y]]) => !trifft(sperre, x, y));
    element("funkeln").querySelectorAll("svg").forEach((bild, i) => {
      const platz = plaetze[i];
      bild.style.display = platz ? "" : "none";
      if (!platz) return;
      const g = (26 - 4 * Math.max(0, platz[0])) * masse.s;
      Object.assign(bild.style, { left: `${platz[1][0] - g / 2}px`, top: `${platz[1][1] - g / 2}px`, width: `${g}px`, height: `${g}px`, fill: platz[2] });
    });
  }

  /* ---------- Steuerung ---------- */
  let jetzt = null;
  let lauf = 0;
  let schluessel = "";
  let angaben = null;

  function fahre(ziel) {
    cancelAnimationFrame(lauf);
    const von = jetzt;
    const still = !von || ruhig.matches || document.hidden || !leinwand.clientWidth;
    element("funkeln").classList.toggle("dreht", !still);
    if (still) { jetzt = ziel; zeichne(jetzt); return; }
    // Zurück in der Zeit: Der Himmel dreht sich rückwärts, mindestens eine halbe Umdrehung.
    let weg = ((ziel.sternzeit - von.sternzeit) % 360 + 360) % 360 - 360;
    if (weg > -180) weg -= 360;
    let beginn;
    lauf = requestAnimationFrame(function schritt(zeit) {
      beginn ??= zeit;
      const t = Math.min(1, (zeit - beginn) / 2200);
      const p = t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      jetzt = t === 1 ? ziel : {
        ...ziel, lat: von.lat * ziel.lat < 0 ? ziel.lat : von.lat + (ziel.lat - von.lat) * p, sternzeit: ziel.sternzeit - weg * (1 - p),
        mond: mische(von.mond, ziel.mond, p), sonne: mische(von.sonne, ziel.sonne, p), beleuchtet: von.beleuchtet + (ziel.beleuchtet - von.beleuchtet) * p,
        planeten: ziel.planeten.map((planet, i) => ({ v: mische(von.planeten[i].v, planet.v, p), hell: planet.hell }))
      };
      zeichne(jetzt, t === 1 ? 0 : 1e-9);
      if (t < 1) lauf = requestAnimationFrame(schritt);
      else element("funkeln").classList.remove("dreht");
    });
  }

  // tag: Kalendertag als UTC-Zeitstempel, uhrzeit in Minuten; beides und der Ort dürfen fehlen.
  function zeige(tag, uhrzeit, ort) {
    const neu = [tag, uhrzeit, ort?.lat, ort?.lon].join();
    if (neu !== schluessel || !jetzt) {
      schluessel = neu;
      const heute = new Date();
      const wo = ort ?? HEIMAT;
      const [wand, instant] = nachtstunde(tag ?? Date.UTC(heute.getFullYear(), heute.getMonth(), heute.getDate()), tag === undefined ? undefined : uhrzeit, wo);
      angaben = { wand, ort, heute: tag === undefined, nord: wo.lat >= 0 };
      fahre(lage(instant, wo));
    }
    beschrifte();
  }
  function beschrifte() {
    schaue(document.body.classList.contains("himmelblick"));
    const { wand, ort, heute, nord } = angaben;
    const form = o => new Intl.DateTimeFormat(language, { timeZone: "UTC", ...o }).format(wand);
    const datum = heute ? tr("heute", "сегодня") : form({ day: "numeric", month: "long", year: "numeric" });
    element("himmelstext").textContent = [
      tr("Sternenhimmel", "Звёздное небо"), ort ? ort.name : tr("Deutschland", "Германия"),
      `${datum}, ${form({ hour: "2-digit", minute: "2-digit" })}${tr(" Uhr", "")}`,
      nord ? tr("Blick nach Süden", "вид на юг") : tr("Blick nach Norden", "вид на север")
    ].join("\u00a0· ");
  }

  // Für die Zeitreise: der Himmel im Augenblick der Geburt, um rest Grad vorgedreht. Osten liegt wie in der Karte immer links.
  let geburt = null;
  function reise(data) { cancelAnimationFrame(lauf); vermesse(); geburt = { ...lage(data.instant, data.place), nachSueden: true }; }
  function reisebild(rest, dunkel, frei) {
    leinwand.style.opacity = dunkel;
    if (dunkel > .02) zeichne(geburt, rest, frei);
  }
  function reiseende() { leinwand.style.opacity = ""; geburt = null; }

  let bestellt = 0;
  function erneuere() {
    cancelAnimationFrame(bestellt);
    bestellt = requestAnimationFrame(() => {
      if (geburt || !jetzt || !leinwand.clientWidth) return;
      vermesse();
      zeichne(jetzt);
    });
  }
  // Kasten und Rad treten zur Seite, damit der ganze Himmel zu sehen ist.
  const knopf = element("himmel-auf");
  function schaue(offen) {
    document.body.classList.toggle("himmelblick", offen);
    knopf.setAttribute("aria-pressed", offen);
    knopf.textContent = offen ? tr("Zurück zur Eingabe", "Назад к данным") : tr("Himmel ganz ansehen", "Показать всё небо");
    erneuere();
  }
  knopf.addEventListener("click", () => schaue(!document.body.classList.contains("himmelblick")));
  addEventListener("keydown", event => { if (event.key === "Escape" && document.body.classList.contains("himmelblick")) schaue(false); });
  new ResizeObserver(erneuere).observe(leinwand);
  new ResizeObserver(erneuere).observe(element("orakel"));
  addEventListener("scroll", erneuere, { passive: true });
  new MutationObserver(erneuere).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "lang"] });
  vermesse();

  return { zeige, reise, reisebild, reiseende };
})();
