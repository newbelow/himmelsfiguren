"use strict";

const byId = id => document.getElementById(id);
const form = byId("birth");
const town = byId("town");
const choices = byId("choices");
const places = byId("places");
const duplicate = byId("duplicate");
const modal = byId("modal");
const menu = document.querySelector("nav");
const dateField = byId("date");
const timeField = byId("time");
const calendar = byId("calendar-picker");
const estimated = byId("estimated");
const rangeMode = byId("range-mode");
const fromField = byId("time-from");
const untilField = byId("time-until");
const daylightPanel = byId("daylight");
let currentChart = null;

const today = new Date();
calendar.max = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, "0"), String(today.getDate()).padStart(2, "0")].join("-");

function clearError() {
  byId("error").hidden = true;
  form.querySelector("[aria-invalid]")?.removeAttribute("aria-invalid");
}

function fail(input, message) {
  input.setAttribute("aria-invalid", "true");
  input.focus();
  byId("error").textContent = message;
  byId("error").hidden = false;
}

function invalidateTime() {
  duplicate.hidden = true;
  byId("offset").replaceChildren();
  clearError();
}

form.addEventListener("input", event => {
  if (event.target.id === "offset") return clearError();
  if (event.target !== estimated) invalidateTime();
  updateDaylight();
});

function formatDigits(input, separator) {
  input.addEventListener("input", event => {
    if (event.inputType?.startsWith("delete") || input.selectionStart !== input.value.length) return;
    if (separator === "." && /^\d{4}-\d{1,2}-\d{1,2}$/.test(input.value)) return;
    input.value = Eingabe.gliedere(input.value, separator);
  });
}
formatDigits(dateField, ".");
dateField.addEventListener("blur", () => {
  const stamp = Eingabe.datum(dateField.value, today);
  if (stamp) dateField.value = Eingabe.datumText(stamp);
  updateDaylight();
});
for (const field of [timeField, fromField, untilField]) {
  formatDigits(field, ":");
  field.addEventListener("blur", () => {
    field.value = Eingabe.uhrzeit(field.value) ?? field.value;
    updateDaylight();
  });
}

for (const button of document.querySelectorAll(".picker")) {
  const picker = byId(button.dataset.for);
  const input = button.parentElement.querySelector("input:not(.native-picker)");
  button.addEventListener("click", () => {
    const stamp = picker === calendar ? Eingabe.datum(input.value, today) : null;
    picker.value = picker === calendar ? (stamp ? new Date(stamp).toISOString().slice(0, 10) : "") : Eingabe.uhrzeit(input.value) ?? "";
    try {
      picker.showPicker();
    } catch {
      input.focus();
    }
  });
  picker.addEventListener("change", () => {
    input.value = picker === calendar ? picker.value.split("-").reverse().join(".") : picker.value;
    invalidateTime();
    updateDaylight();
    input.focus();
  });
}

function toggleTimeInfo(open) {
  byId("time-tip").hidden = !open;
  byId("time-info").setAttribute("aria-expanded", String(open));
}
byId("time-info").addEventListener("click", () => toggleTimeInfo(byId("time-tip").hidden));

