"use strict";

const Forecast = (() => {
  const day = 86400000;
  const angles = [0, 60, 90, 120, 180, 240, 270, 300];
  // Sun, Mercury, Venus, Mars, Jupiter, Saturn, Uranus, Neptune, Pluto.
  const movers = [0, 2, 3, 4, 5, 6, 7, 8, 9];
  const weights = [0, 0, 1, 2, 4, 7, 8, 9, 9, 9];
  const difference = (value, target) => (value - target + 900) % 360 - 180;
  const tone = angle => angle === 0 ? 2 : Number(angle === 90 || angle === 180);
  const longitude = (body, time) => Sky.longitude(body, Astronomy.MakeTime(new Date(time)));
  let daily;

  function ephemeris() {
    // Extra days cover January and December at either side of the date line.
    const samples = [];
    for (let time = Date.UTC(2026, 11, 30); time <= Date.UTC(2028, 0, 3); time += day) {
      const instant = Astronomy.MakeTime(new Date(time));
      samples.push({ time, positions: movers.map(body => Sky.longitude(body, instant)) });
    }
    return samples;
  }

  function crossing(body, target, time, before, after) {
    // Refine a bracketed longitude crossing in either direction of travel.
    let low = time;
    let high = time + day;
    for (let i = 0; i < 24 && high - low > 1000; i++) {
      // Near a turning point interpolation can stall. Finish by bisection.
      const next = i < 6 ? low + (high - low) * before / (before - after) : (low + high) / 2;
      const error = difference(longitude(body, next), target);
      if (Math.abs(error) < 1e-7) return next;
      if (Math.sign(error) === Math.sign(before)) {
        low = next;
        before = error;
      } else {
        high = next;
        after = error;
      }
    }
    return (low + high) / 2;
  }

  function calculate(chart) {
    daily ??= ephemeris();
    const localDate = new Intl.DateTimeFormat("sv-SE", {
      timeZone: chart.place.zone, year: "numeric", month: "2-digit", day: "2-digit"
    });
    const precise = !chart.approximate && !chart.estimated;
    const natal = chart.points.slice(0, 7).filter(p => precise || p.index !== 1);
    if (precise) natal.push({index: 10, longitude: chart.asc});
    const months = Array.from({length: 12}, () => []);
    const closest = Array(12).fill(null);

    for (let d = 0; d < daily.length - 1; d++) {
      const sample = daily[d];
      const local = localDate.format(sample.time);
      const month = Number(local.slice(5, 7)) - 1;
      for (const [k, mover] of movers.entries()) {
        const a = sample.positions[k];
        const b = daily[d + 1].positions[k];
        for (const point of natal) {
          for (const degrees of angles) {
            const target = (point.longitude + degrees) % 360;
            const before = difference(a, target);
            const after = difference(b, target);
            const angle = Math.min(degrees, 360 - degrees);
            const distance = Math.abs(before);
            if (local.startsWith("2027") && (!closest[month] || distance < closest[month].distance)) {
              closest[month] = {mover, natal: point.index, angle, time: sample.time, distance};
            }
            if (before * after > 0 || before === 0 || Math.abs(before - after) > 180) continue;
            const time = crossing(mover, target, sample.time, before, after);
            const date = localDate.format(time);
            if (!date.startsWith("2027")) continue;
            months[Number(date.slice(5, 7)) - 1].push({mover, natal: point.index, angle, time});
          }
        }
      }
    }

    // Prefer slower contacts to personal placements and vary the monthly subjects.
    const chosen = [];
    const counts = Array(11).fill(0);
    const used = Array(10).fill(0);
    function score(event) {
      const { mover, natal, angle } = event;
      let value = weights[mover] + (natal === 0 || natal === 1 || natal === 10 ? 3 : natal < 5 ? 2 : 0);
      if (angle === 0 || angle === 180) value += 1;
      if (chosen.some(e => e.mover === mover && e.natal === natal)) value -= 8;
      if (chosen.some(e => e.mover === mover && tone(e.angle) === tone(angle))) value -= 30;
      if (counts[natal] >= 3) value -= 20;
      if (chosen.at(-1)?.mover === mover || chosen.at(-1)?.natal === natal) value -= 4;
      return value - used[mover] * 2 - counts[natal] * 2;
    }
    for (const [month, events] of months.entries()) {
      events.sort((a,b) => score(b) - score(a) || a.time - b.time);
      const event = events[0] ?? closest[month];
      chosen.push({...event, variation: counts[event.natal]});
      counts[event.natal]++;
      used[event.mover]++;
    }
    return chosen;
  }

  const topics = {
    0: [
      ["Eigener Kurs", "Свой путь"],
      ["Was möchtest du für dich selbst erreichen, auch wenn es vorerst niemand bemerkt?", "Чего тебе хочется достичь для себя, даже если этого пока никто не заметит?"],
      ["Nimm einen alten Vorsatz zur Hand. Würdest du ihn heute noch einmal genauso formulieren?", "Вернись к давнему обещанию себе. Сформулируешь ли ты его сегодня так же?"],
      ["Reserviere einen Nachmittag für etwas, das deine eigene Handschrift trägt.", "Оставь один день для дела, в котором узнаётся твой почерк."]
    ],
    1: [
      ["Innerer Halt", "Внутренняя опора"],
      ["Welcher vertraute Ort oder Mensch hilft dir, dich nach einem vollen Tag wieder zu sammeln?", "Какое место или чей голос помогают тебе прийти в себя после насыщенного дня?"],
      ["Erzähl einem vertrauten Menschen von einem Wunsch, den du bisher nur angedeutet hast.", "Расскажи близкому человеку о желании, на которое до сих пор удавалось лишь намекнуть."],
      ["Beobachte eine Woche lang, nach welchen Begegnungen du dich zu Hause fühlst.", "Понаблюдай неделю, после каких встреч у тебя появляется ощущение дома."]
    ],
    2: [
      ["Worte und Ideen", "Слова и идеи"],
      ["Welche Frage würdest du in einem lange vertagten Gespräch zuerst stellen?", "С какого вопроса хочется начать разговор, который давно откладывается?"],
      ["Schreibe den Kern deiner Idee in drei Sätzen auf und lies sie jemandem vor.", "Изложи суть своей идеи в трёх предложениях и прочитай их кому-нибудь вслух."],
      ["Hör in der nächsten Diskussion genau hin, an welcher Stelle ihr dasselbe Wort unterschiedlich versteht.", "В следующем разговоре обрати внимание, где вы вкладываете разный смысл в одно и то же слово."]
    ],
    3: [
      ["Nähe und Werte", "Близость и ценности"],
      ["Was würde dir in einer wichtigen Beziehung gerade mehr bedeuten als ein Geschenk?", "Что сейчас в близких отношениях было бы для тебя ценнее подарка?"],
      ["Plane eine Begegnung, bei der beide einen Wunsch einbringen dürfen.", "Предложи встречу, в планах на которую найдётся место желаниям обоих."],
      ["Wofür möchtest du dir mehr Zeit nehmen, weil es deinen Alltag spürbar schöner macht?", "На что хочется выделить больше времени, чтобы обычный день стал приятнее?"]
    ],
    4: [
      ["Mut zum Handeln", "Смелость действовать"],
      ["Wähle für eine festgefahrene Sache den kleinsten Schritt, den du selbst tun kannst.", "Выбери самый маленький самостоятельный шаг в деле, которое застопорилось."],
      ["An welcher Stelle wäre ein klares Nein fairer als ein halbherziges Ja?", "В какой ситуации честный отказ будет справедливее неохотного согласия?"],
      ["Gib einem Vorhaben für zwei Wochen Vorrang. Was verändert sich, wenn du deine Kräfte bündelst?", "На две недели отдай приоритет одному делу. Что изменится, если собрать силы в одном направлении?"]
    ],
    5: [
      ["Neue Perspektiven", "Новые горизонты"],
      ["Mit wem würdest du gern einen Tag verbringen, um eine andere Lebensweise kennenzulernen?", "С кем тебе интересно провести день, чтобы познакомиться с другим образом жизни?"],
      ["Welche Fähigkeit möchtest du dir in diesem Jahr aneignen und wer könnte sie dir zeigen?", "Чему хочется научиться в этом году и кто мог бы это показать?"],
      ["Prüfe eine Überzeugung an einer Erfahrung, die du bisher aufgeschoben hast.", "Проверь своё убеждение на опыте, который до сих пор откладывался."]
    ],
    6: [
      ["Verantwortung", "Ответственность"],
      ["Welche Verpflichtung möchtest du auch in einem Jahr noch aus Überzeugung tragen?", "Какое обязательство и через год будет для тебя осознанным выбором?"],
      ["Vereinbare einen Termin, an dem ihr eine alte Aufgabenverteilung gemeinsam überprüft.", "Договорись о дне, когда вы вместе пересмотрите старое распределение обязанностей."],
      ["Woran würdest du merken, dass du für heute genug getan hast?", "Как понять, что на сегодня сделано достаточно?"]
    ],
    10: [
      ["Dein Auftreten", "Первое впечатление"],
      ["Wie möchtest du dich vorstellen, wenn du deine gewohnte Rolle einmal weglässt?", "Как хочется представиться, если на минуту забыть о привычной роли?"],
      ["Probiere in einer neuen Runde aus, selbst den ersten Kontakt zu knüpfen.", "Попробуй самостоятельно начать знакомство в новой компании."],
      ["Frag einen vertrauten Menschen, was ihm bei eurer ersten Begegnung aufgefallen ist.", "Спроси близкого человека, что запомнилось ему при вашей первой встрече."]
    ]
  };

  const voices = {
    0: [
      ["Die Sonne lenkt den Blick auf eine Entscheidung, in der du dich wiedererkennen möchtest.", "Солнце обращает внимание на решение, в котором хочется узнать себя."],
      ["Die Sonne beleuchtet eine Stelle, an der Erwartungen anderer deine eigene Absicht überlagern könnten.", "Солнце высвечивает момент, когда чужие ожидания могут заслонить собственное намерение."],
      ["Die Sonne kehrt an einen markanten Punkt deiner Karte zurück. Ein guter Anlass, auf das Jahr seit dem letzten Durchgang zu schauen. Welcher Wunsch hat sich mit dir verändert?", "Солнце возвращается в важную точку твоей карты. Оглянись на год, прошедший с прошлого возвращения. Какое желание изменилось вместе с тобой?"]
    ],
    2: [
      ["Merkur begünstigt in dieser Lesart einen Austausch, der aus einer losen Idee einen konkreten Plan macht.", "Меркурий в этом прочтении располагает к беседе, в которой смутная идея обретает форму плана."],
      ["Merkur erinnert daran, wie leicht eine schnelle Antwort an der eigentlichen Frage vorbeigeht.", "Меркурий напоминает, как легко поспешный ответ уводит от сути вопроса."],
      ["Merkur steht für den Moment, in dem etwas Unausgesprochenes einen Namen bekommt. Vielleicht beginnt die Klärung mit einer Nachricht, die schon länger als Entwurf wartet.", "Меркурий символизирует момент, когда невысказанное обретает слова. Возможно, началом станет сообщение, которое давно ждёт в черновиках."]
    ],
    3: [
      ["Venus rückt die Freude an etwas in den Vordergrund, das du mit anderen teilen kannst.", "Венера обращает внимание на радость, которой можно поделиться с другими."],
      ["Venus lädt dich ein, eine scheinbar freundliche Übereinkunft noch einmal auf Gegenseitigkeit zu prüfen.", "Венера предлагает присмотреться, в равной ли мере договорённость учитывает желания обеих сторон."],
      ["An diesem Punkt verbindet Venus Zuneigung mit einer bewussten Wahl. Wofür du dir an einem freien Abend Zeit nimmst, kann dir etwas über deine Wünsche erzählen.", "Здесь Венера связывает симпатию с осознанным выбором. То, чему захочется посвятить свободный вечер, многое расскажет о твоих желаниях."]
    ],
    4: [
      ["Mars steht hier für den Moment, in dem aus einem stillen Wunsch eine sichtbare Handlung werden kann.", "Марс символизирует момент, когда тихое желание может превратиться в заметный поступок."],
      ["Mars bringt die Frage nach dem richtigen Tempo ins Spiel. Ein starker Impuls verdient eine kurze Pause vor der Antwort.", "Марс поднимает вопрос о темпе. При сильном порыве полезна короткая пауза перед ответом."],
      ["Mars bündelt den Drang, selbst etwas in Bewegung zu setzen. Eine Sache, für die du bisher auf Zustimmung gewartet hast, könnte jetzt deine eigene Entscheidung verlangen.", "Марс усиливает желание проявить инициативу. Дело, в котором до сих пор хотелось дождаться одобрения, может потребовать самостоятельного решения."]
    ],
    5: [
      ["Jupiter lädt dich ein, den Radius eines Vorhabens zu erweitern. Ein Gespräch außerhalb deines gewohnten Kreises könnte dafür der Anfang sein.", "Юпитер приглашает расширить замысел. Началом может стать разговор за пределами привычного круга."],
      ["Unter diesem Jupiterwinkel könnte eine Möglichkeit größer wirken, als der Alltag sie tragen kann. Gib der Idee zuerst einen überschaubaren Rahmen.", "При таком угле Юпитера замысел может оказаться шире повседневных возможностей. Для начала обозначь границы небольшого опыта."],
      ["Jupiter eröffnet in dieser Deutung eine neue Lernphase. Vielleicht gibt es ein Thema, bei dem du vom neugierigen Zuschauen zum eigenen Ausprobieren wechseln möchtest.", "В этом прочтении Юпитер открывает новый этап учёбы. Возможно, в давно интересующем тебя деле пришло время перейти от наблюдения к практике."]
    ],
    6: [
      ["Saturn steht für das, was durch Wiederholung verlässlich wird. Eine kleine Zusage, die du einhalten kannst, hat hier besonderes Gewicht.", "Сатурн символизирует надёжность, которая возникает благодаря повторению. Здесь особенно важно небольшое выполнимое обещание."],
      ["Saturn lenkt den Blick auf die Grenzen deiner Zeit. Ein bisher selbstverständlicher Anspruch könnte eine neue Absprache brauchen.", "Сатурн напоминает о пределах твоего времени. Возможно, привычные требования пора обсудить заново."],
      ["Saturn legt eine Bestandsaufnahme nahe. Was sich über längere Zeit bewährt hat, verdient vielleicht einen festen Platz in deinem Kalender.", "Сатурн предлагает подвести промежуточный итог. Делу, которое уже выдержало проверку временем, возможно, стоит отвести постоянное место в расписании."]
    ],
    7: [
      ["Uranus steht für die Freiheit, eine vertraute Rolle probeweise anders auszufüllen. Ein Experiment für wenige Tage kann überraschend viel zeigen.", "Уран даёт повод примерить непривычную роль. Даже несколько дней эксперимента могут многое прояснить."],
      ["Dieser Uranuswinkel berührt die Spannung zwischen Verlässlichkeit und Freiheit. Prüfe, welche Regel ihren ursprünglichen Zweck erfüllt hat.", "Этот угол Урана отражает противоречие между надёжностью и свободой. Подумай, какое правило уже выполнило свою задачу."],
      ["Uranus schärft den Blick für ungewohnte Möglichkeiten. Die beiläufige Idee eines anderen Menschen könnte dich auf einen Weg bringen, den du allein kaum erwogen hättest.", "Уран помогает заметить непривычные возможности. Случайная мысль собеседника может подсказать путь, который раньше не приходил тебе в голову."]
    ],
    8: [
      ["Neptun gibt in der astrologischen Deutung der Vorstellungskraft Raum. Halte einen flüchtigen Einfall fest, bevor du über seine Umsetzung entscheidest.", "Нептун в астрологическом прочтении даёт простор воображению. Сохрани мимолётную идею до того, как решать, стоит ли её воплощать."],
      ["Neptun macht die Grenze zwischen Wunsch und Beobachtung zum Thema. Eine direkte Nachfrage könnte eine lange Vermutung klären.", "Нептун обращает внимание на границу между желанием и наблюдением. Прямой вопрос поможет проверить давнюю догадку."],
      ["Neptun lenkt die Aufmerksamkeit auf ein Ideal, das dich schon länger begleitet. Wie sähe eine ganz gewöhnliche Woche aus, in der du ein Stück davon lebst?", "Нептун обращает внимание на давний идеал. Как выглядела бы обычная неделя, если бы часть этой мечты уже воплотилась?"]
    ],
    9: [
      ["Pluto steht hier für eine Veränderung, die lange im Stillen gereift ist. Was du heute anders bewertest, darf auch einen anderen Platz in deinem Leben bekommen.", "Плутон символизирует перемену, которая давно назревала. То, что теперь имеет для тебя другую ценность, может занять и другое место в жизни."],
      ["Dieser Plutowinkel lädt dich ein, auf den Wunsch nach Kontrolle zu achten. Vielleicht lässt sich eine Entscheidung mit jemandem teilen.", "Этот угол Плутона предлагает присмотреться к желанию всё контролировать. Возможно, решение удастся разделить с кем-то ещё."],
      ["Pluto steht an diesem Punkt für eine grundlegende Neubewertung. Eine alte Bindung oder ein Versprechen kann heute eine andere Bedeutung für dich haben als zu Beginn.", "В этой точке Плутон символизирует глубокую переоценку. Старая привязанность или обещание могут сегодня значить для тебя совсем другое, чем вначале."]
    ]
  };

  function render(chart) {
    const {bodies, signs, links} = tr(GermanReading, RussianReading);
    const events = chart.forecast;
    const name = i => i === 10 ? tr("Aszendent", "Асцендент") : bodies[i];
    const date = new Intl.DateTimeFormat(language, {day: "numeric", month: "long", timeZone: chart.place.zone});
    const monthName = new Intl.DateTimeFormat(language, {month: "long", timeZone: chart.place.zone});
    const isoDate = new Intl.DateTimeFormat("sv-SE", {timeZone: chart.place.zone, year: "numeric", month: "2-digit", day: "2-digit"});
    const mostFrequent = events.reduce((a,b) => b.variation > a.variation ? b : a);
    const highlights = events.filter(e => e.natal === mostFrequent.natal);
    const focus = tr(...topics[mostFrequent.natal][0]);
    const dates = new Intl.ListFormat(language).format(highlights.map(e => date.format(e.time)));
    const lead = tr(
      `„${focus}“ zieht sich als Thema durch dein Jahr. Besonders am ${dates} lohnt sich ein Blick darauf, was sich seit Jahresbeginn für dich verändert hat.`,
      `Одна из сквозных тем года — «${focus}». Обрати внимание на эти даты — ${dates}. Что к этому моменту изменилось для тебя с начала года?`
    );
    const uncertain = chart.estimated || chart.approximate;
    const caution = uncertain ? tr(
      "Die Geburtszeit ist unsicher. Mond und Aszendent bleiben als Bezugspunkte offen. Die genannten Tage können sich verschieben.",
      "Время рождения известно приблизительно. Луна и асцендент исключены из опорных точек. Даты могут сдвигаться."
    ) : "";
    const cards = events.map((e, month) => {
      const topic = topics[e.natal];
      const title = tr(...topic[0]);
      const prompt = tr(...topic[1 + e.variation % 3]);
      const interpretation = tr(...voices[e.mover][tone(e.angle)]);
      const zodiac = e.natal === 10 ? Sky.sign(chart.asc) : chart.points[e.natal].zodiac;
      const label = monthName.format(e.time);
      const aspect = links[e.angle][0] + " · " + (e.distance ? "≈ " : "") + e.angle + "°";
      const target = name(e.natal) + " (" + signs[zodiac] + ")";
      return `<article class="month" id="month-${month + 1}">
        <div class="month-label"><span>${label}</span><time datetime="${isoDate.format(e.time)}">${date.format(e.time)}</time></div>
        <h3>${title}</h3>
        <p class="contact">${name(e.mover)} → ${target}<br>${aspect}</p>
        <p>${interpretation}</p><p class="prompt">${prompt}</p>
      </article>`;
    }).join("");
    return `<div class="year-intro">
      <div class="eyebrow"><span class="flourish"></span>${tr("Jahreshoroskop", "Личный гороскоп")}</div>
      <h1 id="year-title">${tr("Dein Jahr", "Твой год")} <em>2027</em></h1>
      <p class="year-birth"></p>
      <p class="lead">${lead}</p>
      <p class="fine">${tr("Jeder Monat zeigt einen Transit, also einen Winkel zwischen einem Gestirn im Jahr 2027 und einer Position bei deiner Geburt. Der Pfeil führt zur Geburtsposition. Die Daten gelten am Geburtsort.",
        "Для каждого месяца выбран один транзит — угол между небесным телом в 2027 году и положением в момент рождения. Стрелка указывает на точку натальной карты. Даты даны по времени места рождения.")} ${caution}</p>
    </div>
    <div class="months">${cards}</div>
    <p class="fine">${tr("Die Deutungen geben Anregungen zur Selbstreflexion. Konkrete Ereignisse lassen sich astrologisch nicht verlässlich vorhersagen.",
      "Толкования дают повод для размышлений. Астрология не позволяет надёжно предсказывать конкретные события.")}</p>`;
  }

  return {calculate, render};
})();
