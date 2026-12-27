"use strict";

const GermanReading = (() => {
  const signs = ["Widder", "Stier", "Zwillinge", "Krebs", "Löwe", "Jungfrau", "Waage", "Skorpion", "Schütze", "Steinbock", "Wassermann", "Fische"];
  const bodies = ["Sonne", "Mond", "Merkur", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptun", "Pluto"];
  const elements = ["Feuer", "Erde", "Luft", "Wasser"];
  const where = ["im Widder", "im Stier", "in den Zwillingen", "im Krebs", "im Löwen", "in der Jungfrau", "in der Waage", "im Skorpion", "im Schützen", "im Steinbock", "im Wassermann", "in den Fischen"];
  const themes = ["Aufbruch", "Beständigkeit", "Neugier", "Geborgenheit", "Ausdruckskraft", "Sorgfalt", "Balance", "Tiefgang", "Weitblick", "Ausdauer", "Freiheit", "Feingefühl"];
  const solar = [
    "Während eine Runde noch über den besten Anfang berät, hast du vielleicht schon einen ersten Versuch gemacht. So erfahren auch die anderen, was möglich ist. Spannend wird es für dich dort, wo nach dem Aufbruch Geduld gefragt ist.",
    "Ob eine Idee zu dir passt, zeigt sich oft erst im Alltag. Was mit zehn Minuten am Morgen beginnt, kann über Jahre zu einem wichtigen Teil deines Lebens werden. Gerade diese leise Art, etwas aufzubauen, liegt dir.",
    "Mitunter kennst du deine eigene Meinung erst, nachdem du sie im Gespräch zweimal geändert hast. Eine gute Gegenfrage reizt dich, weil sie eine weitere Seite an etwas Vertrautem sichtbar macht.",
    "Du bemerkst, wer in einer Runde noch keinen Platz gefunden hat. Vielleicht erinnerst du dich an eine Geschichte vom letzten Treffen und fragst nach, wie sie ausging. Mit solchen Kleinigkeiten gibst du Menschen das Gefühl, dazuzugehören.",
    "In dem, was du tust, soll deine Handschrift erkennbar sein. Wenn du dich traust, einen unfertigen Entwurf zu zeigen oder als Erstes das Wort zu ergreifen, erleichterst du oft auch anderen den eigenen Auftritt.",
    "Dein Blick bleibt an der Stelle hängen, an der etwas hakt. Eine verständlichere Erklärung, ein besserer Ablauf, ein gut gesetztes Wort – für dich zählt, ob es danach für jemanden leichter wird.",
    "Du hörst in einem Streit oft den berechtigten Wunsch auf beiden Seiten. Dabei kann die eigene Stimme leise werden. Was würdest du vorschlagen, wenn auch deine Wünsche ausdrücklich mit am Tisch säßen?",
    "Dich interessiert, warum eine Entscheidung gerade jetzt fällt und was dabei unausgesprochen bleibt. Wenn du einem Menschen vertraust, gehst du im Gespräch gern bis zu dem Punkt, an dem sich für euch beide etwas klärt.",
    "Du fühlst dich besonders lebendig, wenn eine Erfahrung deine Sicht auf etwas Vertrautes verändert. Dafür reicht manchmal ein Abend mit jemandem, der sein Leben nach ganz anderen Regeln gestaltet.",
    "Du kannst dir vorstellen, was aus vielen kleinen Schritten in ein paar Jahren werden könnte. Besonders viel bedeutet dir ein Ergebnis, das noch trägt, wenn du deine Aufmerksamkeit längst einer anderen Aufgabe widmest.",
    "Dir fällt auf, wenn eine Gewohnheit nur noch deshalb gilt, weil sie nie jemand infrage gestellt hat. Dein Einwand kann Menschen zusammenbringen, die längst auf eine Gelegenheit gewartet haben, es anders zu versuchen.",
    "Oft spürst du zuerst die Atmosphäre einer Begegnung und findest erst später Worte dafür. Ein Bild, eine Geschichte oder ein Lied kann dir plötzlich zeigen, was dich an diesem Augenblick so berührt hat."
  ];
  const lunar = [
    "Wenn dich etwas aufwühlt, möchtest du vielleicht sofort handeln. Nach einem kurzen Spaziergang lässt sich oft besser erkennen, was vom ersten Impuls bleibt und was dir daran wirklich wichtig ist.",
    "Vertraute Sinneseindrücke erden dich. Nach einem unruhigen Tag gibt dir ein gleichbleibendes Ritual oft mehr Halt als ein weiterer Plan.",
    "Du sortierst Gefühle, indem du sie benennst. Schon ein Gespräch, in dem du laut denken darfst, kann eine diffuse Stimmung klären.",
    "Nähe entsteht für dich aus kleinen Zeichen der Vertrautheit. Nach anstrengenden Begegnungen brauchst du einen Ort, an dem du selbst umsorgt wirst.",
    "Du blühst auf, wenn deine Freude ein Echo findet. Ein konkretes Zeichen der Wertschätzung kann dich tiefer berühren, als du zeigst.",
    "Bei innerer Unruhe suchst du etwas Überschaubares, das du ordnen kannst. Manchmal braucht ein Gefühl erst Aufmerksamkeit, bevor eine Lösung hilft.",
    "Der Ton eines Gesprächs klingt bei dir lange nach. Ein ruhiger Austausch, in dem beide Seiten ausreden können, bringt dich wieder ins Gleichgewicht.",
    "Du öffnest dich, wenn auch schwierige Gefühle Platz haben. Eine klare, ehrliche Antwort gibt dir eher Sicherheit als eine höfliche Andeutung.",
    "Wenn die Erwartungen anderer dich einengen, brauchst du etwas Abstand. Eine ungewohnte Strecke oder ein freier Nachmittag kann dir das Gefühl zurückgeben, selbst über die nächste Richtung zu entscheiden.",
    "Es beruhigt dich, zu wissen, worauf du zählen kannst. Gerade wenn du viel trägst, tut dir eine konkrete, verlässliche Zusage gut.",
    "Du brauchst die Freiheit, eine Empfindung erst einmal aus der Distanz zu betrachten. Freundschaften mit Raum für Eigenheiten geben dir Rückhalt.",
    "Du nimmst Stimmungen leicht mit nach Hause. Ein stiller Moment allein hilft dir zu spüren, was davon tatsächlich zu dir gehört."
  ];
  const rising = [
    "Du setzt bei neuen Begegnungen gern den ersten Impuls. Ein direkter Vorschlag ist oft deine Art, das Eis zu brechen.",
    "Du lässt eine neue Situation auf dich wirken und vermittelst dabei Ruhe. Vertrauen entsteht für dich Schritt für Schritt.",
    "Du knüpfst über Fragen Kontakt und findest rasch ein gemeinsames Thema. Mit Humor kannst du Unsicherheit überbrücken.",
    "Du liest zuerst die Stimmung im Raum. Eine kleine aufmerksame Geste ist oft deine Einladung zum näheren Kennenlernen.",
    "Du trittst mit spürbarer Präsenz auf. Wenn du jemanden herzlich begrüßt, setzt du oft schon den Ton der Begegnung.",
    "Du beobachtest genau und entdeckst schnell, wo Hilfe gebraucht wird. Andere lernen dich oft über deine praktischen Ideen kennen.",
    "Du schaffst Kontakt, indem du auf dein Gegenüber eingehst. Selbst in einer fremden Runde findest du oft den verbindenden Punkt.",
    "Du prüfst in einer Begegnung erst, wie viel Offenheit sie trägt. Dein konzentrierter Blick kann andere zu überraschend ehrlichen Antworten einladen.",
    "Du gehst mit einer offenen Frage oder einer Geschichte auf andere zu. So wird aus einer Vorstellung schnell ein Austausch über Möglichkeiten.",
    "Du verschaffst dir zuerst einen Überblick über Erwartungen und Rollen. Auf andere wirkst du dadurch oft früher sicher, als du dich selbst fühlst.",
    "Du begegnest Menschen gern auf Augenhöhe und mit einem ungewöhnlichen Gedanken. Deine Eigenständigkeit zeigt sich schon im ersten Gespräch.",
    "Du stellst dich fein auf dein Gegenüber ein. Ein Moment der Stille kann für dich genauso viel Kontakt schaffen wie eine Frage."
  ];
  const communication = [
    "Du kommst schnell zum Punkt. In einer hitzigen Diskussion hilft dir eine Rückfrage, bevor du den nächsten Vorschlag machst.",
    "Du prüfst eine Behauptung gern an einem greifbaren Beispiel. Was du einmal gründlich durchdacht hast, kannst du anderen geduldig erklären.",
    "Dir fällt auf, was zwei scheinbar entfernte Themen verbindet. Eine präzise Frage hilft dir, aus vielen interessanten Spuren eine auszuwählen.",
    "Du erinnerst dich an den Tonfall einer Bemerkung oft ebenso gut wie an den Inhalt. Persönliche Geschichten machen dein Anliegen für andere verständlich.",
    "Du erzählst anschaulich und gibst einem abstrakten Gedanken ein Gesicht. Deine Begeisterung wirkt besonders einladend, wenn du Raum für Antworten lässt.",
    "Du hörst genau hin, wenn eine Erklärung Lücken hat. Deine Rückfragen bringen Ordnung in ein Gespräch, das sich gerade im Kreis dreht.",
    "Du kannst eine umstrittene Idee so formulieren, dass beide Seiten weiterreden. Sag am Ende auch, welchen Vorschlag du selbst bevorzugst.",
    "Du fragst nach, wo andere einen Widerspruch übergehen. Gib deinem Gegenüber Zeit, auch auf die zweite, schwierigere Frage zu antworten.",
    "Du beginnst mit dem großen Zusammenhang. Wer dir folgen will, freut sich über ein konkretes Beispiel auf dem Weg dorthin.",
    "Du sortierst Gedanken nach ihrer Umsetzbarkeit. In Gesprächen willst du wissen, was aus einer guten Idee als Nächstes wird.",
    "Du stellst gern eine gemeinsame Annahme auf den Prüfstand. Deine ungewöhnlichste Idee wird zugänglicher, wenn du den gedanklichen Weg dorthin erzählst.",
    "Du findest Bilder für Empfindungen, die schwer zu fassen sind. Bei Absprachen lohnt es sich, das gemeinsam Verstandene in einem Satz festzuhalten."
  ];
  const affection = [
    "Du zeigst Interesse gern durch eine direkte Einladung. Auch in vertrauten Beziehungen können spontane gemeinsame Anfänge den Funken lebendig halten.",
    "Verlässlichkeit hat für dich eine sinnliche Seite. Zeit für ein gemeinsames Essen oder einen langen Spaziergang ist eine Art, Zuneigung zu zeigen.",
    "Ein Gespräch, das unerwartete Wendungen nimmt, kann dich ebenso anziehen wie eine schöne Geste. Neugier hält deine Beziehungen lebendig.",
    "Du zeigst Nähe, indem du dich an kleine Vorlieben erinnerst. Es berührt dich besonders, wenn jemand mit derselben Aufmerksamkeit auf dich achtet.",
    "Du feierst die Menschen, die du liebst, gern sichtbar. Auch du möchtest spüren, dass sich jemand ganz bewusst für dich entscheidet.",
    "Zuneigung zeigt sich für dich oft darin, dass jemand mitdenkt. Sprich aus, welche deiner vielen kleinen Gesten besonders viel Herz enthält.",
    "Du genießt Begegnungen, bei denen beide den Ton mitbestimmen. Ein klar ausgesprochener Wunsch kann dabei mehr Nähe schaffen als vorsichtige Anpassung.",
    "Verbindlichkeit entsteht für dich, wenn ihr euch auch verletzliche Seiten zeigen könnt. Ein gehaltenes Versprechen wiegt für dich schwer.",
    "Du fühlst dich Menschen nah, mit denen du etwas entdecken kannst. Eine gemeinsame Reise beginnt manchmal schon mit einer ungewöhnlichen Frage.",
    "Du vertraust einer Zuneigung, die sich über längere Zeit in Taten zeigt. Gemeinsame Pläne können für dich eine Form von Liebeserklärung sein.",
    "Freundschaft ist für dich ein wichtiger Teil der Anziehung. Nähe wächst, wenn beide eigene Interessen behalten und einander davon erzählen.",
    "Du spürst oft, was ein anderer Mensch sich wünschen könnte. Frag gelegentlich nach, ob deine Vorstellung und der tatsächliche Wunsch zusammenpassen."
  ];
  const drive = [
    "Eine klare Herausforderung bringt dich in Schwung. Lege schon beim Start fest, wie du die letzte, weniger aufregende Etappe angehen willst.",
    "Du kommst am besten in Gang, wenn du den Wert einer Aufgabe erkennst. Hast du deinen Rhythmus gefunden, hältst du auch lange Strecken durch.",
    "Deine Energie springt an, wenn du etwas herausfinden kannst. Ein kurzer Versuch mit einem klaren Ende schützt dich davor, zu viele Spuren gleichzeitig zu verfolgen.",
    "Wenn es um Menschen oder Orte geht, die dir etwas bedeuten, mobilisierst du Reserven. Benenne deine Grenze früh, bevor sich Ärger anstaut.",
    "Du setzt viel Kraft frei, wenn du einer Aufgabe deine eigene Handschrift geben darfst. Ein sichtbares Ziel hilft dir, dranzubleiben.",
    "Du packst große Aufgaben an, indem du den nächsten sinnvollen Handgriff findest. Definiere vorab, woran du erkennst, dass etwas fertig ist.",
    "Du handelst gern im Zusammenspiel mit anderen. Wenn eine Entscheidung stockt, kann ein eigener erster Vorschlag die Verhandlung wieder in Gang bringen.",
    "Ein schwieriges Problem bündelt deine Aufmerksamkeit. Prüfe zwischendurch, ob das Ziel den Kraftaufwand weiterhin rechtfertigt.",
    "Eine überzeugende Idee kann dich sofort in Bewegung bringen. Für die Strecke nach dem ersten Aufbruch helfen dir kleine erreichbare Zwischenziele.",
    "Du teilst deine Kräfte so ein, dass sie auch für anspruchsvolle Vorhaben reichen. Plane Pausen so verbindlich ein wie die nächste Etappe.",
    "Du wirst aktiv, wenn du einen eigenen Weg ausprobieren darfst. Besonders viel Ausdauer entwickelst du für Veränderungen, die auch anderen Spielraum eröffnen.",
    "Eine Stimmung oder ein inneres Bild kann dich für Stunden in eine Aufgabe ziehen. An stilleren Tagen hilft ein vertrauter Anfang, etwa die erste Zeile zu schreiben oder das Werkzeug bereitzulegen."
  ];
  const questions = [
    "Wo würde ein erster Versuch dir mehr Klarheit bringen als weiteres Abwägen?",
    "Welche vertraute Gewohnheit gibt dir noch Kraft und welche kostet dich inzwischen mehr, als sie dir gibt?",
    "Welche offene Frage würdest du gern mit jemandem besprechen, der ganz anders denkt als du?",
    "Welche Art von Fürsorge gibst du anderen und wünschst sie dir selbst gerade?",
    "Was würdest du gern zeigen, auch wenn dir niemand dafür Beifall verspricht?",
    "Bei welcher Aufgabe wäre ein gutes Ergebnis heute schon genug?",
    "Wie würdest du entscheiden, wenn deine eigene Stimme so viel zählte wie die der anderen?",
    "In welchem Gespräch möchtest du den Punkt ansprechen, um den ihr beide bisher kreist?",
    "Welche Erfahrung könnte eine deiner festen Überzeugungen auf eine gute Weise ins Wanken bringen?",
    "Welchen kleinen Fortschritt könntest du heute schon würdigen?",
    "Welche ungeschriebene Regel würdest du in deinem Umfeld gern ändern?",
    "Wann hast du zuletzt eine fremde Stimmung übernommen und was hat dich zu dir zurückgebracht?"
  ];
  const houses = [
    "Auftreten und Selbstbild", "Werte und Besitz", "Lernen und Austausch", "Zuhause und Herkunft",
    "Kreativität und Freude", "Alltag und Gewohnheiten", "Partnerschaft", "Vertrauen und gemeinsame Werte",
    "Reisen und Weltbild", "Berufung und Öffentlichkeit", "Freundschaften und Gemeinschaft", "Rückzug und innere Einkehr"
  ];
  const houseFocus = [
    "Wie du einen Raum betrittst, grüßt oder eine Entscheidung aussprichst, verrät oft schon viel von dem, was dir wichtig ist.",
    "Andere erfahren viel über dich, wenn sie sehen, wofür du dir Zeit nimmst und was du mit besonderer Sorgfalt behandelst.",
    "Deine Art, eine Frage zu stellen oder eine Geschichte zu erzählen, prägt den ersten Eindruck besonders stark.",
    "Eine vertraute Seite von dir zeigt sich, wenn du Menschen zu dir einlädst oder von deiner Herkunft erzählst.",
    "Wenn du spielst, scherzt oder etwas Eigenes vorstellst, lernen andere dich oft schneller kennen als in einer förmlichen Runde.",
    "Wer einmal mit dir eine alltägliche Aufgabe geteilt hat, kennt dich womöglich besser als nach einem langen Gespräch über dich selbst.",
    "Im Gespräch zu zweit zeigst du besonders deutlich, wie du auf andere eingehst und wo du selbst Stellung beziehst.",
    "Bei einer neuen Begegnung dürfte für dich früh eine stille Frage mitschwingen. Was von mir kann ich diesem Menschen anvertrauen?",
    "Erzählst du von einer Reise oder einer Überzeugung, die sich verändert hat, wird dein Blick auf die Welt für andere greifbar.",
    "Wie du Verantwortung übernimmst, kann den Eindruck prägen, den andere von dir mit nach Hause nehmen.",
    "Im Freundeskreis oder bei einer gemeinsamen Idee erleben andere besonders deutlich, welche Rolle du von dir aus übernimmst.",
    "Ein Teil deiner Persönlichkeit wird erst sichtbar, wenn eine Begegnung Raum für Pausen lässt und niemand etwas vorführen muss."
  ];

  // The row describes the solar element, the column the lunar element.
  const combinations = [
    [
      "Tatendrang und Gefühl geben einander Schwung. Wenn dich etwas begeistert, willst du sofort loslegen. Eine Nacht Bedenkzeit zeigt dir, welche Idee auch morgen noch trägt.",
      "Während ein Teil von dir schon loslegen möchte, prüft ein anderer noch, worauf Verlass ist. Vielleicht kennst du den Moment, in dem eine Idee plötzlich leicht wird, weil du sie erst einmal für einen einzigen Tag ausprobieren kannst.",
      "Dein Tatendrang sucht ein Gegenüber, das mitdenkt. Sprich eine neue Idee einmal laut aus, bevor du dich festlegst.",
      "Du gehst gern voran, spürst aber lange nach, was eine Entscheidung mit dir und anderen macht. Plane nach einem mutigen Schritt etwas Ruhe ein."
    ],
    [
      "Du baust gern auf Bewährtem auf, während dein Gefühl Abwechslung sucht. Ein fest vereinbarter Freiraum für spontane Ideen verbindet beides.",
      "Deine Ziele und dein Bedürfnis nach Halt greifen ineinander. Selbst ein großer Wunsch wird greifbar, wenn du ihm eine kleine tägliche Gewohnheit widmest.",
      "Du möchtest Ergebnisse sehen, brauchst innerlich aber verschiedene Perspektiven. Ein Gespräch vor der Entscheidung kann dir zeigen, wo dein Plan beweglich bleiben darf.",
      "Du gibst Gefühlen gern eine praktische Form. Hinter der Frage „Was kann ich dir abnehmen?“ steckt manchmal ein leises „Du bist mir wichtig“. Wie verändert sich das Gespräch, wenn du auch den zweiten Satz aussprichst?"
    ],
    [
      "Du denkst in Möglichkeiten, dein Gefühl drängt zur Tat. Probiere eine deiner Ideen im Kleinen aus, solange sie dich noch begeistert.",
      "Dein Kopf sucht neue Anregungen und dein Gefühl vertraute Abläufe. Ein fester Ort für wechselnde Projekte kann beides verbinden.",
      "Gedanken und Gefühle klären sich für dich im Austausch. Nach einem intensiven Gespräch hilft ein stiller Moment, die eigene Stimme wieder deutlich zu hören.",
      "Du kannst eine Situation aus vielen Blickwinkeln erklären und trotzdem emotional an ihr hängen. Gib dem Gefühl einen Namen, bevor du es einordnest."
    ],
    [
      "Du nimmst Stimmungen fein wahr und möchtest bei innerer Unruhe rasch handeln. Prüfe kurz, ob der nächste Schritt deinem eigenen Wunsch entspricht.",
      "Du spürst vieles früh und findest Halt im Greifbaren. Ein verlässliches Ritual kann dir helfen, auch starke Eindrücke in Ruhe zu verarbeiten.",
      "Du verlässt dich auf dein Gespür, brauchst aber Worte, um Erlebtes einzuordnen. Erzähle jemandem von einer Beobachtung, ohne sie gleich erklären zu müssen.",
      "Deine Wahrnehmung und deine Gefühle liegen eng beieinander. Wenn dich eine Stimmung ganz einnimmt, kann ein bewusster Rückzug den Blick wieder weiten."
    ]
  ];
  const meanings = ["dein Wille", "dein Bedürfnis nach Sicherheit", "deine Art zu denken", "dein Wunsch nach Nähe", "dein Antrieb", "deine Zuversicht", "dein Pflichtgefühl", "dein Freiheitsdrang", "deine Vorstellungskraft", "dein Wunsch nach Veränderung"];
  const links = {
    0: ["Konjunktion", "sind in dieser Deutung eng miteinander verbunden"],
    60: ["Sextil", "können sich gut ergänzen, wenn du beiden bewusst Platz gibst"],
    90: ["Quadrat", "können einander im Weg stehen"],
    120: ["Trigon", "greifen oft so mühelos ineinander, dass du es kaum bemerkst"],
    180: ["Opposition", "ziehen dich manchmal in verschiedene Richtungen"]
  };
  const prompts = [
    "Welche Entscheidung würdest du auch dann treffen, wenn niemand davon erführe?",
    "Was hat dir bei deiner letzten großen Entscheidung Sicherheit gegeben?",
    "Wie würdest du diesen Gedanken jemandem erklären, der mit dir am Küchentisch sitzt?",
    "Welche kleine Bitte könnte eure nächste Begegnung persönlicher machen?",
    "Womit könntest du in zehn Minuten anfangen?",
    "Woran würdest du merken, dass du dir diesmal mehr zutrauen kannst?",
    "Welche Zusage kannst du auch in einer besonders vollen Woche halten?",
    "An welcher Stelle wünschst du dir gerade mehr Spielraum?",
    "Was davon hat dein Gegenüber selbst ausgesprochen und was hast du dir ausgemalt?",
    "Was darf zu Ende gehen, damit Platz für etwas entsteht, das dir wichtiger geworden ist?"
  ];
  return { signs, where, bodies, elements, themes, solar, lunar, rising, communication,
    affection, drive, questions, houses, houseFocus, combinations, meanings, links, prompts };
})();

const Reading = (() => {
  const rulerIndex = [4, 3, 2, 1, 0, 2, 3, 4, 5, 6, 6, 5];
  const copy = () => tr(GermanReading, RussianReading);

  function degrees(number) {
    const minutes = Math.floor(number * 60);
    return Math.floor(minutes / 60) + "° " + String(minutes % 60).padStart(2, "0") + "′";
  }

  function signText(point) {
    return point.signs.map(index => copy().signs[index]).join(tr(" oder ", " или "));
  }

  function glossary(index) {
    const { signs, elements, bodies, solar, lunar, rising } = copy();
    return `<h3>${signs[index]}</h3>
      <p class="meta">${tr("Element", "Стихия")} ${elements[index % 4]} · ${tr("Traditionell zugeordnet", "Управитель")} · ${bodies[rulerIndex[index]]}</p>
      <p>${solar[index]}</p><p><strong>${tr("Mond in diesem Zeichen", "Луна в этом знаке")}</strong> · ${lunar[index]}</p>
      <p><strong>${tr("Als Aszendent", "В роли асцендента")}</strong> · ${rising[index]}</p>`;
  }

  function article(title, meta, body) {
    return `<article><div><h3>${title}</h3><small>${meta}</small></div><div>${body}</div></article>`;
  }

  function houseLabel(house) {
    return house + tr(". Haus · ", "-й дом · ") + copy().houses[house - 1];
  }

  function placement(point, title, description, reference) {
    const { signs, where, bodies } = copy();
    const { house, longitude, signs: variants } = point;
    const position = degrees(longitude % 30) + (reference ? tr(" um ", " в ") + reference : "");
    const meta = [title, variants.length === 1 && position, house && houseLabel(house)].filter(Boolean).join(" · ");
    const body = variants.map(index => {
      const prefix = variants.length === 1 ? "" : `<strong>${signs[index]}</strong> · `;
      return `<p>${prefix}${description[index]}</p>`;
    }).join("");
    return article(bodies[point.index] + " " + variants.map(i => where[i]).join(tr(" oder ", " или ")), meta, body);
  }

  function overview(data) {
    const { signs, themes, combinations, where } = copy();
    const [sun, moon] = data.points;
    const changing = sun.signs.length > 1 || moon.signs.length > 1;
    let title = themes[sun.zodiac] + tr(" & " + themes[moon.zodiac], " и " + themes[moon.zodiac].toLowerCase());
    let synthesis = combinations[sun.zodiac % 4][moon.zodiac % 4];
    if (sun.zodiac === moon.zodiac) {
      title = tr("Zweimal " + signs[sun.zodiac], "Солнце и Луна " + where[sun.zodiac]);
      synthesis = tr("Sonne und Mond stehen im selben Zeichen. Was du anstrebst und was dir innerlich Halt gibt, liegt dadurch oft nah beieinander. ",
        "Солнце и Луна в одном знаке. Твои стремления и то, что даёт тебе внутреннюю опору, часто близки. ") + synthesis;
    }
    if (changing) {
      title = tr("Ein Tag im Übergang", "На смене знаков");
      const changes = [];
      for (const point of [sun, moon]) {
        const name = point === sun ? tr("Die Sonne", "Солнце") : tr("Der Mond", "Луна");
        if (point.signs.length > 1) {
          changes.push(name + tr(" wechselt das Zeichen", " меняет знак") + " (" + point.signs.map(i => signs[i]).join(" → ") + ").");
        } else {
          const span = data.range ? tr(" bleibt in diesem Zeitraum ", " в это время остаётся ") : tr(" bleibt den ganzen Tag ", " весь день остаётся ");
          changes.push(name + span + where[point.zodiac] + ".");
        }
      }
      synthesis = changes.join(" ") + tr(" Unten findest du beide Deutungen in zeitlicher Reihenfolge.",
        " Ниже приведены оба толкования в порядке смены знаков.");
    }
    // Je Eintrag: Name, Text, mögliche Zeichen in zeitlicher Reihenfolge
    const rising = data.asc !== null ? [Sky.sign(data.asc)] : [...new Set(data.range?.windows.map(w => w.zodiac))];
    const trio = [
      [tr("Sonnenzeichen", "Знак Солнца"), signText(sun), sun.signs],
      [tr("Mondzeichen", "Знак Луны"), signText(moon), moon.signs],
      [tr("Aszendent", "Асцендент"), !rising.length ? tr("noch offen", "пока неизвестен")
        : rising.length > 2 ? tr("mehrere möglich", "несколько вариантов") : signText({ signs: rising }), rising]
    ];
    return { title, synthesis, trio };
  }

  function clockLabel(wall, seconds = false) {
    return new Date(wall).toISOString().slice(11, seconds ? 19 : 16);
  }

  function rangeText(range) {
    const { signs, rising } = copy();
    const different = new Set(range.windows.map(w => w.zodiac)).size;
    const title = different === 1 ? tr("Ein Aszendent im gesamten Zeitraum", "Один асцендент на весь интервал")
      : tr("Mögliche Aszendenten", "Возможные асценденты");
    const minute = 60000;
    const day = 86400000;
    const base = Math.floor(range.from / day);
    const round = t => Math.round(t / minute) * minute;
    const seconds = range.windows.some(w => round(w.end + w.offset) === round(w.start + w.offset));
    const dateTime = time => {
      const stamp = seconds ? time : round(time);
      return clockLabel(stamp, seconds) + (Math.floor(stamp / day) > base ? " (+1)" : "");
    };
    const rows = range.windows.map(w => {
      const zone = range.slices.length > 1 ? `<small>${Sky.offsetText(w.offset)}</small>` : "";
      return `<details><summary><span>${dateTime(w.start + w.offset)} – ${dateTime(w.end + w.offset)}${zone}</span>
        <strong>${signs[w.zodiac]}</strong></summary><p>${rising[w.zodiac]}</p></details>`;
    }).join("");
    const notes = [tr("Ortszeit, gerundet. Tippe auf ein Zeichen für die Deutung.", "Местное время округлено. Нажми на знак, чтобы прочитать толкование.")];
    if (Math.floor(range.until / day) > base) notes.push(tr("(+1) bedeutet Folgetag.", "(+1) означает следующий день."));
    if (range.slices.length > 1) notes.push(tr("Die Uhr wurde umgestellt. UTC bezeichnet die Weltzeit.", "В этот день переводили часы. UTC — всемирное время."));
    return `<h2>${title}</h2>${rows}<p class="fine">${notes.join(" ")}</p>`;
  }

  function aspectText(aspect, index, selected) {
    const { bodies, meanings, links, prompts } = copy();
    const { i, j, angle, deviation } = aspect;
    const [name, phrase] = links[angle];
    const message = meanings[i] + tr(" und ", " и ") + meanings[j] + " " + phrase + ".";
    const repeated = selected.slice(0, index).some(other => other.j === j);
    const prompt = prompts[repeated ? i : j];
    return article(bodies[i] + " &amp; " + bodies[j], `${name} · ${angle}° · ${tr("Abweichung", "Отклонение")} ${degrees(deviation)}`,
      "<p>" + message[0].toUpperCase() + message.slice(1) + " " + prompt + "</p>");
  }

  function positions(data, reference) {
    const { signs, bodies } = copy();
    const header = reference ? tr("Um ", "В ") + reference : tr("Position", "Положение");
    const rows = data.points.map(p => {
      const house = p.house ? `<td>${houseLabel(p.house)}</td>` : "";
      return `<tr><td>${bodies[p.index]}</td><td>${signs[p.zodiac]}${p.signs.length > 1 ? " *" : ""}</td><td>${degrees(p.longitude % 30)}</td>${house}</tr>`;
    }).join("");
    const switches = data.points.filter(p => p.signs.length > 1).map(p => bodies[p.index] + " · " + p.signs.map(s => signs[s]).join(" → "));
    const note = switches.length ? `<p class="note">* ${tr("Zeichenwechsel im Zeitraum", "Смена знака за этот период")}<br>${switches.join("<br>")}</p>` : "";
    const asc = data.asc === null ? "" : `<tr><td>${tr("Aszendent","Асцендент")}</td><td>${signs[Sky.sign(data.asc)]}</td><td>${degrees(data.asc % 30)}</td><td>${houseLabel(1)}</td></tr>`;
    const explanation = tr("Jeder Punkt in der Karte markiert die Position eines Gestirns. Die ersten beiden Buchstaben seines Namens stehen daneben. Ein Grad (°) entspricht 60 Bogenminuten (′).",
      "Каждая точка на карте отмечает положение небесного тела. Рядом стоят первые две буквы его названия. Один градус (°) равен 60 угловым минутам (′).");
    return `<details open><summary>${tr("Die Positionen im Tierkreis", "Положения в зодиаке")}</summary>
      <p class="note">${explanation}</p>
      <table class="positions"><thead><tr><th>${tr("Gestirn", "Светило")}</th><th>${tr("Zeichen", "Знак")}</th><th>${header}</th>${asc ? "<th>" + tr("Haus","Дом") + "</th>" : ""}</tr></thead>
      <tbody>${rows}${asc}</tbody></table>${note}
      <p class="note">${tr("Tropischer Tierkreis", "Тропический зодиак")} · ${asc ? tr("Ganzzeichenhäuser · ", "Цельнознаковые дома · ") : ""}${data.place.zone} · ${Sky.offsetText(data.wall - data.instant)} · ${data.place.lat.toFixed(4)}° ${tr("Breite", "широты")}, ${data.place.lon.toFixed(4)}° ${tr("Länge", "долготы")}</p>
    </details>`;
  }

  function ascendantText(data) {
    if (data.asc === null) return "";
    const { signs, bodies, rising, houseFocus, where } = copy();
    const sign = Sky.sign(data.asc);
    const position = data.points[rulerIndex[sign]];
    const ruler = ["Die Sonne", "Der Mond"][position.index] ?? bodies[position.index];
    const connection = tr(
      `${ruler} gehört in der klassischen Astrologie zum Zeichen ${signs[sign]} und steht bei dir im ${position.house}. Haus. ${houseFocus[position.house - 1]}`,
      `В классической астрологии этим знаком управляет ${bodies[position.index]}. В твоей карте ${bodies[position.index]} находится в ${position.house}-м доме. ${houseFocus[position.house - 1]}`
    );
    return article(tr("Aszendent " + signs[sign], "Асцендент " + where[sign]), tr("Erster Eindruck", "Первое впечатление") + " · " + degrees(data.asc % 30),
      `<p>${rising[sign]}</p><p>${connection}</p>`);
  }

  function interpret(data, synthesis) {
    const { solar, lunar, communication, affection, drive, questions, bodies, links } = copy();
    const [sun, moon, mercury, venus, mars] = data.points;
    const focus = sun.signs.length === 1 ? questions[sun.zodiac] : tr("Welche der beiden Beschreibungen begleitet dich schon besonders lange?", "Какое из двух описаний знакомо тебе дольше всего?");
    const personal = data.aspects.filter(a => a.i < 5);
    const aspects = (personal.length ? personal : data.aspects).slice(0, 3);
    const more = data.aspects.filter(a => !aspects.includes(a));
    const list = more.map(a => `<tr><td>${bodies[a.i]} &amp; ${bodies[a.j]}</td><td>${links[a.angle][0]} (${a.angle}°)</td><td>${degrees(a.deviation)}</td></tr>`).join("");
    const angles = tr("Ein Aspekt beschreibt den Winkel zwischen zwei Gestirnen. Je kleiner die Abweichung, desto näher liegen sie am angegebenen Winkel.",
      "Аспект — это угол между двумя небесными телами. Чем меньше отклонение, тем ближе их расположение к указанному углу.");
    const reference = data.approximate ? clockLabel(data.wall) : "";
    const note = reference ? tr(` Die Winkel beziehen sich auf ${reference} Uhr. Besonders der Mond kann im Laufe des Zeitraums seine Position merklich verändern.`,
      ` Углы указаны на ${reference}. За это время особенно заметно меняется положение Луны.`) : "";
    return `<section><h2>${tr("Sonne und Mond im Zusammenspiel", "Солнце и Луна в твоей карте")}</h2>
      <p class="lead">${synthesis}</p>
      ${placement(sun, tr("Dein innerer Antrieb","Твои стремления"), solar, reference)}
      ${placement(moon, tr("Deine Gefühlswelt","Твои чувства"), lunar, reference)}
      ${ascendantText(data)}
      </section>
      <section><h2>${tr("Denken, lieben und handeln","Мысли, любовь и поступки")}</h2>
        ${placement(mercury, tr("Kommunikation","Общение"), communication, reference)}
        ${placement(venus, tr("Beziehungen","Отношения"), affection, reference)}
        ${placement(mars, tr("Tatkraft","Энергия и воля"), drive, reference)}
      </section>
      ${aspects.length ? `<section><h2>${tr("Prägende Aspekte", "Важные аспекты")}</h2>
        <p>${angles}${note}</p>
        ${aspects.map(aspectText).join("")}</section>` : ""}
      ${list ? `<details><summary>${tr("Weitere Aspekte","Другие аспекты")}</summary><table><thead><tr><th>${tr("Gestirne","Пара")}</th><th>${tr("Aspekt","Аспект")}</th><th>${tr("Abweichung","Отклонение")}</th></tr></thead><tbody>${list}</tbody></table></details>` : ""}
      ${positions(data, reference)}
      <section><h2>${tr("Eine Frage für dich","Вопрос для размышления")}</h2><p class="reflection">${focus}</p></section>
      <p class="note">${tr("Die astrologische Deutung lädt zur Selbstreflexion ein. Ihre Aussagen über die Persönlichkeit sind wissenschaftlich nicht belegt.",
        "Астрологическое толкование — повод для размышлений. Его выводы о характере научно не подтверждены.")}</p>`;
  }
  return { get signs() { return copy().signs; }, glossary, overview, interpret, rangeText, clockLabel };
})();