const countries = {
  de: new Intl.DisplayNames(["de"], { type: "region" }),
  ru: new Intl.DisplayNames(["ru"], { type: "region" })
};
const germanStates = {
  "01":"Baden-Württemberg", "02":"Bayern", "03":"Bremen", "04":"Hamburg", "05":"Hessen",
  "06":"Niedersachsen", "07":"Nordrhein-Westfalen", "08":"Rheinland-Pfalz", "09":"Saarland",
  "10":"Schleswig-Holstein", "11":"Brandenburg", "12":"Mecklenburg-Vorpommern", "13":"Sachsen",
  "14":"Sachsen-Anhalt", "15":"Thüringen", "16":"Berlin"
};
function normalize(text) {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
    .replaceAll("ß", "ss").replaceAll("ł", "l").replace(/[-.,'’]/g, " ").trim().replace(/\s+/g, " ");
}

let index;
let selected = null;
let matches = [];
let highlighted = -1;
const suggested = ["Berlin", "Hamburg", "München", "Köln", "Wien", "Zürich"];
function lookup(value) {
  if (!index) {
    index = CITIES.map(row => {
      const [name, code, lat, lon, tz, region, aliases, russianName] = row;
      const keys = [name];
      if (russianName) keys.push(russianName);
      if (aliases) keys.push(...aliases.split("|"));
      if (/[üöä]/i.test(name)) keys.push(name.toLowerCase().replaceAll("ä", "ae").replaceAll("ö", "oe").replaceAll("ü", "ue"));
      return { name, russianName, code, lat, lon, zone: ZONES[tz], region, keys: keys.map(normalize) };
    });
  }
  const query = normalize(value.split(",")[0]);
  if (!query) return tr(suggested, ["Moskau", "Sankt Petersburg", "Berlin", "Kyjiw", "Minsk", "Wien"])
    .map(name => index.find(place => place.name === name)).filter(Boolean);
  const exact = [];
  const prefixes = [];
  for (const city of index) {
    if (city.keys.includes(query)) exact.push(city);
    else if (prefixes.length < 20 && city.keys.some(k => k.startsWith(query))) prefixes.push(city);
    if (exact.length >= 12) break;
  }
  const priority = city => tr(["DE", "AT", "CH"], ["RU", "BY", "KZ"]).includes(city.code) ? 0 : 1;
  return [...exact, ...prefixes.sort((a,b) => priority(a) - priority(b))].slice(0, 10);
}

function country(city) {
  return countries[language].of(city.code);
}
function cityName(city) {
  return tr(city.name, city.russianName || city.name);
}
function label(city) {
  return cityName(city) + ", " + country(city);
}

function hideChoices() {
  choices.hidden = true;
  highlighted = -1;
  town.setAttribute("aria-expanded", "false");
  town.removeAttribute("aria-activedescendant");
}

function choose(city) {
  selected = city;
  town.value = label(city);
  invalidateTime();
  hideChoices();
  updateDaylight();
  town.focus();
}

function showChoices() {
  highlighted = -1;
  town.removeAttribute("aria-activedescendant");
  matches = lookup(selected ? "" : town.value);
  places.replaceChildren();
  if (!matches.length) {
    const item = document.createElement("li");
    item.textContent = tr("Kein Treffer. Prüfe die Schreibweise oder nutze Koordinaten.", "Место не найдено. Проверь название или введи координаты.");
    places.append(item);
  }
  matches.forEach((city,i) => {
    const item = document.createElement("li");
    item.id = "place-" + i;
    item.setAttribute("role", "option");
    item.setAttribute("aria-selected", "false");
    const detail = document.createElement("span");
    const sameName = matches.some(other => other !== city && label(other) === label(city));
    const region = city.code === "DE" ? germanStates[city.region] : city.region;
    detail.textContent = ", " + (sameName && region ? region + ", " : "") + country(city);
    if (sameName) detail.textContent += " · " + city.lat.toFixed(2) + "°, " + city.lon.toFixed(2) + "°";
    item.append(cityName(city), detail);
    item.addEventListener("click", () => choose(city));
    places.append(item);
  });
  choices.hidden = false;
  const rect = town.getBoundingClientRect();
  const spaceBelow = window.innerHeight - rect.bottom;
  choices.classList.toggle("above", choices.offsetHeight > spaceBelow && rect.top > spaceBelow);
  town.setAttribute("aria-expanded", "true");
  places.scrollTop = 0;
}

town.addEventListener("input", () => {
  selected = null;
  showChoices();
});
town.addEventListener("click", () => {
  if (selected) town.select();
  showChoices();
});
byId("town-toggle").addEventListener("click", () => {
  town.focus();
  if (choices.hidden) showChoices();
  else hideChoices();
});
town.addEventListener("keydown", event => {
  if (["ArrowDown", "ArrowUp"].includes(event.key)) {
    event.preventDefault();
    if (choices.hidden) showChoices();
    if (!matches.length) return;
    if (highlighted >= 0) places.children[highlighted].setAttribute("aria-selected", "false");
    const down = event.key === "ArrowDown";
    if (highlighted < 0) highlighted = down ? 0 : matches.length - 1;
    else highlighted = (highlighted + (down ? 1 : -1) + matches.length) % matches.length;
    const item = places.children[highlighted];
    item.setAttribute("aria-selected", "true");
    town.setAttribute("aria-activedescendant", item.id);
    item.scrollIntoView({ block: "nearest" });
  }
  if (event.key === "Enter" && !choices.hidden && matches.length) {
    event.preventDefault();
    choose(matches[Math.max(0, highlighted)]);
  }
  if (event.key === "Tab" && highlighted >= 0) choose(matches[highlighted]);
});
byId("town-field").addEventListener("focusout", event => {
  if (event.relatedTarget && !byId("town-field").contains(event.relatedTarget)) hideChoices();
});

const zoneSelect = byId("zone");
function manualMode(manual) {
  hideChoices();
  byId("town-field").hidden = manual;
  byId("coordinates").hidden = !manual;
  town.required = !manual;
  invalidateTime();
  if (manual && !zoneSelect.length) {
    const allZones = [...new Set(["UTC", ...ZONES, ...(Intl.supportedValuesOf?.("timeZone") ?? [])])].sort();
    for (const zone of allZones) {
      zoneSelect.add(new Option(zone.replaceAll("_", " "), zone));
    }
    zoneSelect.querySelector('[value="Europe/Berlin"]').defaultSelected = true;
    zoneSelect.value = selected?.zone ?? "Europe/Berlin";
  }
  updateDaylight();
}
byId("custom").addEventListener("click", () => {
  manualMode(true);
  byId("latitude").focus();
});
byId("search-again").addEventListener("click", () => {
  manualMode(false);
  town.focus();
});

function coordinate(id, max) {
  const value = byId(id).value.trim().replace(",", ".").replace("−", "-");
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value) || Math.abs(Number(value)) > max) return null;
  return Number(value);
}
function readPlace(quiet = false) {
  if (!byId("coordinates").hidden) {
    const lat = coordinate("latitude", 90);
    const lon = coordinate("longitude", 180);
    if (lat === null || Math.abs(lat) === 90) {
      if (!quiet) fail(byId("latitude"), tr("Gib einen Breitengrad zwischen −90° und 90° ein. An den Polen ist die Ostrichtung unbestimmt.", "Введи широту между −90° и 90°. На полюсах направление на восток не определено."));
      return;
    }
    if (lon === null) {
      if (!quiet) fail(byId("longitude"), tr("Gib den Längengrad von −180° bis 180° ein.", "Введи долготу от −180° до 180°."));
      return;
    }
    return { lat, lon, name: lat + "°, " + lon + "°", zone: zoneSelect.value };
  }
  if (!selected || town.value !== label(selected)) {
    if (quiet) return;
    selected = null;
    const query = normalize(town.value);
    const found = lookup(town.value).filter(city => city.keys.includes(query) || normalize(label(city)) === query);
    if (found.length === 1) choose(found[0]);
    else {
      fail(town, found.length
        ? tr("Es gibt mehrere Treffer. Bitte wähle den passenden Ort.", "Найдено несколько мест. Выбери подходящее.")
        : tr("Suche deinen Geburtsort und wähle ihn aus der Liste aus.", "Найди место рождения и выбери его в списке."));
      showChoices();
      return;
    }
  }
  return selected;
}

