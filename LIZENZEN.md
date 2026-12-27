# Lizenzen der fremden Teile

Diese Webseite verwendet drei fremde Teile. Sie liegen im Ordner `lib/` und stehen unter ihren eigenen Lizenzen. Alles andere gehört zum eigenen Teil, siehe [README](README.md#rechte-am-eigenen-teil).

## Astronomy Engine 2.1.19

- Datei: `lib/astronomy.js`, unverändert übernommen
- Quelle: https://github.com/cosinekitty/astronomy
- Lizenz: MIT

```
MIT License

Copyright (c) 2019-2023 Don Cross <cosinekitty@gmail.com>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## GeoNames

- Datei: `lib/orte.js`
- Quelle: https://www.geonames.org/, Datei `cities1000`
- Lizenz: Creative Commons Namensnennung 4.0 International (CC BY 4.0), https://creativecommons.org/licenses/by/4.0/
- Änderungen: gefiltert, auf Name, Land, Koordinaten, Region und Zeitzone gekürzt, um deutsche und russische Namen für die Suche ergänzt und in JavaScript umgeformt
- GeoNames stellt die Daten ohne Gewähr für Richtigkeit, Aktualität und Vollständigkeit bereit.

## Sterndaten von d3-celestial

- Datei: `lib/sterne.js`
- Quelle: https://github.com/ofrohn/d3-celestial, Datei `data/stars.6.json`
- Ursprung der Daten: E. Anderson, C. Francis: *XHIP: An Extended Hipparcos Compilation* (2012), VizieR-Katalog V/137D
- Lizenz: BSD mit drei Klauseln
- Änderungen: auf Position und Helligkeit gekürzt, gerundet, nach Helligkeit geordnet und in JavaScript umgeformt. Die Sterne der gezeichneten Sternbilder stehen in `sternbilder.js` und fehlen deshalb hier.

```
Copyright (c) 2015, Olaf Frohn
All rights reserved.

Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.

2. Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.

3. Neither the name of the copyright holder nor the names of its contributors may be used to endorse or promote products derived from this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```
