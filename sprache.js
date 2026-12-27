"use strict";

let language = "de";
function tr(de, ru) {
  return language === "ru" ? ru : de;
}

// Translate only fixed text. Inputs, buttons and their event handlers stay mounted.
const translatePage = (() => {
  const updates = [];
  function translate(selector, russian, attribute) {
    for (const element of document.querySelectorAll(selector)) {
      if (attribute) {
        const original = element.getAttribute(attribute);
        updates.push(() => element.setAttribute(attribute, tr(original, russian)));
      } else {
        const original = element.innerHTML;
        updates.push(() => { element.innerHTML = tr(original, russian); });
      }
    }
  }

  translate("title", "Небо рождения · Твой личный гороскоп");
  translate(".brand", "Небо рождения — к оракулу", "aria-label");
  translate("#brand-name", "Небо рождения");
  translate("#stern-zu", "Назад к данным");
  translate("#reise-weiter", "Пропустить");
  translate("nav", "Главное меню", "aria-label");
  translate(".languages", "Язык", "aria-label");
  translate("#home-link", "Оракул");
  translate("#signs-link", "Знаки зодиака");
  translate("#about-link", "Об оракуле");
  translate("#heading", "Твой личный<br>гороскоп");
  translate(".subtitle", "Открой свою натальную карту и личный гороскоп на 2027 год.");
  translate('label[for="date"]', "Дата рождения");
  translate("#date", "ДД.ММ.ГГГГ", "placeholder");
  translate('[data-for="calendar-picker"]', "Открыть календарь", "aria-label");
  translate('label[for="time"]', "Время рождения");
  translate("#time", "ЧЧ:ММ", "placeholder");
  translate("#time-info", "Как указать время рождения", "aria-label");
  translate('[data-for="clock-picker"]', "Выбрать время", "aria-label");
  translate("#time-tip", "Укажи местное время на день рождения. Помнишь только, светло было или темно? Оставь время пустым, выбери дату и место. Время рассвета и заката поможет сузить поиск.");
  translate("#time-hint", "Для расчёта восхода и заката достаточно даты и места.");
  translate("#estimate-label span", "Время примерное");
  translate("#range-label span", "Указать интервал");
  translate('label[for="time-from"]', "С");
  translate('label[for="time-until"]', "До");
  translate('[data-for="from-picker"]', "Выбрать начало интервала", "aria-label");
  translate('[data-for="until-picker"]', "Выбрать конец интервала", "aria-label");
  translate("#natal-switch", "Натальная карта");
  translate("#year-switch", "Гороскоп на 2027 год");
  translate('label[for="town"], legend', "Место рождения");
  translate("#town", "Введи город или посёлок", "placeholder");
  translate("#town-toggle", "Открыть список городов", "aria-label");
  translate("#places", "Подходящие места", "aria-label");
  translate("#custom", "Ввести координаты вручную");
  translate("#search-again", "Поиск по названию");
  translate('label[for="latitude"]', "Широта (юг −)");
  translate('label[for="longitude"]', "Долгота (запад −)");
  translate("#latitude", "Напр. 52,52", "placeholder");
  translate("#longitude", "Напр. 13,405", "placeholder");
  translate('label[for="zone"]', "Часовой пояс места рождения");
  translate('label[for="offset"]', "Это время встречалось дважды. Какой вариант выбрать?");
  translate("#birth .primary", '<svg><use href="#spark"/></svg>Составить гороскоп');
  translate(".privacy", '<svg><use href="#lock"/></svg>Данные остаются на твоём устройстве.');
  translate("#art", "Познакомься с двенадцатью знаками зодиака", "aria-label");
  translate("#edit", '<svg><use href="#arrow"/></svg>Изменить данные');
  translate("#print", '<svg><use href="#printer"/></svg>Печать');
  translate(".summary .eyebrow", 'Твоя натальная карта');
  translate("#chart", "Карта неба. Положения планет и углы между ними приведены ниже.", "aria-label");
  translate("#restart", "Новый гороскоп");
  translate("#method", "Как устроен расчёт?");
  translate("#close", "Закрыть", "aria-label");
  translate("#all-signs", "Выбрать знак зодиака", "aria-label");
  translate("#try", 'Открыть пример гороскопа <span aria-hidden="true">→</span>');

  const about = [
    "Выбери место рождения из списка и укажи дату. Если знаешь время, введи его так, как его показывали местные часы. «Небо рождения» учитывает часовой пояс и переход на летнее время.",
    "Как устроен расчёт?",
    "«Небо рождения» вычисляет, где на небе находились Солнце, Луна, семь других планет и карликовая планета Плутон. В западной астрологии видимый путь Солнца делят на двенадцать равных знаков, начиная от точки весеннего равноденствия.",
    "<strong>Асцендент</strong> — точка этого пути, которая в момент рождения восходила на востоке. Её знак образует первый из двенадцати <strong>домов</strong>. Здесь каждый дом совпадает с целым знаком и символизирует одну из областей жизни.",
    "<strong>Аспекты</strong> — особые углы между небесными телами. Здесь учитываются углы 0°, 60°, 90°, 120° и 180°. Допустимое отклонение составляет 6°, для угла 60° — 4°. Если в паре есть Солнце или Луна, к допуску добавляются ещё 2°.",
    "«Было уже темно»",
    "Такое воспоминание помогает сузить поиск. Сразу после заката ещё светло. Для ориентира «Небо рождения» показывает время <strong>гражданских сумерек</strong>. Они заканчиваются вечером и начинаются утром, когда центр Солнца находится на шесть градусов ниже горизонта. Вечером после этого на небе ещё может оставаться свет.",
    "Расчёт дан по местному времени для открытого горизонта. Горы, здания и облака меняют восприятие света. В высоких широтах Солнце иногда остаётся над горизонтом или под ним целые сутки.",
    "На что влияет время рождения?",
    "Если оставить поле пустым, карта покажет небо в полдень для ориентира. Если за сутки небесное тело меняет знак, в описании будут оба варианта. Асцендент и дома в этом случае не определяются.",
    "Выбери «Время примерное», чтобы сравнить разные варианты. Если известен интервал, укажи самое раннее и самое позднее возможное время рождения. «Небо рождения» покажет, когда менялся асцендент. Для карты берётся середина интервала.",
    "Твой гороскоп на 2027 год",
    "Транзит — это угол между положением небесного тела в выбранный момент и точкой натальной карты. «Небо рождения» выбирает по одному такому событию на каждый месяц. Даты указаны в часовом поясе места рождения. Если время рождения известно приблизительно, даты тоже могут сдвигаться.",
    "Как читать гороскоп?",
    "Положения небесных тел рассчитаны астрономически. Толкования основаны на астрологических традициях и служат поводом для размышлений. Способность астрологии предсказывать события или определять характер научно не подтверждена.",
    "Данные и источники",
    "Данные о рождении обрабатываются только в браузере. Сайт запоминает лишь язык и тему оформления. Он размещён на GitHub Pages. При открытии страницы GitHub обрабатывает технические данные, например твой IP-адрес. Сведения о часовых поясах в прошлом могут различаться в зависимости от браузера.",
    'Расчёты выполнены с помощью <a href="https://github.com/cosinekitty/astronomy" target="_blank" rel="noopener noreferrer">Astronomy Engine</a> 2.1.19. Определения <a href="https://aa.usno.navy.mil/faq/RST_defs" target="_blank" rel="noopener noreferrer">восхода, заката и сумерек</a> взяты у Военно-морской обсерватории США. Географические названия и часовые пояса из <a href="https://www.geonames.org/" target="_blank" rel="noopener noreferrer">GeoNames</a> (выборка с дополнительными именами для поиска, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>). Звёзды — из каталога XHIP (Андерсон и Фрэнсис, 2012) через <a href="https://github.com/ofrohn/d3-celestial" target="_blank" rel="noopener noreferrer">d3-celestial</a> (© 2015 Olaf Frohn, <a href="lib/sterne.js" target="_blank">лицензия BSD</a>).'
  ];
  document.querySelectorAll("#explanation p, #explanation h3").forEach((el, i) => {
    const original = el.innerHTML;
    updates.push(() => { el.innerHTML = tr(original, about[i]); });
  });
  return () => {
    document.documentElement.lang = language;
    for (const update of updates) update();
    for (const button of document.querySelectorAll(".languages button")) {
      button.setAttribute("aria-pressed", String(button.lang === language));
    }
  };
})();
