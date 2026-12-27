"use strict";

// Liest Datum und Uhrzeit so, wie Menschen sie tippen: 24.12.1990, 24.12.90, 241290, 24/12/1990, 1990-12-24; 13:30, 1330, 930, 9 Uhr.
const Eingabe = (() => {
  const zwei = n => String(n).padStart(2, "0");

  // Setzt beim Tippen Punkte oder Doppelpunkte. "99" kann kein Tag und kein Monat sein, also gehört nur die erste Ziffer dazu.
  function gliedere(text, trenner) {
    const grenzen = trenner === "." ? [31, 12] : [24];
    const teile = text.replace(/[^\d]+/g, trenner).split(trenner);
    for (let i = 0; i < grenzen.length; i++) {
      const teil = teile[i];
      if (!teil || teil.length < 3) continue;
      const breite = Number(teil.slice(0, 2)) > grenzen[i] ? 1 : 2;
      teile.splice(i, 1, teil.slice(0, breite), teil.slice(breite));
    }
    return teile.slice(0, grenzen.length + 1).join(trenner);
  }

  // Gibt den Tag als UTC-Zeitstempel zurück oder null. Zweistellige Jahre: das jüngste Jahr, das nicht in der Zukunft liegt.
  function datum(text, heute = new Date()) {
    let teile = text.match(/\d+/g) ?? [];
    if (teile.length !== 3) {
      const ziffern = teile.join("");
      if (ziffern.length !== 6 && ziffern.length !== 8) return null;
      teile = [ziffern.slice(0, 2), ziffern.slice(2, 4), ziffern.slice(4)];
    }
    if (teile[0].length === 4) teile.reverse();
    if (teile[0].length > 2 || teile[1].length > 2 || ![2, 4].includes(teile[2].length)) return null;
    const [tag, monat] = teile.map(Number);
    let jahr = Number(teile[2]);
    const grenze = Date.UTC(heute.getFullYear(), heute.getMonth(), heute.getDate());
    if (teile[2].length === 2) {
      jahr += 2000;
      if (Date.UTC(jahr, monat - 1, tag) > grenze) jahr -= 100;
    }
    const stempel = Date.UTC(jahr, monat - 1, tag);
    const probe = new Date(stempel);
    if (jahr < 1900 || stempel > grenze || probe.getUTCDate() !== tag || probe.getUTCMonth() !== monat - 1) return NaN;
    return stempel;
  }

  function datumText(stempel) {
    const d = new Date(stempel);
    return `${zwei(d.getUTCDate())}.${zwei(d.getUTCMonth() + 1)}.${d.getUTCFullYear()}`;
  }

  // Gibt "HH:MM" zurück oder null. 24:00 bleibt erhalten, das Ende eines Zeitraums darf so heißen.
  function uhrzeit(text) {
    let teile = text.match(/\d+/g) ?? [];
    if (teile.length === 1 && teile[0].length > 2) {
      if (teile[0].length > 4) return null;
      teile = [teile[0].slice(0, -2), teile[0].slice(-2)];
    }
    if (teile.length < 1 || teile.length > 2 || teile.some(t => t.length > 2)) return null;
    const [stunde, minute = 0] = teile.map(Number);
    if (minute > 59 || stunde > 24 || (stunde === 24 && minute > 0)) return null;
    return `${zwei(stunde)}:${zwei(minute)}`;
  }

  return { gliedere, datum, datumText, uhrzeit };
})();