function readDate(quiet = false) {
  // Während des Tippens ist "19.09.19" noch der Anfang einer vierstelligen Jahreszahl.
  if (quiet && document.activeElement === dateField && !/\d{4}/.test(dateField.value)) return;
  const stamp = Eingabe.datum(dateField.value, today);
  if (stamp === null) {
    if (!quiet) fail(dateField, tr("Gib Tag, Monat und Jahr ein, zum Beispiel 24.12.1990 oder 241290.", "Введи день, месяц и год, например 24.12.1990 или 241290."));
    return;
  }
  if (Number.isNaN(stamp)) {
    if (!quiet) fail(dateField, tr("Dieses Datum gibt es nicht, oder es liegt außerhalb von 1900 bis heute.", "Такой даты нет, или она вне периода с 1900 года по сегодня."));
    return;
  }
  if (!quiet) dateField.value = Eingabe.datumText(stamp);
  return stamp;
}

function localTime(stamp, input) {
  const time = Eingabe.uhrzeit(input);
  if (!time || time === "24:00") return;
  const [hours, minutes] = time.split(":").map(Number);
  return stamp + (hours * 60 + minutes) * 60000;
}

function rangeTime(stamp, field) {
  if (field === untilField && Eingabe.uhrzeit(field.value) === "24:00") return stamp + 86400000;
  return localTime(stamp, field.value);
}

