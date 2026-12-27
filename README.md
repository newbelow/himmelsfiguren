# Himmelsfiguren

Ein Geburts- und Jahreshoroskop als Webseite, gestaltet wie ein farbiger Holzschnitt. Hinter dem Horoskop steht der echte Sternenhimmel des eingegebenen Tages.

**Ansehen: https://newbelow.github.io/himmelsfiguren/** (Deutsch und Russisch)

![Der Sternenhimmel über Deutschland mit Sternbildern, Milchstraße, Mond und Planeten](bilder/himmel.jpg)

*In English: a birth chart and yearly horoscope in German and Russian, drawn in the style of a colour woodcut, with the real night sky of the chosen day in the background. Everything is calculated in the browser. No tracking, no cookies, no build step.*

## Was die Seite kann

- **Geburtshoroskop** aus Datum, Uhrzeit und Ort: Sonne, Mond, Planeten, Aszendent, Häuser und Winkel (Aspekte) mit Deutung. Ohne genaue Uhrzeit zeigt sie, was offen bleibt oder welche Aszendenten möglich sind.
- **Jahreshoroskop** mit einem Ereignis je Monat.
- **Sternenhimmel** des Tages mit rund 5.000 Sternen, den fünf mit bloßem Auge sichtbaren Planeten und der Mondphase.
- **Zwölf bewegte Figuren** für die Sternzeichen, im Rad und im Ergebnis.
- **Sonnenzeiten**: Aufgang, Untergang und Dämmerung am Geburtstag.
- Helles und dunkles Design, Handy und Computer, Ausdruck.

| Rad mit Figur | Ergebnis (Beispiel) |
|---|---|
| ![Das Rad der Sternzeichen, in der Mitte die Figur der Jungfrau](bilder/sternzeichen.jpg) | ![Ein Geburtshoroskop mit drei Figuren und der Sternenkarte](bilder/ergebnis.jpg) |

## Datenschutz

Die Geburtsangaben bleiben im Browser und werden nirgendwohin geschickt. Die Seite setzt keine Cookies, zählt keine Besucher und lädt nichts von fremden Servern. Gespeichert werden nur Sprache und Design, und zwar auf dem eigenen Gerät. Beim Aufruf verarbeitet GitHub als Anbieter technische Daten wie die IP-Adresse.

## Was ist berechnet, was ist gedeutet?

Die Positionen am Himmel sind astronomisch berechnet. Die Deutungen folgen astrologischen Traditionen und dienen zur Selbstreflexion. Für Vorhersagen oder Aussagen über die Persönlichkeit ist Astrologie wissenschaftlich nicht belegt.

## Auf dem eigenen Rechner starten

Die Seite besteht aus HTML, CSS und JavaScript ohne Framework. Es muss nichts installiert oder gebaut werden, ein einfacher Webserver genügt:

```
git clone https://github.com/newbelow/himmelsfiguren.git
cd himmelsfiguren
python -m http.server 8000
```

Danach http://localhost:8000 im Browser öffnen.

## Aufbau

| Datei | Aufgabe |
|---|---|
| `index.html`, `stil.css` | Seite und Gestaltung |
| `seite.js`, `eingabe.js` | Formular, Ablauf, Lesen von Datum und Uhrzeit |
| `himmel.js`, `tageslicht.js` | Berechnung von Horoskop und Sonnenzeiten |
| `deutung.js`, `jahr.js` | Deutungstexte und Jahreshoroskop |
| `sprache.js`, `russisch.js` | Umschaltung der Sprache, russische Texte |
| `sternenhimmel.js`, `sternbilder.js`, `firmament.js` | Sternenhimmel, Sternbilder, Landschaft |
| `sternenrad.js`, `figuren.js`, `tierkreis.js` | Rad und Figuren der Sternzeichen |
| `reise.js`, `dreiklang.js` | Zeitreise zur Geburt, drei Figuren im Ergebnis |
| `lib/` | Fremde Teile, siehe unten |

## Verwendete Teile und Lizenzen

| Teil | Wofür | Lizenz |
|---|---|---|
| [Astronomy Engine](https://github.com/cosinekitty/astronomy) 2.1.19 von Don Cross | Berechnung der Himmelskörper | MIT |
| [GeoNames](https://www.geonames.org/), Datei `cities1000` | Orte, Koordinaten, Zeitzonen | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [d3-celestial](https://github.com/ofrohn/d3-celestial) von Olaf Frohn, Sterndaten aus dem Katalog XHIP | Sterne am Himmel | BSD, 3 Klauseln |

Was daran geändert wurde und die vollständigen Lizenztexte stehen in [LIZENZEN.md](LIZENZEN.md).

## Rechte am eigenen Teil

© 2026 newbelow. Programmcode, Texte und Zeichnungen dieser Seite stehen unter keiner freien Lizenz, alle Rechte sind vorbehalten. Die fremden Teile in `lib/` stehen unter ihren eigenen Lizenzen.
