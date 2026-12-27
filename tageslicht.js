"use strict";

// A local day can start in any phase, including full daylight.
function lightAt(day, instant) {
  const previous = day.events.filter(event => event.instant <= instant).pop();
  if (previous) return { rise: "day", set: "evening", dusk: "night", dawn: "morning" }[previous.kind];
  if (day.events.length) return { rise: "morning", set: "day", dusk: "evening", dawn: "night" }[day.events[0].kind];
  if (day.altitude >= -0.83) return "day";
  return day.altitude < -6 ? "night" : "twilight";
}

function renderDaylight(container, stamp, place, wall, overnight = false) {
  container.hidden = false;
  const date = new Intl.DateTimeFormat(language, {day: "numeric", month: "long", timeZone: "UTC"});
  const days = overnight ? [stamp, stamp + 86400000] : [stamp];
  const panels = days.map(day => {
    const heading = overnight ? `<div class="sun-date">${date.format(day)}</div>` : "";
    const part = !overnight ? "day" : day === stamp ? "evening" : "morning";
    return heading + daylightText(day, place, wall, part);
  });
  container.innerHTML = panels.join("") +
    `<small>${tr("Ortszeit · Helligkeit hängt auch von Wetter und Umgebung ab.", "Местное время · Освещённость зависит от погоды и рельефа.")}</small>`;
}

function daylightText(stamp, place, wall, part) {
  const day = Sky.daylight(stamp, place);
  if (!day) {
    return tr("Für diesen Tag gibt es am gewählten Ort keine gültige Ortszeit.", "Для этой даты в выбранном месте нет действующего местного времени.");
  }
  const format = new Intl.DateTimeFormat(language, {
    timeZone: place.zone, hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  });
  const times = {};
  for (const kind of ["rise", "set", "dawn", "dusk"]) {
    times[kind] = day.events.filter(event => event.kind === kind).map(({ instant }) => {
      const minute = Math.round(instant / 60000) * 60000;
      return format.format(minute >= day.end || minute < day.start ? instant : minute);
    }).join(", ");
  }
  const { rise, set, dawn, dusk } = times;
  const midnightSun = !rise && !set && day.altitude >= -0.83;
  const polarNight = !rise && !set && !midnightSun;
  const messages = [];
  if (wall !== undefined) {
    const instants = Sky.instants(wall, place.zone);
    const phases = new Set(instants.map(instant => lightAt(day, instant)));
    if (phases.size === 1) {
      const time = format.format(instants[0]);
      const texts = {
        day: tr("stand die Sonne über dem Horizont", "солнце было над горизонтом"),
        morning: tr("dämmerte es bereits am Morgen", "уже светало"),
        evening: tr("war die Sonne schon untergegangen, aber es dämmerte noch", "солнце уже зашло, но сумерки ещё не закончились"),
        night: tr("war es wahrscheinlich dunkel", "скорее всего, было темно"),
        twilight: tr("war es dämmrig", "были сумерки")
      };
      const phase = phases.values().next().value;
      messages.push(tr(`Um <b>${time} Uhr</b> ${texts[phase]}.`, `В <b>${time}</b> ${texts[phase]}.`));
    }
  }
  if (midnightSun) {
    messages.push(tr("Mitternachtssonne. An diesem Tag blieb die Sonne auch nachts über dem Horizont.",
      "Полярный день. Солнце оставалось над горизонтом даже ночью."));
  } else if (polarNight) {
    messages.push(tr("Polarnacht. Die Sonne blieb den ganzen Tag unter dem Horizont.",
      "Полярная ночь. Солнце весь день оставалось за горизонтом."));
  }
  if (day.events.length > new Set(day.events.map(event => event.kind)).size) {
    messages.push(tr("An diesem langen Kalendertag gab es einzelne Sonnenereignisse zweimal.", "Из-за изменения местного времени некоторые события за эти сутки произошли дважды."));
  } else if (dawn && dusk && day.events.find(e => e.kind === "dawn" || e.kind === "dusk").kind === "dawn") {
    if (part !== "morning") messages.push(tr(`Für „schon dunkel“ kommt die Zeit ab etwa <b>${dusk} Uhr</b> infrage.`,
      `Если «было уже темно», ориентир — время после <b>${dusk}</b>.`));
    if (part !== "evening") messages.push(tr(`Morgens war es vor <b>${dawn} Uhr</b> noch recht dunkel.`,
      `До <b>${dawn}</b> утра было ещё довольно темно.`));
  } else if (dawn && dusk) {
    messages.push(tr(`Am dunkelsten war es ungefähr zwischen <b>${dusk} und ${dawn} Uhr</b>.`,
      `Темнее всего было примерно с <b>${dusk} до ${dawn}</b>.`));
  } else if (dawn) {
    messages.push(tr(`Vor etwa <b>${dawn} Uhr</b> war es noch recht dunkel. Bis Mitternacht endete die helle Abenddämmerung an diesem Tag nicht.`,
      `До <b>${dawn}</b> было довольно темно. Вечерние сумерки продолжались до полуночи.`));
  } else if (dusk) {
    messages.push(tr(`Ab etwa <b>${dusk} Uhr</b> wurde es deutlich dunkler.`,
      `Примерно с <b>${dusk}</b> стало заметно темнее.`));
  } else if (!midnightSun) {
    messages.push(day.altitude < -6
      ? tr("Selbst mittags stand die Sonne zu tief für eine helle Dämmerung.", "Даже в полдень Солнце было слишком низко для светлых сумерек.")
      : tr("Es blieb mindestens dämmrig. Die Erinnerung an Dunkelheit grenzt die Zeit hier kaum ein.", "Даже ночью сохранялись сумерки. По воспоминанию о темноте трудно уточнить время."));
  }

  function column(icon, title, time, twilight, boundary) {
    return `<div><span><svg aria-hidden="true"><use href="#${icon}"/></svg>${title}</span>
      <strong>${time || "—"}</strong>
      ${boundary ? "<small>" + twilight + " " + boundary + "</small>" : ""}</div>`;
  }
  return `<div class="sun-times">
      ${column("sunrise", tr("Sonnenaufgang","Восход"), rise, tr("Dämmerung ab","Рассвет с"), dawn)}
      ${column("sunset", tr("Sonnenuntergang","Закат"), set, tr("Dämmerung bis","Сумерки до"), dusk)}
    </div><p>${messages.join(" ")}</p>`;
}