function updateDaylight() {
  const range = rangeMode.checked;
  let overnight = false;
  byId("single-time").hidden = range;
  byId("range-fields").hidden = !range;
  byId("range-help").hidden = !range;
  if (range) {
    const from = rangeTime(0, fromField);
    const until = rangeTime(0, untilField);
    overnight = until < from && until > 0;
    byId("range-help").textContent = until < from || until === 86400000
      ? tr("Das Zeitfenster endet am Folgetag. Das Geburtsdatum ist der erste Tag.", "Интервал заканчивается на следующий день. Укажи дату начала интервала.")
      : tr("Das Orakel zeigt dir alle möglichen Aszendenten und ihre Wechselzeiten.", "Оракул покажет возможные асценденты и время смены знака.");
  }
  const empty = range || !timeField.value.trim();
  byId("estimate-label").hidden = empty;
  const stamp = readDate(true);
  const place = readPlace(true);
  const minutes = range ? undefined : localTime(0, timeField.value.trim());
  Sternenhimmel.zeige(Number.isNaN(stamp) ? undefined : stamp, minutes === undefined ? undefined : minutes / 60000, place && { ...place, name: selected ? label(selected) : place.name });
  daylightPanel.hidden = stamp === undefined || !place || (!empty && !estimated.checked);
  byId("time-hint").hidden = range || !empty || !daylightPanel.hidden;
  if (daylightPanel.hidden) {
    daylightPanel.replaceChildren();
    return;
  }
  try {
    renderDaylight(daylightPanel, stamp, place, range ? undefined : localTime(stamp, timeField.value.trim()), overnight);
  } catch {
    daylightPanel.textContent = tr("Für diese Angaben sind keine Sonnenzeiten verfügbar.", "Для этого места и даты время восхода и заката недоступно.");
  }
}

function readRange(stamp) {
  const from = rangeTime(stamp, fromField);
  let until = rangeTime(stamp, untilField);
  if (from === undefined) return fail(fromField, tr("Gib die früheste Uhrzeit ein, z. B. 18:00.", "Укажи начало интервала, например 18:00."));
  if (until === undefined) return fail(untilField, tr("Gib die späteste Uhrzeit ein, z. B. 23:00.", "Укажи конец интервала, например 23:00."));
  if (until === from) return fail(untilField, tr("Wähle zwei verschiedene Uhrzeiten. Für den ganzen Tag nutze 00:00 bis 24:00.", "Выбери разное время начала и конца. Для полных суток укажи 00:00 и 24:00."));
  if (until < from) until += 86400000;
  const place = readPlace();
  if (!place) return;
  for (const [field, wall] of [[fromField,from], [untilField,until]]) {
    if (!Sky.instants(wall, place.zone).length) {
      return fail(field, tr("Diese Uhrzeit entfiel durch die Zeitumstellung. Wähle eine gültige Ortszeit.", "Такого времени не было из-за перевода часов. Выбери другое местное время."));
    }
  }
  return Sky.rangeChart(from, until, place);
}

