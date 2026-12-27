"use strict";

// Zeitreise zur Geburt: Die Jahre laufen zurück, Sonne und Mond ziehen über die Landschaft und bleiben dort stehen,
// wo sie bei der Geburt standen. Dann öffnet sich das Mondfenster, die Planeten gehen auf, und die Karte nimmt ihren Platz ein.
const Reise = (() => {
  const RUECKLAUF = 2600;
  const element = id => document.getElementById(id);
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)");
  let laeuft = false;
  let uhren = [];
  let bild = 0;
  let danach = null;
  let rad;

  function sterne() {
    const feld = element("nachtsterne");
    if (feld.childElementCount) return;
    let saat = 5417;
    const zufall = () => (saat = saat * 16807 % 2147483647) / 2147483647;
    feld.innerHTML = Array.from({ length: 120 }, () =>
      `<circle cx="${(zufall() * 1600).toFixed(0)}" cy="${(zufall() * 620).toFixed(0)}" r="${(1.2 + zufall() ** 3 * 3).toFixed(1)}"/>`).join("");
  }

  function start(data, fertig) {
    stop();
    if (ruhig.matches || document.hidden) return fertig();
    laeuft = true;
    danach = fertig;
    sterne();
    document.body.classList.add("reise");
    rad = element("chart").parentElement;
    rad.classList.add("baut");
    Wheel.doors();

    // Das Rad steht während der Reise groß in der Mitte und fliegt am Ende an seinen Platz auf der Seite.
    const [breite, hoehe] = [document.documentElement.clientWidth, window.innerHeight];
    const mitteY = hoehe * .58;
    const groesse = Math.min(breite * .9, hoehe * .64);
    const platz = rad.getBoundingClientRect();
    rad.style.transform = `translate(${breite / 2 - platz.left - platz.width / 2}px, ${mitteY - platz.top - platz.height / 2}px) scale(${groesse / platz.width})`;

    // Bahn von Sonne und Mond, umgerechnet in die Einheiten der Landschaft (1600 × 900, unten bündig, beschnitten).
    const massstab = Math.max(breite / 1600, hoehe / 900);
    const kopf = document.querySelector("header").offsetHeight;
    const klein = Math.min(1, .45 + breite / 1600);
    const bahnX = Math.min(Math.max(groesse / 2 + 80, Math.min(breite * .4, groesse * .95)), breite / 2 - 66 * klein * massstab) / massstab;
    const bodenY = 665; // Hügelkante: Was unter dem Horizont steht, verschwindet dahinter.
    const bahnY = bodenY - (900 - (hoehe - kopf - 10) / massstab) - 62;
    const ort = winkel => [800 + Math.cos(winkel * Math.PI / 180) * bahnX, bodenY + Math.sin(winkel * Math.PI / 180) * bahnY];

    // Winkel wie in der Karte: links geht auf, oben steht hoch, rechts geht unter. Ohne Uhrzeit steht die Sonne im Mittag.
    const [sonne, mond] = data.points.map(p => p.longitude);
    const ursprung = data.asc === null ? 270 + sonne : 180 + data.asc;
    const geburt = new Date(data.wall);
    const [vonJahr, bisJahr] = [new Date().getFullYear(), geburt.getUTCFullYear()];
    const ring = element("kt-ring");
    const jahr = element("kt-jahr");
    element("kt-tag").textContent = new Intl.DateTimeFormat(language, { timeZone: "UTC", day: "numeric", month: "long" }).format(geburt);

    function zeichne(p) {
      const rest = (1 - p) * 360;
      const s = ursprung - sonne + rest * 5;
      element("ls-sonne").setAttribute("transform", `translate(${ort(s)}) scale(${klein})`);
      element("ls-mond").setAttribute("transform", `translate(${ort(ursprung - mond + rest * 5)}) scale(${klein})`);
      const dunkel = Math.min(1, Math.max(0, .5 + Math.sin(s * Math.PI / 180) * 2.2));
      element("nacht").style.opacity = dunkel;
      element("nacht-land").style.opacity = dunkel * .45;
      ring.setAttribute("transform", `rotate(${rest * 2} 360 360)`);
      jahr.textContent = Math.round(vonJahr + (bisJahr - vonJahr) * p);
    }

    let beginn;
    zeichne(0);
    bild = requestAnimationFrame(function schritt(jetzt) {
      beginn ??= jetzt + 250;
      const t = Math.min(1, Math.max(0, (jetzt - beginn) / RUECKLAUF));
      zeichne(t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
      if (t < 1) bild = requestAnimationFrame(schritt);
    });

    const ab = RUECKLAUF + 300;
    const plan = (zeit, tun) => uhren.push(setTimeout(tun, ab + zeit));
    plan(0, () => { cancelAnimationFrame(bild); zeichne(1); rad.classList.add("angekommen"); });
    plan(850, () => rad.classList.add("offen"));
    plan(1350, () => rad.classList.add("aufgang"));
    plan(3050, () => rad.classList.add("linien"));
    plan(4000, () => {
      document.body.classList.add("landet");
      rad.style.transition = "transform .95s cubic-bezier(.5, 0, .15, 1)";
      rad.style.transform = "none";
    });
    plan(5000, stop);
    element("reise-weiter").focus({ preventScroll: true });
  }

  function stop() {
    if (!laeuft) return;
    laeuft = false;
    cancelAnimationFrame(bild);
    uhren.forEach(clearTimeout);
    uhren = [];
    document.body.classList.remove("reise", "landet");
    rad.classList.remove("baut", "angekommen", "offen", "aufgang", "linien");
    rad.style.transform = rad.style.transition = "";
    element("kt-ring").removeAttribute("transform");
    element("kt-tueren").setAttribute("hidden", "");
    element("kt-tueren").replaceChildren();
    const fertig = danach;
    danach = null;
    fertig?.();
  }

  element("reise-weiter").addEventListener("click", stop);
  return { start, stop, skip: stop };
})();
