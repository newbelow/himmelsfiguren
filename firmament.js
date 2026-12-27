"use strict";

// Die Landschaft hinter der Seite: Berge, Teilkreise um das Rad und das Funkeln der hellsten Sterne. Den Himmel zeichnet sternenhimmel.js.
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

  const vierzack = (x, y, r) => `M${x} ${y - r}Q${x + r * .1} ${y - r * .1} ${x + r} ${y}Q${x + r * .1} ${y + r * .1} ${x} ${y + r}Q${x - r * .1} ${y + r * .1} ${x - r} ${y}Q${x - r * .1} ${y - r * .1} ${x} ${y - r}Z`;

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

  /* ---------- Teilkreise um das Rad, wie an einem Astrolabium ---------- */
  function bahnen() {
    const kreis = (r, klasse) => `<circle class="${klasse}" cx="500" cy="500" r="${r}" pathLength="720"/>`;
    return `<svg viewBox="0 0 1000 1000"><defs><radialGradient id="schein"><stop offset=".6" stop-color="var(--schein)" stop-opacity=".55"/><stop offset="1" stop-color="var(--schein)" stop-opacity="0"/></radialGradient></defs>
      <circle cx="500" cy="500" r="800" fill="url(#schein)"/>${kreis(528, "bahn")}${kreis(546, "teilung")}${kreis(564, "bahn")}</svg>`;
  }

  element("berge").innerHTML = berge();
  element("bahnen").innerHTML = bahnen();
  element("funkeln").innerHTML = Array.from({ length: 8 }, (_, i) => `<svg viewBox="-10 -10 20 20" style="--i:${i}"><path d="${vierzack(0, 0, 10)}"/></svg>`).join("") + "<i></i>";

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