function readBirth() {
  const stamp = readDate();
  if (stamp === undefined) return;
  if (rangeMode.checked) return readRange(stamp);
  const approximate = !timeField.value.trim();
  const wall = localTime(stamp, approximate ? "12:00" : timeField.value.trim());
  if (wall === undefined) return fail(timeField, tr("Gib eine Uhrzeit ein, zum Beispiel 13:30 oder 1330, oder lass das Feld leer.", "Введи время, например 13:30 или 1330, или оставь поле пустым."));
  const place = readPlace();
  if (!place) return;
  const instants = Sky.instants(wall, place.zone);
  if (instants.length === 0) return fail(timeField, tr("Diese Ortszeit gab es wegen einer Zeitumstellung nicht. Bitte prüfe Datum, Uhrzeit und Ort.", "Из-за перевода часов такого местного времени не было. Проверь дату, время и место."));
  if (instants.length === 1) return Sky.chart(instants[0], wall, place, approximate);
  const offset = byId("offset");
  if (duplicate.hidden) {
    offset.add(new Option("", ""));
    instants.forEach((instant,index) => {
      offset.add(new Option(Sky.offsetText(wall - instant), String(index)));
    });
    translateOffsets();
    duplicate.hidden = false;
  }
  if (offset.value === "") return fail(offset, tr("Wähle die Zeit vor oder nach der Umstellung. UTC bezeichnet die Weltzeit.", "Выбери время до или после перевода часов. UTC — всемирное время."));
  return Sky.chart(instants[Number(offset.value)], wall, place, approximate);
}

function translateOffsets() {
  const options = byId("offset").options;
  if (!options.length) return;
  options[0].text = tr("Zeit auswählen", "Выбери время");
  for (let i = 1; i < options.length; i++) {
    const moment = i === 1 ? tr("Erstes Mal", "Первый раз") : tr("Zweites Mal", "Второй раз");
    options[i].text = moment + " · " + options[i].text.split(" · ").pop();
  }
}

function selectReport(annual) {
  byId("horoskop").setAttribute("aria-labelledby", annual ? "year-title" : "result-title");
  byId("natal-switch").setAttribute("aria-pressed", String(!annual));
  byId("year-switch").setAttribute("aria-pressed", String(annual));
  byId("natal-report").hidden = annual;
  byId("year-report").hidden = !annual;
  if (annual && currentChart) renderForecast();
}

function renderForecast() {
  const report = byId("year-report");
  if (report.childElementCount || !currentChart) return;
  currentChart.forecast ??= Forecast.calculate(currentChart);
  report.innerHTML = Forecast.render(currentChart);
  report.querySelector(".year-birth").textContent = byId("moment").textContent;
}

byId("natal-switch").addEventListener("click", () => selectReport(false));
byId("year-switch").addEventListener("click", () => selectReport(true));

