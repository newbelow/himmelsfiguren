"use strict";

// Figuren der Sternzeichen als Holzschnitt. Jede Figur liegt in einem Feld von 400 × 400.
// Klassen: .strich = Tuschelinie, zieht sich zuerst. .farbe = Farbplatte, wird danach aufgedruckt.
// --n bestimmt die Reihenfolge der Farbplatten.
const Figuren = (() => {
  // Kornähre von (x, y) in Richtung winkel (0 = nach oben), Länge in Einheiten.
  function aehre(x, y, winkel, laenge, farbe, koerner = 6) {
    let teile = `<path d="M0 0Q3 ${-laenge * .5} 0 ${-laenge}" fill="none" stroke="${farbe}" stroke-width="2.2" stroke-linecap="round"/>`;
    for (let i = 0; i < koerner; i++) {
      const hoehe = -laenge + i * 7.4;
      for (const seite of [-1, 1]) {
        teile += `<path d="M0 ${hoehe + 7}Q${seite * 8} ${hoehe + 3} ${seite * 6.4} ${hoehe - 6}Q${seite * .6} ${hoehe - 2} 0 ${hoehe + 7}Z" fill="${farbe}"/>`;
        teile += `<path d="M${seite * 6} ${hoehe - 5}L${seite * 10.5} ${hoehe - 17}" stroke="${farbe}" stroke-width=".9" stroke-linecap="round"/>`;
      }
    }
    teile += `<path d="M0 ${-laenge + 3}Q-4.5 ${-laenge - 5} 0 ${-laenge - 13}Q4.5 ${-laenge - 5} 0 ${-laenge + 3}Z" fill="${farbe}"/>`;
    return `<g transform="translate(${x} ${y}) rotate(${winkel})">${teile}</g>`;
  }

  function zufall(saat) {
    return () => (saat = saat * 16807 % 2147483647) / 2147483647;
  }

  function kornfeld() {
    const r = zufall(421);
    let hinten = "", vorn = "";
    for (let i = 0; i < 30; i++) {
      const x = 6 + i * 13.4 + r() * 6;
      hinten += `<g class="halm" style="--d:${(-r() * 5).toFixed(2)}s;transform-origin:${x.toFixed(1)}px 372px">${aehre(x, 372, r() * 10 - 3, 44 + r() * 16, "var(--karashi-tief)", 4)}</g>`;
    }
    for (let i = 0; i < 21; i++) {
      const x = 4 + i * 19.5 + r() * 8;
      vorn += `<g class="halm" style="--d:${(-r() * 5).toFixed(2)}s;transform-origin:${x.toFixed(1)}px 412px">${aehre(x, 412, r() * 12 - 4, 48 + r() * 24, "var(--karashi)", 5)}</g>`;
    }
    return { hinten, vorn };
  }

  // Sternbild nach Rektaszension und Deklination, Spica sitzt an der Ähre.
  const spica = [246, 116];
  const sterne = { theta: [260, 96], gamma: [285, 81], delta: [273, 63], epsilon: [267, 36], eta: [305, 78], beta: [331, 70], zeta: [237, 78] };
  const linien = [["theta"], ["theta", "gamma"], ["gamma", "delta"], ["delta", "epsilon"], ["gamma", "eta"], ["eta", "beta"], ["zeta"]];

  function sternbild() {
    const strecken = linien.map((paar, i) => {
      const [a, b] = paar.length === 1 ? [spica, sterne[paar[0]]] : paar.map(name => sterne[name]);
      return `<path class="sternlinie" pathLength="1" style="--i:${i}" d="M${a}L${b}"/>`;
    }).join("");
    const punkte = Object.values(sterne).map(([x, y], i) => `<circle class="sternpunkt" style="--i:${i}" cx="${x}" cy="${y}" r="3"/>`).join("");
    return strecken + punkte;
  }

  function jungfrau() {
    const feld = kornfeld();
    const r = zufall(77);
    const spreu = Array.from({ length: 12 }, (_, i) =>
      `<g transform="translate(${(228 + r() * 34).toFixed(0)} ${(126 + r() * 44).toFixed(0)})"><path class="spreu" style="--i:${i};--x:${(60 + r() * 90).toFixed(0)}px;--y:${(-30 - r() * 90).toFixed(0)}px" d="M0 0q5-6 10 0q-5 4-10 0Z"/></g>`).join("");
    const maserung = Array.from({ length: 15 }, (_, i) => {
      const y = 12 + i * 15.5;
      return `<path d="M0 ${y}C90 ${y - 5 + r() * 10} 150 ${y - 6 + r() * 12} 220 ${y + r() * 6}S340 ${y - 6 + r() * 12} 400 ${y}"/>`;
    }).join("");

    return `
    <defs>
      <linearGradient id="jf-himmel" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="var(--umi-tief)"/><stop offset=".42" stop-color="var(--umi-tief)"/>
        <stop offset=".64" stop-color="var(--umi)"/><stop offset=".78" stop-color="var(--nagisa)"/>
      </linearGradient>
      <linearGradient id="jf-saum" x1="0" y1="0" x2="0" y2="1">
        <stop offset=".3" stop-color="var(--umi)"/><stop offset="1" stop-color="var(--umi-tief)"/>
      </linearGradient>
      <pattern id="jf-wellen" width="24" height="12" patternUnits="userSpaceOnUse">
        <g fill="none" stroke="var(--kiri)" stroke-width="1.1" opacity=".62">
          <path d="M0 12a12 12 0 0 1 24 0M4 12a8 8 0 0 1 16 0M8 12a4 4 0 0 1 8 0"/>
          <path d="M-12 6a12 12 0 0 1 24 0M-8 6a8 8 0 0 1 16 0M12 6a12 12 0 0 1 24 0M16 6a8 8 0 0 1 16 0" opacity="0"/>
        </g>
      </pattern>
      <pattern id="jf-raute" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(8)">
        <path d="M6.5 2L11 6.5L6.5 11L2 6.5Z" fill="none" stroke="var(--karashi)" stroke-width="1.3"/>
      </pattern>
    </defs>

    <rect width="400" height="400" fill="url(#jf-himmel)"/>
    <g fill="none" stroke="var(--washi)" stroke-width=".8" opacity=".13">${maserung}</g>

    <g class="farbe" style="--n:0"><circle cx="150" cy="134" r="95" fill="var(--karashi)"/></g>
    <g class="farbe nebel" style="--n:1" fill="var(--nagisa)">
      <path d="M-20 236H92a8 8 0 0 1 0 16H40a7 7 0 0 0 0 14H-20Z"/>
      <path d="M420 214H318a8 8 0 0 0 0 16H352a7 7 0 0 1 0 14H420Z"/>
    </g>
    <g class="farbe" style="--n:1">
      <path d="M0 292C40 262 70 270 104 282S190 300 236 270C270 248 300 246 330 262S380 282 400 272V400H0Z" fill="var(--matsu)"/>
      <path d="M0 318C60 300 120 312 190 316S330 296 400 312V400H0Z" fill="var(--kohaku)"/>
      <path d="M0 340C80 326 170 338 240 338S350 328 400 336V400H0Z" fill="var(--karashi-tief)"/>
    </g>
    <g class="farbe" style="--n:2">${feld.hinten}</g>
    <g class="sternbild">${sternbild()}</g>

    <g class="atmen">
      <!-- langes Haar hinten -->
      <g class="haar">
        <path class="farbe" style="--n:3" fill="var(--sumi)" d="M150 92C124 88 104 104 101 132C98 162 103 178 94 206C84 238 72 268 62 312C55 344 53 372 44 404L112 404C113 366 121 330 128 296C134 262 141 238 152 214C160 196 160 160 160 140Z"/>
        <g fill="none" stroke="var(--umi)" stroke-width="1.1" opacity=".55" class="farbe" style="--n:6">
          <path d="M112 128C107 166 113 188 102 218C90 254 76 296 66 392"/><path d="M121 122C115 166 122 192 111 224C98 262 86 310 78 396"/>
          <path d="M131 122C126 168 131 196 121 230C109 268 98 320 92 398"/><path d="M141 128C136 172 141 200 131 234C119 274 109 326 103 398"/>
        </g>
      </g>

      <!-- Gewand -->
      <path class="farbe" style="--n:4" fill="url(#jf-saum)" d="M150 194C132 200 122 214 116 236C104 282 92 340 84 408H276C268 360 252 318 232 288C226 262 220 238 208 220C201 209 192 201 180 195Z"/>
      <path class="farbe" style="--n:5" fill="url(#jf-wellen)" d="M150 194C132 200 122 214 116 236C104 282 92 340 84 408H276C268 360 252 318 232 288C226 262 220 238 208 220C201 209 192 201 180 195Z"/>
      <path class="strich" pathLength="1" d="M180 195C192 201 201 209 208 220C220 238 226 262 232 288C252 318 268 360 276 408"/>
      <path class="strich" pathLength="1" d="M190 306C196 340 196 372 190 406M218 304C232 336 240 368 242 406M158 306C156 340 150 376 140 406"/>

      <!-- Hals und Gesicht -->
      <g class="kopf">
        <path class="farbe" style="--n:3" fill="var(--washi)" d="M152 142L150 196C160 208 176 206 184 196C178 186 175 172 176 157Z"/>
        <path class="farbe" style="--n:3" fill="var(--washi)" d="M170 98C179 101 186 109 188 117C188.7 121 188.2 122.5 189 124.5C191 128 195 132 197 135C197.4 137.2 193.5 137.8 191.3 137.9C192.8 139.2 194.2 140.6 193.6 142.2C192.8 143.3 191.4 143.3 190.8 143.7C192.2 144.4 193.2 145.8 192.2 147.4C191.2 148.8 189.7 149.2 189.7 150.8C191 153.4 190.4 157 187 159C180 162 170 158 162 152L148 140L150 104Z"/>
        <path d="M191.3 138.3C192.8 139.4 194.2 140.6 193.6 142.2C192.8 143.3 191.4 143.3 190.8 143.7C192.2 144.4 193.2 145.8 192.2 147.4C190 147 187.5 145.5 186 143.5C188 142 189.8 140 191.3 138.3Z" class="farbe" style="--n:7" fill="var(--kohaku-tief)"/>
        <circle class="farbe" style="--n:7" cx="178" cy="138" r="6" fill="var(--kohaku)" opacity=".22"/>
        <path class="strich fein" pathLength="1" d="M170 98C179 101 186 109 188 117C188.7 121 188.2 122.5 189 124.5C191 128 195 132 197 135C197.4 137.2 193.5 137.8 191.3 137.900M192.2 147.4C191.2 148.8 189.7 149.2 189.7 150.8C191 153.4 190.4 157 187 159C183 161 179 160 176 158C175 172 178 186 184 196"/>
        <path class="strich fein" pathLength="1" d="M175 115C179 111.5 183.5 111.5 187 113.5"/>
        <path class="lid zu" d="M174.5 125.5C177.5 129 182.5 129.5 186.8 126.5"/>
        <g class="lid auf"><path d="M174.5 125.5C178 120.8 183.5 120.4 187 122.8C185.5 126.8 179 128 174.5 125.5Z" fill="#fff"/><circle cx="183.3" cy="123.9" r="2.5" fill="var(--sumi)"/><path d="M173.5 125.5C178 120.3 183.5 120 187.5 122.6"/></g>
        <!-- vorderes Haar und Strähne -->
        <path class="farbe" style="--n:4" fill="var(--sumi)" d="M173 99C168 86 142 80 122 92C104 103 99 124 101 146L152 176C156 158 157 146 162 134C168 122 171 112 173 99Z"/>
        <path class="farbe straehne" style="--n:4" fill="var(--sumi)" d="M168 106C170 124 163 138 163 156C163 174 169 188 165 206C163 216 158 224 158 234C152 226 151 212 154 198C157 180 150 166 151 148C152 130 158 116 168 106Z"/>
        <g fill="none" stroke="var(--umi)" stroke-width="1.1" opacity=".55" class="farbe" style="--n:6"><path d="M166 97C146 94 126 104 116 126"/><path d="M169 103C152 102 136 112 127 132"/><path d="M168 110C156 112 146 122 140 138"/></g>
        <!-- Haarnadel -->
        <g class="farbe" style="--n:8"><path d="M104 88L136 108" stroke="var(--kohaku)" stroke-width="3.2" stroke-linecap="round"/><path d="M103 77L106.5 84.5L114.5 85.5L108.6 91L110.2 99L103 95L95.8 99L97.4 91L91.5 85.5L99.5 84.5Z" fill="var(--washi)"/></g>
      </g>

      <!-- Kragen -->
      <g class="farbe" style="--n:6">
        <path d="M152 188C160 204 176 206 187 192L193 199C190 220 182 240 170 262L158 262C166 240 168 222 160 212C152 206 148 198 147 193Z" fill="var(--nagisa)"/>
        <path d="M187 194L197 201C195 224 187 246 176 264L168 264C180 242 187 218 187 194Z" fill="var(--kohaku-tief)"/>
      </g>
      <path class="strich fein" pathLength="1" d="M187 192C187 218 180 242 168 264M197 201C195 224 187 246 176 264"/>

      <!-- Gürtel -->
      <g class="farbe" style="--n:6">
        <path d="M113 256C146 268 190 268 223 256L234 298C194 312 142 312 103 298Z" fill="var(--kohaku)"/>
        <path d="M113 256C146 268 190 268 223 256L234 298C194 312 142 312 103 298Z" fill="url(#jf-raute)"/>
        <path d="M108 275C146 289 192 289 228.5 275L230 281C192 295 146 295 106.5 281Z" fill="var(--washi)"/>
      </g>
      <path class="strich" pathLength="1" d="M113 256C146 268 190 268 223 256L234 298C194 312 142 312 103 298"/>

      <!-- Arm mit Ähre: hebt sich zum Himmel -->
      <g class="arm">
        <g class="garbe"><g class="farbe" style="--n:7">
          ${aehre(238, 194, -21, 74, "var(--karashi-tief)")}
          ${aehre(240, 194, 24, 70, "var(--karashi-tief)")}
          ${aehre(239, 194, 5.5, 72, "var(--karashi)", 7)}
          <path d="M238 192C234 206 230 214 222 224M240 192C240 206 238 216 234 226" stroke="var(--karashi-tief)" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        </g></g>
        <path class="farbe" style="--n:7" fill="var(--washi)" d="M220 186L236 198L246 194C251 190 251 184 246 181C240 178 233 178 229 181Z"/>
        <path class="strich fein" pathLength="1" d="M224 183L229 181C233 178 240 178 246 181C251 184 251 190 246 194L236 198M236 184C240 184 244 185 247 187M236 189C240 189 243 190 245 192"/>
        <g class="aermel">
          <path class="farbe" style="--n:6" fill="var(--kohaku-tief)" d="M226 180L240 198C246 232 251 268 253 306L242 312C240 262 234 214 222 184Z"/>
          <path class="farbe" style="--n:5" fill="url(#jf-saum)" d="M172 202C190 198 210 193 226 180C233 196 238 214 241 236C244 262 246 286 247 310C232 320 210 320 196 312C196 282 192 254 180 234Z"/>
          <path class="farbe" style="--n:6" fill="url(#jf-wellen)" d="M172 202C190 198 210 193 226 180C233 196 238 214 241 236C244 262 246 286 247 310C232 320 210 320 196 312C196 282 192 254 180 234Z"/>
          <path class="farbe" style="--n:8" fill="var(--nagisa)" d="M196 296C212 304 232 303 246.4 294L247 310C232 320 210 320 196 312Z"/>
          <path class="strich" pathLength="1" d="M172 202C190 198 210 193 226 180C233 196 238 214 241 236C244 262 246 286 247 310C232 320 210 320 196 312C196 282 192 254 180 234M226 180L240 198C246 232 251 268 253 306L247 310M196 296C212 304 232 303 246.4 294"/>
          <path class="strich fein" pathLength="1" d="M198 204C210 222 216 246 218 278M212 196C222 214 228 238 230 268"/>
        </g>
      </g>
    </g>

    <g class="farbe" style="--n:8">${feld.vorn}</g>
    <g class="spica" transform="translate(${spica})">
      <circle r="26" fill="var(--washi)" opacity=".16"/><circle r="15" fill="var(--washi)" opacity=".26"/>
      <path d="M0-24Q1.8-1.8 24 0Q1.8 1.8 0 24Q-1.8 1.8-24 0Q-1.8-1.8 0-24Z" fill="var(--washi)"/><circle r="5" fill="#fff"/>
    </g>
    <g fill="var(--karashi)">${spreu}</g>`;
  }

  return {
    5: {
      zeichne: jungfrau,
      bild: () => tr("Die Jungfrau hebt eine Kornähre zum Himmel. Dort sitzt Spica, der hellste Stern des Sternbilds. Sein Name ist lateinisch und bedeutet Ähre.",
        "Дева поднимает к небу колос. Там сияет Спика, самая яркая звезда созвездия. Её имя на латыни означает «колос».")
    }
  };
})();