function showResult(data, refocus = true) {
  Reise.stop();
  currentChart = data;
  byId("year-report").replaceChildren();
  const {title, synthesis, trio} = Reading.overview(data);
  byId("result-title").textContent = title;
  const format = new Intl.DateTimeFormat(language, {
    timeZone: "UTC", day: "numeric", month: "long", year: "numeric",
    ...(!data.approximate && {hour: "2-digit", minute: "2-digit"})
  });
  const placeName = data.place.code ? label(data.place) : data.place.name;
  byId("moment").textContent = format.format(data.wall) + (data.approximate ? "" : tr(" Uhr", "")) + " · " + placeName;
  byId("uncertain").hidden = !data.approximate && !estimated.checked;
  byId("uncertain").textContent = data.approximate
    ? tr("Bei unbekannter Geburtszeit zeigt die Karte den Himmel um 12 Uhr Ortszeit zur Orientierung. Aszendent und Häuser bleiben offen.", "Время рождения неизвестно. Для ориентира показано небо в 12:00 по местному времени. Без точного времени асцендент и дома остаются неизвестными.")
    : tr("Die Geburtszeit ist geschätzt. Vergleiche auch eine frühere und eine spätere Uhrzeit. Besonders der Aszendent und die Häuser können sich dabei ändern.", "Время рождения примерное. Попробуй сдвинуть его в обе стороны и сравни карты. Особенно чувствительны к этому асцендент и дома.");
  const windows = byId("asc-windows");
  windows.hidden = !data.range;
  windows.innerHTML = data.range ? Reading.rangeText(data.range) : "";
  if (data.range) {
    const {from, until} = data.range;
    const start = format.format(from) + " · " + Reading.clockLabel(from);
    const finish = (format.format(from) === format.format(until) ? "" : format.format(until) + " · ") + Reading.clockLabel(until);
    byId("moment").textContent = start + " – " + finish + " · " + placeName;
    const reference = Reading.clockLabel(data.wall);
    const nextDay = format.format(from) !== format.format(data.wall);
    const when = nextDay ? tr(" am Folgetag", " следующего дня") : "";
    byId("uncertain").textContent = tr(
      `Die Karte zeigt den Himmel in der Mitte des Zeitfensters, gegen ${reference} Uhr${when}. Die Häuser bleiben offen.`,
      `Карта показывает небо в середине интервала, около ${reference}${when}. Дома остаются неопределёнными.`
    );
  }
  const panel = byId("result-daylight");
  panel.hidden = daylightPanel.hidden;
  panel.innerHTML = daylightPanel.innerHTML;
  Dreiklang.zeichne(trio);
  byId("reading").innerHTML = Reading.interpret(data, synthesis);
  Wheel.drawChart(data);
  byId("orakel").hidden = true;
  byId("horoskop").hidden = false;
  document.body.classList.add("result");
  selectReport(!refocus && !byId("year-report").hidden);
  if (refocus) {
    window.scrollTo(0,0);
    Reise.start(data, () => {
      byId("result-title").focus({preventScroll:true});
      Dreiklang.starte();
    });
  } else {
    Dreiklang.starte();
  }
}

form.addEventListener("submit", event => {
  event.preventDefault();
  clearError();
  hideChoices();
  toggleTimeInfo(false);
  try {
    const data = readBirth();
    if (data) {
      data.estimated = !data.approximate && estimated.checked;
      updateDaylight();
      showResult(data);
    }
  } catch (error) {
    console.error(error.message);
    fail(dateField, tr("Die Berechnung ist fehlgeschlagen. Prüfe die Angaben und ob alle Dateien der Webseite vorhanden sind.", "Не удалось выполнить расчёт. Проверь данные и наличие всех файлов сайта."));
  }
});

function home(reset = false) {
  Wheel.close();
  Reise.stop();
  currentChart = null;
  selectReport(false);
  byId("year-report").replaceChildren();
  byId("asc-windows").replaceChildren();
  byId("result-daylight").replaceChildren();
  if (reset) {
    form.reset();
    selected = null;
    manualMode(false);
  }
  byId("horoskop").hidden = true;
  byId("orakel").hidden = false;
  document.body.classList.remove("result");
  byId("reading").replaceChildren();
  Dreiklang.leere();
  byId("moment").textContent = "";
  byId("result-title").textContent = "";
  window.scrollTo(0,0);
}

byId("edit").addEventListener("click", () => home());
byId("restart").addEventListener("click", () => home(true));
byId("print").addEventListener("click", () => window.print());
let folded;
window.addEventListener("beforeprint", () => {
  Reise.stop();
  if (currentChart) renderForecast();
  Dreiklang.stillstand();
  folded = document.querySelectorAll("details:not([open])");
  for (const section of folded) section.open = true;
});
window.addEventListener("afterprint", () => {
  for (const section of folded ?? []) section.open = false;
});

function toggleMenu(open) {
  menu.classList.toggle("open", open);
  byId("menu-link").setAttribute("aria-expanded", String(open));
  byId("menu-link").setAttribute("aria-label", open ? tr("Menü schließen","Закрыть меню") : tr("Menü öffnen","Открыть меню"));
}
byId("menu-link").addEventListener("click", () => toggleMenu(!menu.classList.contains("open")));
for (const link of document.querySelectorAll('a[href="#orakel"]')) {
  link.addEventListener("click", event => {
    event.preventDefault();
    toggleMenu(false);
    home();
  });
}
function openModal(sign = null) {
  toggleMenu(false);
  const glossary = sign !== null;
  byId("modal-heading").textContent = glossary ? tr("Die zwölf Sternzeichen","Двенадцать знаков зодиака") : tr("Über das Orakel","Об оракуле");
  byId("glossary").hidden = !glossary;
  byId("explanation").hidden = glossary;
  if (glossary) {
    for (const [i, button] of [...byId("all-signs").children].entries()) {
      button.setAttribute("aria-pressed", String(sign === i));
    }
    byId("sign-story").innerHTML = Reading.glossary(sign);
  }
  if (!modal.open) {
    modal.showModal();
    modal.scrollTop = 0;
  }
}

Reading.signs.forEach((sign, index) => {
  const button = document.createElement("button");
  button.textContent = sign;
  button.addEventListener("click", () => openModal(index));
  byId("all-signs").append(button);
});
byId("signs-link").addEventListener("click", () => openModal(0));
byId("about-link").addEventListener("click", () => openModal());
byId("method").addEventListener("click", () => openModal());
byId("close").addEventListener("click", () => modal.close());
modal.addEventListener("click", event => {
  if (event.target === modal) modal.close();
});
byId("try").addEventListener("click", () => {
  modal.close();
  home(true);
  dateField.value = "01.01.2000";
  timeField.value = "13:00";
  choose(lookup("Berlin").find(city => city.code === "DE"));
  form.requestSubmit();
});
document.addEventListener("pointerdown", event => {
  if (!event.target.closest("#town-field")) hideChoices();
  if (!event.target.closest("#time-info, #time-tip")) toggleTimeInfo(false);
  if (!event.target.closest("header")) toggleMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    Reise.skip();
    hideChoices();
    toggleTimeInfo(false);
    toggleMenu(false);
  }
});
function themeLabel() {
  const light = document.documentElement.dataset.theme === "light";
  const title = light ? tr("Dunkles Design", "Тёмная тема") : tr("Helles Design", "Светлая тема");
  byId("theme").title = title;
  byId("theme").setAttribute("aria-label", title);
  document.querySelector('meta[name="theme-color"]').content = light ? "#33525e" : "#2c2823";
}

function changeLanguage(next) {
  language = next;
  translatePage();
  translateOffsets();
  clearError();
  themeLabel();
  hideChoices();
  toggleMenu(false);
  if (selected) town.value = label(selected);
  Reading.signs.forEach((name, i) => {
    byId("all-signs").children[i].textContent = name;
    Wheel.rename(i, name);
  });
  Wheel.retell();
  updateDaylight();
  if (currentChart) showResult(currentChart, false);
}

function rememberPreferences() {
  try {
    localStorage.setItem("geburtshimmel.display", JSON.stringify({language, theme: document.documentElement.dataset.theme}));
  } catch {
    // Display settings still work when the browser blocks storage for local files.
  }
}
byId("theme").addEventListener("click", () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
  themeLabel();
  rememberPreferences();
});
for (const button of document.querySelectorAll(".languages button")) {
  button.addEventListener("click", () => {
    changeLanguage(button.lang);
    rememberPreferences();
  });
}
Wheel.init();
let preferences;
try {
  preferences = JSON.parse(localStorage.getItem("geburtshimmel.display"));
} catch {
  preferences = null;
}
document.documentElement.dataset.theme = preferences?.theme === "dark" ? "dark" : "light";
changeLanguage(preferences?.language === "ru" ? "ru" : "de");
