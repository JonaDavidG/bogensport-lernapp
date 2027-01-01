/*
  Inhalte der App: Wissensbereiche und Lektionen
  ------------------------------------------------
  Hier stehen nur Inhalte, kein Programmcode. Texte können direkt geändert werden.
  Quelle der Inhalte: Miro-Board (Lerneinheiten-Karten), Stand 25.12.2026.
  Vollständig sind die 9 Lektionen, die je eines der 9 Übungsformate zeigen. Die übrigen haben Platzhalter.

  Aufbau einer Lektion:
    id         kurzer Name ohne Leerzeichen (für Speicher und Adresse)
    titel      Name auf dem Lernpfad
    untertitel ein Satz, worum es geht
    bereich    Kürzel des Wissensbereichs (siehe BEREICHE)
    ringe      (optional) eigene Einteilung der 5 Ringe statt je 20 % ein Ring, siehe App.ringe in js/app.js
    abschnitte meist 5 Abschnitte, jeder mit:
                 titel   Überschrift
                 nummer  (optional) Zahl im Kreis vor der Überschrift
                 text    Liste von Bausteinen:
                           "Text"                     ein Absatz (lange Texte auf mehrere Absätze verteilen)
                           {liste: [...]}             Aufzählung, {schritte: [...]} nummerierte Liste
                           {zwischentitel: "..."}     kleine Überschrift, mit nummer: 1 steht davor die Zahl im Kreis
                           {bild: "name"}             Bild oder Platzhalter aus js/bilder.js
                           {minitool: "Name"}         kleines Werkzeug im Text, der Name steht in js/uebungen-spezial.js
                           {film: "name"}             Video oder Platzhalter aus js/bilder.js
                           {bilder: ["name", ...]}    mehrere kleine Bilder nebeneinander
                           {webseite: "https://...", name: "...", hinweis: "..."}  Knopf zu einer anderen Webseite
                           {begriffe: [["Wort", "Erklärung"]]}  Fachbegriffe, das Wort fett, die Erklärung darunter
                           {ampel: [...]}             Ampel mit drei Lichtern, daneben steht die Bedeutung
                 bild    (optional) Beschreibung eines Platzhalterbilds
                 karte   (optional) {begriff, erklaerung: ["Satz", ...], bild: "name"} Lernkarte zum Umdrehen, bild ist optional
                 interaktion (optional) {art: "Video steuern", ...} steht ohne Kasten unter der Überschrift, es gibt nichts zu lösen
                 uebung  (optional) {art: "...", ...} Übung, die Angaben je Art stehen in js/uebungen.js
  Reihenfolge der Liste = empfohlener Lernweg (Namen und Reihenfolge: J, 25.12.2026).
  Die id einer Lektion nie ändern, sonst geht der gespeicherte Lernstand verloren.
*/

var BEREICHE = [
  { id: "umg", name: "Schießumgebung" },
  { id: "aus", name: "Ausrüstung" },
  { id: "sic", name: "Kontrolle und Sicherheit" },
  { id: "tec", name: "Schuss und Technik" },
  { id: "kg",  name: "Körper und Geist" },
  { id: "pfl", name: "Pflege und Fachsprache" }
];

/* Platzhalter für Lektionen, deren Texte noch aus Miro übernommen werden */
function platzhalterAbschnitte(thema) {
  var titel = ["Einführung", "Grundlagen", "Im Detail", "Worauf du achtest", "Zum Mitnehmen"];
  return titel.map(function (t, i) {
    return {
      titel: t,
      text: ["Hier stehen zwei bis drei kurze Sätze zum Thema „" + thema + "“. Die Texte kommen aus dem Miro-Board."],
      bild: i === 1 ? "Bild zum Thema " + thema : null
    };
  });
}

/* Namen der Teile für die Übungen "Hotspot im Bild" */
var RECURVE_TEILE = {
  mittelteil: "das Mittelteil", griff: "der Griff", schussfenster: "das Schussfenster",
  wurfarm: "ein Wurfarm", tip: "ein Tip", sehne: "die Sehne", mittelwicklung: "die Mittelwicklung",
  nockpunkt: "der Nockpunkt", auflage: "die Pfeilauflage", button: "der Button", klicker: "der Klicker",
  visier: "das Visier", stabilisator: "der Mittelstabilisator", seitenstabilisator: "ein Seitenstabilisator", pfeil: "der Pfeil"
};
var COMPOUND_TEILE = {
  griffstueck: "das Griffstück", wurfarm: "ein Wurfarm", rolle: "eine Rolle", sehne: "die Sehne", kabel: "ein Kabel",
  kabelfuehrung: "die Kabelführung", visier: "das Visier", peep: "das Peep", dloop: "der D-Loop",
  auflage: "die Pfeilauflage", stabilisator: "der Stabilisator", pfeil: "der Pfeil"
};

var LEKTIONEN = [
  {
    id: "arten", titel: "Arten des Bogensports", untertitel: "Arten des Bogenschießens im Überblick", bereich: "umg",
    abschnitte: [
      { titel: "Viele Wege zum Bogensport",
        text: [{ bilder: ["halle", "freien", "feld", "tier"] },
          "Bogenschießen ist viel abwechslungsreicher, als die meisten denken: Man kann drinnen oder draußen schießen, im Wettkampf oder einfach in der Freizeit, allein oder mit anderen.",
          "Du musst dich am Anfang nicht festlegen. Probier ruhig verschiedene Arten aus und finde heraus, was dir am meisten Spaß macht."] },
      { titel: "Scheibenschießen",
        text: [
          { bild: "freien" },
          "Diese Art kennst du vielleicht von den Olympischen Spielen. Du schießt auf eine Zielscheibe mit verschiedenfarbigen Ringen.",
          "Das Ziel steht in einer festen, bekannten Entfernung.",
          "Im Verein schießt du meist auf Ringscheiben: im Winter in der Halle, im Sommer draußen.",
          { liste: [
            "<b>Halle:</b> meist 18 m, eine kleine Scheibe (z. B. 40 cm) und 3 Pfeile pro Durchgang. Einen Durchgang nennt man <b>Passe</b>.",
            "<b>Im Freien:</b> Je nach Alter und Bogen schießt man aus einer Entfernung von 30 bis 70 m, mit jeweils 6 Pfeilen pro Passe."
          ] },
          "Für Kinder gibt es kürzere Entfernungen und größere Scheiben."
        ] },
      { titel: "Feldbogen",
        text: [{ bild: "feld" }, "Beim Feldbogen läufst du mit einer kleinen Gruppe eine Strecke durch die Natur und schießt unterwegs auf Scheiben.",
          "Manche Entfernungen sind angegeben, andere musst du selbst schätzen. Gewertet wird, wie genau du triffst.",
          "Im Gelände kommt die Steigung dazu: Du schießt mal mehr, mal weniger steil nach oben oder nach unten.",
          "Das musst du auch beim Zielen beachten: Bergauf und bergab zielst du etwas tiefer als auf der Ebene, weil der waagerechte Weg zum Ziel kürzer ist."] },
      { titel: "3D-Schießen",
        text: [
          { bild: "tier" },
          "Hier sind die Ziele lebensgroße Tierfiguren aus Kunststoff, die irgendwo im Gelände stehen. Die Entfernung der Ziele ist hier nicht angegeben.",
          "3D-Parcours sind besonders bei Familien und Freundesgruppen sehr beliebt, um zusammen Bogenschießen zu gehen.",
          { zwischentitel: "Weitere Formen des Bogenschießens" },
          { liste: [
            "<b>Kyudo:</b> japanisches Bogenschießen, ruhig und mit festen Ritualen",
            "<b>Bogenschießen vom Pferd:</b> Schießen aus dem Sattel",
            "<b>Bogenlaufen:</b> eine Mischung aus Laufen und Schießen, bei der auch das Tempo zählt"
          ] }
        ] },
      { titel: "Wie fange ich an?",
        text: ["Am besten nimmst du an einem Schnupperkurs teil oder erkundigst dich bei einem Verein in deiner Nähe. Dort wird dir das Bogenschießen am besten beigebracht.",
          { webseite: "https://www.bogensportwelt.de/vereinsliste", name: "Verein in deiner Nähe finden", hinweis: "Öffnet die Vereinsliste von Bogensportwelt" },
          "Kauf dir am Anfang nicht voreilig einen Bogen. Viele Schützenvereine haben Vereinsbögen, die du dir am Anfang ausleihen kannst. So findest du heraus, welcher Bogen zu dir passt."],
        uebung: { art: "Fragen zum Bild", aufgabe: "Schau dir das Bild an und beantworte die Frage.", fragen: [
          { bild: "halle", frage: "Wie viele Pfeile schießt du hier pro Passe?",
            antworten: ["3 Pfeile", "6 Pfeile", "9 Pfeile"], richtig: "3 Pfeile",
            erklaerung: "In der Halle sind es 3 Pfeile pro Passe, im Freien 6 Pfeile." },
          { bild: "feldBergauf", frage: "Du schießt bergauf. Wohin zielst du im Vergleich zur Ebene?",
            antworten: ["Höher", "Tiefer", "Genauso"], richtig: "Tiefer",
            erklaerung: "Der waagerechte Weg zum Ziel ist am Hang kürzer. Deshalb zielst du etwas tiefer, bergauf und auch bergab." },
          { bild: "tier", frage: "Was ist hier unbekannt?",
            antworten: ["Wie viele Punkte das Ziel gibt", "Wie viele Pfeile du schießen darfst", "Wie weit das Ziel weg ist"], richtig: "Wie weit das Ziel weg ist",
            erklaerung: "Beim 3D-Schießen ist die Entfernung nicht angegeben. Du musst sie selbst schätzen." }
        ] } }
    ]
  },
  {
    id: "sicherheit", titel: "Sicher schießen", untertitel: "Sicherer Umgang mit Pfeil und Bogen", bereich: "sic",
    abschnitte: [
      { titel: "Ist Bogenschießen gefährlich?",
        text: ["Ein ganz klares <b>NEIN.</b><br>Bogenschießen hat tatsächlich ein sehr geringes Verletzungsrisiko, sofern beim Schießen und im Training ein paar einfache Regeln beachtet werden."] },
      { titel: "Die wichtigsten Regeln",
        text: [{ bild: "sicherStehen" }, { schritte: [
          "Richte den Bogen nie auf Menschen oder Tiere, auch nicht ohne Pfeil. Andere sehen nicht, dass keine Gefahr besteht.",
          "Lege den Pfeil erst auf die Sehne, wenn du sicher an deinem Platz stehst, niemals im Gehen.",
          "Wenn du mit anderen schießt, warte, bis alle vom Pfeileholen zurück sind.",
          "Schieße nie senkrecht in die Luft, denn du weißt nicht, wo der Pfeil landet.",
          "Neben und hinter dem Ziel muss alles frei und sicher sein.",
          "Renne nie, schon gar nicht mit Pfeilen in der Hand.",
          "Störe niemanden, der gerade schießt."
        ] }] },
      { titel: "Pfeile holen",
        text: [
          { bild: "pfeilZiehen" },
          "Überraschend, aber wahr: Die meisten Unfälle passieren nicht beim Schießen, sondern beim Pfeileholen.",
          { liste: [
            "Geh nicht direkt von vorne auf die Scheibe zu, weil im Boden Pfeile stecken können.",
            "Stelle dich zum Ziehen der Pfeile seitlich neben die Zielscheibe.",
            "Prüfe vorher, dass niemand hinter dem Pfeil steht. Beim Herausziehen könntest du die Person sonst verletzen, zum Beispiel im Gesicht.",
            "Halte die Scheibe mit einer Hand fest und zieh den Pfeil mit der anderen langsam und gerade heraus."
          ] }
        ] },
      { titel: "Kaputte Pfeile und zwei goldene Regeln",
        text: [
          { bild: "pfeilKaputt" },
          "Ein beschädigter Pfeil kann beim Schuss brechen und dich verletzen. Sortiere ihn deshalb sofort aus.",
          { liste: [
            "<b>Nie ohne Pfeil schießen (Leerschuss):</b> Ohne Pfeil geht die ganze Kraft in den Bogen. Er kann brechen, und die Teile können dich verletzen.",
            "<b>Nie weiter ziehen als vorgesehen</b> und nicht lange im vollen Auszug bleiben. Sonst ermüdet vor allem ein Holzbogen und kann brechen."
          ] },
          { zwischentitel: "Versicherung" },
          "In Deutschland gilt der Bogen als Sportgerät und nicht als Waffe.",
          "Eine private Haftpflichtversicherung ist keine gesetzliche Pflicht, aber sehr sinnvoll. Bei Turnieren und auf Parcours wird sie verlangt."
        ] },
      { titel: "Finde den Fehler",
        text: ["In jedem Bild macht jemand etwas falsch. Wähle die richtige Antwort."],
        uebung: { art: "Fragen zum Bild", fragen: [ // ohne "aufgabe" und "frage": Die Kachel zeigt nur Bild und Antworten
          { bild: "fehlerZuFrueh",
            antworten: ["Die Person steht zu nah an der Schießlinie.", "Der Pfeil ist zu früh eingelegt.", "Die anderen holen ihre Pfeile zu langsam."],
            richtig: "Der Pfeil ist zu früh eingelegt.",
            erklaerung: "Lege erst einen Pfeil ein, wenn alle an oder hinter der Schießlinie stehen." },
          { bild: "fehlerZiehen",
            antworten: ["Jemand steht direkt hinter dem Pfeil.", "Die Person zieht den Pfeil zu langsam heraus.", "Die Person hält die Scheibe mit der Hand fest."],
            richtig: "Jemand steht direkt hinter dem Pfeil.",
            erklaerung: "Beim Herausziehen kann der Pfeil die andere Person verletzen. Prüfe vorher, dass dort niemand steht." },
          { bild: "fehlerGehen",
            antworten: ["Die Person geht allein zur Schießlinie.", "Die Person trägt den Bogen in der falschen Hand.", "Der Pfeil liegt schon beim Gehen auf der Sehne."],
            richtig: "Der Pfeil liegt schon beim Gehen auf der Sehne.",
            erklaerung: "Lege den Pfeil erst ein, wenn du sicher an deinem Platz stehst." },
          { bild: "fehlerSplitter",
            antworten: ["Der Pfeil ist zu lang für den Bogen.", "Der Pfeil ist beschädigt.", "Der Pfeil liegt auf der falschen Seite."],
            richtig: "Der Pfeil ist beschädigt.",
            erklaerung: "Der Schaft ist gesplittert und kann beim Schuss brechen. Sortiere den Pfeil sofort aus." }
        ] } }
    ]
  },
  {
    id: "verhalten", titel: "Regeln am Schießplatz", untertitel: "Verhalten auf dem Schießplatz", bereich: "sic",   // Wissensbereich wie Thesis Kap. 1.2 (J, 01.01.2027)
    abschnitte: [
      { titel: "Auf dem Schießplatz",
        text: [
          { bild: "schiessplatz" },
          "Alle schießen von derselben Linie aus, der <b>Schießlinie</b>. So bleibt der Bereich davor frei, und jeder weiß, wo gerade Pfeile fliegen.",
          "Dahinter liegt oft noch eine <b>Wartelinie</b>. Hinter ihr wartest du, bis du an der Reihe bist."
        ] },
      { titel: "Regeln an der Schießlinie",
        text: [{ bild: "anDerLinie" }, { schritte: [
          "Schieße nur direkt von der Schießlinie aus, nicht davor und nicht dahinter.",
          "Zieh den Bogen nie über dem Kopf aus. Sonst kann sich ein Pfeil lösen und weit über den Platz fliegen.",
          "Tritt nach deinem letzten Pfeil hinter die Linie zurück.",
          "Stell deinen Bogen nach dem Schießen mit genug Abstand hinter der Schießlinie ab.",
          "Geh nie allein zur Scheibe. Warte auf das Signal, dass alle gehen.",
          "Wenn du gerade Pause machst, bleib hinter der Schießlinie und störe die anderen nicht beim Schießen."
        ] }] },
      { titel: "Signale",
        text: [
          "Im Vereinstraining gibt es meist ein Signal zum Pfeileholen, zum Beispiel einen Pfiff oder einen Ton. Es kommt, sobald die letzte Person mit ihrer Passe fertig ist.",
          "Erst dann gehen alle gleichzeitig zu den Scheiben. Frag in deinem Verein, welche Zeichen dort gelten.",
          { zwischentitel: "Warnruf" },
          "Ruft jemand „Halt“ oder „Stopp“, besteht Gefahr. Dann schießt niemand mehr, auch nicht schnell den letzten Pfeil.",
          "Senke den Bogen und stecke den Pfeil zurück in den Köcher. Warte, bis das Schießen wieder freigegeben wird."
        ] },
      { titel: "Pfiffe und Ampel",
        text: [
          "Bei Turnieren gibt die Schießleitung Zeichen mit der Pfeife:",
          { liste: [   // vereinfacht nach DSB-Sportordnung 2027, Teil 6, Nr. 6.3.1.1
            "<b>2 Pfiffe:</b> Die nächste Gruppe geht an die Schießlinie.",
            "<b>1 Pfiff:</b> Du darfst schießen.",
            "<b>3 Pfiffe:</b> Alle holen ihre Pfeile.",
            "<b>Viele Pfiffe:</b> Gefahr! Hör sofort auf zu schießen."
          ] },
          "Oft zeigt zusätzlich eine Ampel, ob du schießen darfst:",
          { ampel: [
            { farbe: "rot", name: "Rot", text: "Niemand schießt." },
            { farbe: "gelb", name: "Gelb", text: "Du hast noch 30&nbsp;Sekunden." },
            { farbe: "gruen", name: "Grün", text: "Du darfst schießen." }
          ] }
        ] },
      { titel: "Der Ablauf an der Schießlinie",
        text: [],
        uebung: { art: "Reihenfolge bilden", aufgabe: "Bring die Schritte in die richtige Reihenfolge.",
          schritte: ["Bogen aufnehmen", "Zur Schießlinie gehen", "Pfeil einlegen", "Passe schießen", "Hinter die Linie zurücktreten", "Bogen abstellen", "Auf das Signal warten", "Gemeinsam zur Scheibe gehen", "Pfeile seitlich herausziehen"],
          erklaerung: "So ist niemand vor der Schießlinie, solange noch jemand schießt." } }
    ]
  },
  {
    id: "fachbegriffe", titel: "Wichtige Fachbegriffe", untertitel: "Wörter, die du im Training oft hörst", bereich: "pfl",
    ringe: [1, 4, 8, 11, 12],   // Einleitung, dann 3, 4 und 3 Lernkarten, dann die Übung (Wunsch J, 26.12.2026)
    abschnitte: [
      { titel: "Warum Fachbegriffe?",
        text: [
          { bild: "training" },
          "Im Training fallen viele neue Wörter. Diese Fachsprache kann am Anfang verwirren, und man kann sich nicht alles gleich merken.",
          "Lass uns deshalb ein paar Fachbegriffe durchgehen.",
          "Diese und viele weitere findest du jederzeit im <a href=\"#werkzeug/glossar\">Glossar</a> bei den Tools.",
          "In den weiteren Lektionen lernst du nach und nach noch mehr Fachbegriffe kennen."
        ] },
      { titel: "Deine Ausrüstung", text: [],
        karte: { begriff: "Rechtshand und Linkshand",
          erklaerung: ["Es zählt die Hand, mit der du die Sehne ziehst.", "Rechtshand heißt: Du ziehst mit rechts und hältst den Bogen mit links. Dein linker Arm ist dann der <b>Bogenarm</b>.", "Bei Linkshand ist es umgekehrt."] } },
      { titel: "Deine Ausrüstung", text: [],
        karte: { begriff: "Standhöhe", bild: "standhoehe",
          erklaerung: ["Der Abstand zwischen Griff und Sehne, wenn der Bogen aufgespannt ist."] } },
      { titel: "Deine Ausrüstung", text: [],
        karte: { begriff: "Leitfeder", bild: "pfeilNocke",
          erklaerung: ["Diese Feder hat eine andere Farbe. Sie zeigt dir, wie herum der Pfeil auf die Sehne gehört."] } },
      { titel: "Dein Schuss", text: [],
        karte: { begriff: "Ankern",
          erklaerung: ["Du ziehst die Hand immer bis zur gleichen Stelle im Gesicht, zum Beispiel zum Mundwinkel.", "Diese Stelle heißt Ankerpunkt."] } },
      { titel: "Dein Schuss", text: [],
        karte: { begriff: "Absetzen",
          erklaerung: ["Du hast den Bogen schon ausgezogen, brichst den Schuss aber ab.", "Dafür führst du die Sehne langsam zurück, ohne den Pfeil abzuschießen."] } },
      { titel: "Dein Schuss", text: [],
        karte: { begriff: "Ablassen", bild: "schritt7",
          erklaerung: ["Du lässt die Sehne los, und der Pfeil fliegt.", "Man sagt auch „Lösen“."] } },
      { titel: "Dein Schuss", text: [],
        karte: { begriff: "Nachhalten", bild: "schritt8",
          erklaerung: ["Du bleibst nach dem Schuss in deiner Haltung.", "Dein Bogenarm bleibt oben, bis der Pfeil im Ziel steckt."] } },
      { titel: "Treffer und Wertung", text: [],
        karte: { begriff: "Verreißen",
          erklaerung: ["Du bewegst den Bogen oder die Hand beim Ablassen ruckartig zur Seite.", "Der Pfeil fliegt dann meist am Ziel vorbei."] } },
      { titel: "Treffer und Wertung", text: [],
        karte: { begriff: "Passe",
          erklaerung: ["Eine Runde mit 3 oder 6 Pfeilen. Danach holen alle ihre Pfeile."] } },
      { titel: "Treffer und Wertung", text: [],
        karte: { begriff: "M und X",
          erklaerung: ["So schreibst du besondere Schüsse auf den Wertungszettel.", "<b>M:</b> Fehlschuss, 0&nbsp;Punkte", "<b>X:</b> Treffer ganz in der Mitte, 10&nbsp;Punkte"] } },
      { titel: "Was gehört zusammen?",
        text: [],
        uebung: { art: "Zuordnung", aufgabe: "Verbinde jeden Begriff mit der passenden Erklärung.",
          anzahl: 4,   // jedes Mal vier andere Begriffe
          paare: [     // Die Erklärung verrät den Begriff nicht schon durch ein gleiches Wort
            ["Linkshand", "Den Bogen mit rechts halten"],
            ["Standhöhe", "Abstand vom Griff zur Sehne"],
            ["Leitfeder", "Zeigt, wie herum du den Pfeil einlegst"],
            ["Ankern", "Die Hand an dieselbe Stelle im Gesicht ziehen"],
            ["Absetzen", "Den Schuss langsam abbrechen"],
            ["Ablassen", "Die Finger entspannen, der Pfeil fliegt los"],
            ["Nachhalten", "Nach dem Schuss kurz so stehen bleiben"],
            ["Verreißen", "Ein Ruck, und der Schuss geht daneben"],
            ["Passe", "Eine Runde mit 3 oder 6 Pfeilen"],
            ["M", "Fehlschuss, 0&nbsp;Punkte"],
            ["X", "Ganz in der Mitte, 10&nbsp;Punkte"]
          ] } }
    ]
  },
  {
    id: "bogenarten", titel: "Bogenarten", untertitel: "Recurve, Compound, Blank- und Langbogen", bereich: "aus",
    abschnitte: [
      { titel: "Die gängigsten Bögen",
        text: [
          "In Deutschland begegnen dir vor allem drei Bogenarten:",
          { liste: ["Langbogen", "Recurvebogen", "Compoundbogen"] },
          "Es gibt natürlich noch viele weitere Bögen. Die Reiterbögen der Mongolen sind zum Beispiel sehr kurz. Der Bogen für das japanische Kyudo ist dagegen meist länger als 2&nbsp;m.",
          { zwischentitel: "Bögen im Wettkampf" },
          "Bei Turnieren treten nur ähnliche Bögen gegeneinander an. So bleibt der Wettkampf fair, und die Ergebnisse lassen sich vergleichen.",
          "Deshalb sind die Bögen in verschiedene Kategorien eingeteilt."] },
      { titel: "Langbogen",
        text: [{ bild: "langbogen" },
          "Der Langbogen ist einfach gebaut und oft etwa so groß wie du. Die Sehne berührt ihn nur an den beiden Enden.",
          "Einfache Holzbögen gibt es schon sehr lange. In Dänemark hat man fünf Bögen gefunden, die etwa 9000&nbsp;Jahre alt sind.",
          "Berühmt wurde der Langbogen im Mittelalter in England. Dort war er meist aus Eibenholz.",
          "Er schießt angenehm leise, braucht aber viel Übung."] },
      { titel: "Recurvebogen",
        text: [{ bild: "recurve" },
          "Der Name ist englisch und bedeutet „zurückgebogen“. Gemeint sind die Enden der Wurfarme: Sie biegen sich wieder nach vorne, zum Ziel hin.",
          "Durch diese Form speichert der Bogen beim Ziehen mehr Kraft und gibt sie gut an den Pfeil weiter. Deshalb kann er kürzer sein als ein Langbogen.",
          "Ein moderner Recurve verzeiht viele Fehler. Darum eignet er sich gut für den Einstieg.",
          { zwischentitel: "Zwei Varianten" },
          { begriffe: [
            ["Olympischer Recurve", "Er hat ein Visier und lange Stangen, die ihn ruhig halten. Sie heißen Stabilisatoren."],
            ["Blankbogen", "Er hat kein Visier und keine langen Stabilisatoren."]
          ] }] },
      { titel: "Compoundbogen",
        text: [{ bild: "compound" },
          "Der Compoundbogen ist eine recht moderne Bogenart. Er wurde in den 1960er-Jahren in den USA erfunden.",
          "Du erkennst ihn an den Rollen an den kurzen Wurfarmen. Sie nehmen dir Arbeit ab: Im vollen Auszug musst du nur noch wenig Kraft halten. So kannst du in Ruhe zielen.",
          "Kein anderer Bogen schießt so schnelle Pfeile. Die Sehne löst man meist mit einem kleinen Gerät, dem Release.",
          "2028 ist der Compoundbogen zum ersten Mal bei den Olympischen Spielen dabei."] },
      { titel: "Kennst du die Bögen?",
        text: [],
        // Die Fragen nennen den Bogen nicht: Man muss ihn im Bild erkennen, um die Antwort zu wissen (Wunsch J, 26.12.2026)
        uebung: { art: "Fragen zum Bild", aufgabe: "Schau dir den Bogen an und beantworte die Frage.", fragen: [
          { bild: "langbogen", frage: "Wann und wo wurde dieser Bogen berühmt?",
            antworten: ["In der Steinzeit in Dänemark", "Im Mittelalter in England", "Bei den Reitern der Mongolen"], richtig: "Im Mittelalter in England",
            erklaerung: "Das ist ein Langbogen. In England war er meist aus Eibenholz." },
          { bild: "recurve", frage: "Was bedeutet der Name dieses Bogens?",
            antworten: ["Zusammengesetzt", "Lang und gerade", "Zurückgebogen"], richtig: "Zurückgebogen",
            erklaerung: "Das ist ein Recurvebogen. Seine Enden biegen sich nach vorne, zum Ziel hin." },
          { bild: "compound", frage: "Was ist an diesem Bogen besonders?",
            antworten: ["Im vollen Auszug hältst du nur noch wenig Kraft", "Sein Name bedeutet „zurückgebogen“", "Er wird schon seit dem Mittelalter gebaut"], richtig: "Im vollen Auszug hältst du nur noch wenig Kraft",
            erklaerung: "Das ist ein Compoundbogen. Die Rollen nehmen dir Arbeit ab." },
          { bild: "olympisch", frage: "Was hat dieser Bogen, das ein Blankbogen nicht hat?",
            antworten: ["Rollen an den Wurfarmen", "Gebogene Enden", "Visier und lange Stabilisatoren"], richtig: "Visier und lange Stabilisatoren",
            erklaerung: "Das ist ein olympischer Recurve. Die Stabilisatoren halten ihn ruhig." }
        ] } }
    ]
  },
  {
    id: "bestandteile-recurve", titel: "Aufbau Recurvebogen", untertitel: "Woraus ein Recurvebogen besteht", bereich: "aus",
    // Fertiger Entwurf. Im Prototyp steht stattdessen der Compoundbogen (Wunsch J, 27.12.2026).
    // Zum Einschalten "entwurf" in "abschnitte" umbenennen.
    entwurf: [
      { titel: "Mittelteil und Griff",
        text: [{ bild: "recurveGanz" },
          "Ein moderner Recurvebogen besteht aus vielen Teilen. Wir gehen sie jetzt Schritt für Schritt durch.",
          { begriffe: [
            ["Mittelteil", "Das feste Stück in der Mitte. Daran sind die Wurfarme befestigt."],
            ["Griff", "Hier hältst du den Bogen. Er ist oft für die linke oder die rechte Hand geformt."],
            ["Schussfenster", "Der Ausschnitt über dem Griff. Dadurch siehst du frei auf das Ziel."]
          ] }],
        uebung: { art: "Hotspot im Bild", aufgabe: "Wo ist das Schussfenster?", bild: "recurveMitte", teile: RECURVE_TEILE,
          fragen: [{ teil: "schussfenster", erklaerung: "Das ist das Schussfenster. Es liegt direkt über dem Griff." }] } },
      { titel: "Wurfarme",
        text: [{ begriffe: [
            ["Wurfarme", "Es gibt einen oberen und einen unteren. Sie biegen sich beim Ziehen und speichern die Kraft für den Schuss."],
            ["Tips", "So heißen die Enden der Wurfarme. Dort hängt die Sehne in einer Kerbe."]
          ] },
          { zwischentitel: "Was steht auf dem Bogen?" },
          { bild: "beschriftung" },
          "Auf dem unteren Wurfarm steht zum Beispiel 60\" und 35#&nbsp;@&nbsp;28\".",
          { liste: [
            "<b>60\":</b> Der Bogen ist 60&nbsp;Zoll lang.",
            "<b>35#:</b> Das Zuggewicht beträgt 35&nbsp;lbs, also etwa 16&nbsp;kg.",
            "<b>@&nbsp;28\":</b> Das gilt, wenn du die Sehne 28&nbsp;Zoll weit ziehst."
          ] },
          "Ziehst du weiter, brauchst du mehr Kraft."],
        uebung: { art: "Hotspot im Bild", aufgabe: "Wo ist ein Tip?", bild: "recurveGanz", teile: RECURVE_TEILE,
          fragen: [{ teil: "tip", erklaerung: "Das ist ein Tip. Hier hängt die Sehne in der Kerbe." }] } },
      { titel: "Sehne",
        text: [{ begriffe: [
            ["Sehne", "Die Schnur, die du ziehst. An jedem Ende hat sie eine Schlaufe, das Sehnenöhrchen."],
            ["Mittelwicklung", "Ein zusätzlicher Faden um die Mitte der Sehne. Er schützt sie vor Abnutzung."],
            ["Nockpunkt", "Die Stelle, an der du den Pfeil auf die Sehne steckst. Oft zeigt sie ein kleiner Ring."]
          ] }],
        uebung: { art: "Hotspot im Bild", aufgabe: "Wo ist der Nockpunkt?", bild: "recurveSehne", teile: RECURVE_TEILE,
          fragen: [{ teil: "nockpunkt", erklaerung: "Das ist der Nockpunkt. Hier sitzt der Pfeil immer an derselben Stelle." }] } },
      { titel: "Pfeilauflage, Button und Klicker",
        text: [{ begriffe: [
            ["Pfeilauflage", "Darauf liegt der Pfeil."],
            ["Button", "Ein kleiner Stift, an dem der Pfeil seitlich anliegt. Er hilft dem Pfeil, gerade zu fliegen."],
            ["Klicker", "Ein dünnes Plättchen, das auf dem Pfeil liegt. Es klickt, sobald du weit genug gezogen hast."]
          ] },
          "Für den Anfang brauchst du nur die Pfeilauflage. Button und Klicker kommen oft erst später dazu."],
        uebung: { art: "Hotspot im Bild", aufgabe: "Wo ist der Klicker?", bild: "recurveAuflage", teile: RECURVE_TEILE,
          fragen: [{ teil: "klicker", erklaerung: "Das ist der Klicker. Er klickt, sobald die Pfeilspitze unter ihm durchgerutscht ist." }] } },
      { titel: "Visier und Stabilisatoren",
        text: [{ begriffe: [
            ["Visier", "Damit zielst du. Du stellst es für jede Entfernung neu ein."],
            ["Stabilisatoren", "Lange und kurze Stangen am Mittelteil. Sie halten den Bogen beim Zielen und beim Schuss ruhig."]
          ] },
          "Ein Blankbogen hat kein Visier und keine langen Stabilisatoren."],
        uebung: { art: "Bild beschriften", aufgabe: "Setze jeden Begriff an die richtige Stelle.",
          bild: "recurveGanz",
          stellen: [ // Mit dem Foto ergänzen: x und y = Mitte der Stelle in Prozent vom linken und oberen Bildrand, z. B. x: 30, y: 12
            { name: "Tip" }, { name: "Wurfarm" }, { name: "Visier" }, { name: "Nockpunkt" },
            { name: "Griff" }, { name: "Mittelstabilisator" }, { name: "Sehne" }
          ] } }
    ]
  },
  {
    id: "bestandteile-compound", titel: "Aufbau Compoundbogen", untertitel: "Woraus ein Compoundbogen besteht", bereich: "aus",
    abschnitte: [
      { titel: "Die Teile im Überblick",
        text: [{ bild: "compound" },
          "Ein Compoundbogen ist etwas anders aufgebaut als andere Bögen. Das sind die wichtigsten Teile:",
          { liste: [
            "<b>Griffstück:</b> Hier hältst du den Bogen.",
            "<b>Wurfarme:</b> Sie speichern die Kraft.",
            "<b>Rollen und Kabel:</b> Sie nehmen dir Arbeit ab.",
            "<b>Sehne:</b> Sie bringt den Pfeil in Bewegung.",
            "<b>Pfeilauflage:</b> Darauf liegt der Pfeil.",
            "<b>Visier und Peep:</b> Damit zielst du.",
            "<b>Stabilisator:</b> Er hält den Bogen ruhig."
          ] },
          "Einige davon schauen wir uns jetzt genauer an."] },
      { titel: "Rollen und Kabel",
        text: [{ bild: "compoundRolle" },
          { begriffe: [
            ["Rollen (Cams)", "Sie sitzen an den Enden der Wurfarme und sind nicht ganz rund. Dadurch wirken sie wie Hebel."],
            ["Kabel", "Sie verbinden die beiden Rollen miteinander."],
            ["Kabelführung", "Sie hält die Kabel zur Seite, damit der Pfeil freie Bahn hat."]
          ] },
          { zwischentitel: "Was bringt dir das?" },
          "Am Anfang des Auszugs brauchst du viel Kraft. Danach wird es plötzlich leichter, und du hältst nur noch einen kleinen Teil.",
          "Das nennt man <b>Let-off</b>. So kannst du in Ruhe zielen."] },
      { titel: "Visier und Peep",
        text: [{ bild: "compoundVisier" },
          { begriffe: [
            ["Visier mit Scope", "Das Visier ist vorne am Griffstück befestigt. Das Scope ist eine kleine Lupe darin."],
            ["Wasserwaage", "Sie sitzt am Scope und zeigt dir, ob du den Bogen gerade hältst."]
          ] },
          { bild: "compoundPeep" },
          { begriffe: [
            ["Peep", "Ein kleiner Ring, der in der Sehne sitzt. Du schaust durch sein Loch auf das Visier."]
          ] },
          "Beim Zielen bringst du also drei Dinge in eine Linie: Peep, Visier und Ziel."] },
      { titel: "Sehne mit D-Loop",
        text: [{ bild: "compoundLoop" },
          { begriffe: [
            ["D-Loop", "Eine kleine Schlaufe an der Sehne. Sie sieht aus wie ein D. Zwischen ihren Knoten steckst du den Pfeil auf."],
            ["Release", "Ein kleines Gerät in deiner Hand. Du hängst es in den D-Loop ein, ziehst damit die Sehne und löst den Schuss aus."]
          ] },
          "Deine Finger berühren die Sehne dabei nicht."] },
      { titel: "Welche Pfeilauflagen gibt es?",
        text: ["Beim Compoundbogen gibt es vor allem drei Arten:",
          { zwischentitel: "Klinge" },
          { bild: "auflageKlinge" },
          "Der Pfeil liegt auf einem schmalen, federnden Blech. Diese Auflage siehst du oft beim Schießen auf Scheiben.",
          { zwischentitel: "Drop-Away" },
          { film: "auflageDropAway" },
          "Diese Auflage klappt beim Schuss nach unten weg. So berührt der Pfeil sie kaum.",
          { zwischentitel: "Bürste" },
          { bild: "auflageBuerste" },
          "Ein Ring aus Borsten umschließt den Pfeil. So kann er nicht herunterfallen."] },
      { titel: "Der Schuss in Zeitlupe",
        text: [{ film: "compoundSchuss" },
          "In echt geht der Schuss viel zu schnell. In der Zeitlupe siehst du, was dabei passiert:",
          { schritte: [
            "Das Release gibt die Sehne frei.",
            "Die Wurfarme schnellen zurück, und die Rollen drehen sich.",
            "Die Sehne schiebt den Pfeil nach vorne.",
            "Der Pfeil löst sich von der Sehne und fliegt los."
          ] }] },
      { titel: "Findest du alle Teile?",
        text: [],
        uebung: { art: "Hotspot im Bild", aufgabe: "Tippe auf das gesuchte Teil.", bild: "compound", teile: COMPOUND_TEILE,
          // Mitte jedes Teils in Prozent vom linken und oberen Bildrand. Geschätzt: mit dem echten Foto anpassen!
          stellen: {
            rolle: [[62, 7], [62, 93]], wurfarm: [[46, 17], [46, 83]], griffstueck: [[36, 57]], stabilisator: [[14, 68]],
            visier: [[13, 36]], auflage: [[40, 45]], peep: [[80, 34]], dloop: [[80, 46]]
          },
          fragen: [
            { teil: "rolle", erklaerung: "Die Rollen nehmen dir im vollen Auszug Arbeit ab." },
            { teil: "wurfarm", erklaerung: "Die Wurfarme speichern die Kraft." },
            { teil: "griffstueck", erklaerung: "Hier hältst du den Bogen." },
            { teil: "stabilisator", erklaerung: "Er hält den Bogen ruhig." },
            { teil: "visier", erklaerung: "Im Visier sitzt das Scope, eine kleine Lupe." },
            { teil: "peep", erklaerung: "Durch sein Loch schaust du auf das Visier." },
            { teil: "dloop", erklaerung: "Hier hängst du das Release ein." },
            { teil: "auflage", erklaerung: "Darauf liegt der Pfeil." }
          ] } }
    ]
  },
  { id: "zubehoer", titel: "Zubehör fürs Training", untertitel: "Zubehör, das du brauchst", bereich: "aus" },
  { id: "kontrolle", titel: "Ausrüstung prüfen", untertitel: "Ausrüstung vor dem Schießen prüfen", bereich: "sic" },
  { id: "orte", titel: "Orte zum Schießen", untertitel: "Wo du schießen kannst", bereich: "umg" },
  {
    id: "schiessablauf", titel: "Der Schießablauf", untertitel: "Der Schuss Schritt für Schritt", bereich: "tec",
    // Inhalte nach dem World Archery Coaching Manual (Level 1), Kapitel 6 (Wunsch J, 27.12.2026).
    // Das Handbuch teilt feiner auf, hier sind es 8 Schritte. Die Seiten stehen bei jedem Schritt.
    // Einleitung, dann je Schritt ein Abschnitt mit Video, zum Schluss die Übersicht (Wunsch J, 27.12.2026)
    abschnitte: [
      { titel: "Warum ein fester Ablauf?",
        text: [{ bild: "training" },
          "Ein guter Schuss gelingt, wenn du jedes Mal genau das Gleiche machst. Dafür lernen wir jetzt den Ablauf in 8&nbsp;Schritten.",
          { zwischentitel: "Was bringt dir das?" },
          { liste: [
            "Deine Pfeile landen näher beieinander.",
            "Du merkst leichter, was du verändert hast.",
            "Mit der Zeit geht der Ablauf wie von selbst."
          ] },
          { zwischentitel: "Dein Trainer hilft dir" },
          "Hier lernst du die Schritte zwar theoretisch, die Bewegung selbst lernst du aber am besten im Training in einem Verein.",
          "Dein Trainer sieht Fehler, die du selbst nicht bemerkst. Er ist deshalb dein wichtigster Ansprechpartner."] },
      { titel: "Stand finden", nummer: 1, // S. 83–85, 96
        text: [{ film: "schritt1" },
          "Stell dich seitlich zum Ziel. Ein Fuß steht vor der Schießlinie, einer dahinter. Deine Bogenhand ist auf der Seite zum Ziel.",
          { liste: [
            "Deine Füße stehen parallel und etwa schulterbreit.",
            "Kein Fuß ist versetzt: Eine Linie an deinen Fußspitzen zeigt genau zum Ziel.",
            "Dein Gewicht ist auf beide Füße gleichmäßig verteilt. Es ist etwas mehr auf den Zehen als auf den Fersen."
          ] },
          "So stehst du stabil. Stell dich bei jedem Pfeil genau gleich hin."] },
      { titel: "Einnocken und greifen", nummer: 2, // S. 86–89, 132, 370
        text: [{ film: "schritt2" },
          "Erst wenn beide Füße richtig stehen, nimmst du einen Pfeil.",
          { zwischentitel: "Pfeil einnocken" },
          "Fass den Pfeil hinten an der Nocke. Leg ihn auf die Pfeilauflage und steck ihn an die Sehne. Die Leitfeder zeigt vom Bogen weg.",
          { zwischentitel: "Sehne greifen" },
          { liste: [
            "Der Zeigefinger liegt über dem Pfeil, Mittelfinger und Ringfinger darunter.",
            "Die Sehne liegt im vorderen Fingergelenk oder etwas tiefer.",
            "Dein Handrücken ist gerade. Daumen und kleiner Finger bleiben locker."
          ] },
          "Ohne Visier legst du am Anfang oft alle drei Finger unter den Pfeil. Dein Trainer zeigt dir, was für dich passt."] },
      { titel: "Körper ausrichten", nummer: 3, // S. 96–97
        text: [{ film: "schritt3" },
          "Bring deinen Körper jetzt schon in die Haltung, in der du schießt.",
          { liste: [
            "Richte dich auf, als würde dich jemand am Kopf nach oben ziehen.",
            "Mach den unteren Rücken gerade.",
            "Lass die Schultern tief. Sie stehen genau über Hüfte und Füßen."
          ] },
          "Dreh dann den Kopf zum Ziel, bis Kinn und Nase dorthin zeigen. Dein Körper bleibt seitlich."] },
      { titel: "Heben und vorspannen", nummer: 4, // S. 91, 100–104, 231, 380
        text: [{ film: "schritt4" },
          "Prüf zuerst, ob vor dir und hinter dem Ziel alles frei ist.",
          { zwischentitel: "Bogen greifen" },
          { liste: [
            "Der Griff drückt zwischen Daumen und Zeigefinger in deine Hand.",
            "Die Finger sind locker und umklammern den Griff nicht.",
            "Dein Bogenarm ist gerade, aber nicht durchgedrückt."
          ] },
          { zwischentitel: "Bogen heben" },
          "Heb beide Hände gleichzeitig an, bis dein Bogenarm zum Ziel zeigt. Atme dabei ein.",
          { liste: [
            "Beide Hände sind auf einer Höhe, etwa bei Nase und Augen.",
            "Deine Schultern bleiben tief."
          ] },
          { zwischentitel: "Vorspannen" },
          "Zieh die Sehne jetzt ein kleines Stück. Das nennt man Vorspannen. Dabei richtest du Schultern und Pfeil noch einmal genau zum Ziel aus."] },
      { titel: "Ausziehen", nummer: 5, // S. 38, 111–112, 231
        text: [{ film: "schritt5" },
          "Zieh die Sehne gerade bis zum Gesicht und drück den Bogen gleichzeitig zum Ziel. Beides ist gleich stark.",
          { liste: [
            "Die Kraft kommt aus Rücken und Schultern, möglichst wenig aus den Armen.",
            "Dein Kopf bleibt ruhig: Die Sehne kommt zum Gesicht, nicht das Gesicht zur Sehne.",
            "Beide Hände bleiben etwa auf einer Höhe.",
            "Atme beim Ausziehen ein wenig aus."
          ] }] },
      { titel: "Ankern und zielen", nummer: 6, // S. 130–132, 143–145, 181
        text: [{ film: "schritt6" },
          "Deine Zughand kommt immer an derselben Stelle im Gesicht an. Diese Stelle heißt <b>Ankerpunkt</b>.",
          { liste: [
            "<b>Mit Visier:</b> Die Hand liegt unter dem Kiefer. Die Sehne berührt Kinn und Nasenspitze.",
            "<b>Ohne Visier:</b> Der Zeigefinger berührt oft den Mundwinkel."
          ] },
          "Richte nun das Visier oder die Pfeilspitze aus. Es ist normal, dass sich das Visier leicht bewegt.",
          "Hör dabei nicht auf zu ziehen: Dein Rücken arbeitet ganz leicht weiter. Von außen sieht man das kaum."] },
      { titel: "Lösen", nummer: 7, // S. 192–193, 203, 390
        text: [{ film: "schritt7" },
          "Entspann die Finger der Zughand, während dein Rücken weiterzieht. Die Sehne rollt dann von selbst über die Fingerspitzen.",
          { liste: [
            "Öffne die Hand nicht mit Absicht. Die Finger bleiben leicht gekrümmt.",
            "Deine Hand gleitet von allein nach hinten, dicht am Kiefer oder Hals entlang."
          ] }] },
      { titel: "Nachhalten", nummer: 8, // S. 37, 222–225, 231, 389–390
        text: [{ film: "schritt8" },
          "Der Schuss ist mit dem Lösen noch nicht zu Ende. Bleib in deiner Haltung, während der Pfeil fliegt.",
          { liste: [
            "Körper und Gesicht bleiben ruhig.",
            "Dein Blick bleibt auf dem Ziel.",
            "Danach atmest du ganz aus."
          ] },
          { zwischentitel: "Mit Bogenschlinge oder Fingerschlinge" },
          "Lass deine Bogenhand offen und locker. Die Schlinge fängt den Bogen auf, du musst ihn nicht festhalten.",
          "So gibt es weniger Ausreißer. Das sind Pfeile, die weit neben den anderen landen.",
          { zwischentitel: "Nachspüren" },
          "Wie hat sich der Schuss angefühlt?"] },
      { titel: "Alle Schritte zusammen",
        interaktion: { art: "Video steuern",
          film: "", // Hier später den Pfad zum eigenen Video eintragen, z. B. "medien/schiessablauf.mp4"
          kapitel: [ // start = Sekunde im Video, an der der Schritt beginnt
            { name: "Stand finden", start: 0 },
            { name: "Einnocken und greifen", start: 3 },
            { name: "Körper ausrichten", start: 6 },
            { name: "Heben und vorspannen", start: 9 },
            { name: "Ausziehen", start: 12 },
            { name: "Ankern und zielen", start: 15 },
            { name: "Lösen", start: 18 },
            { name: "Nachhalten", start: 21 }
          ], dauer: 24 },
        text: [{ schritte: ["Stand finden", "Einnocken und greifen", "Körper ausrichten", "Heben und vorspannen", "Ausziehen", "Ankern und zielen", "Lösen", "Nachhalten"] }] }
    ]
  },
  {
    id: "zielen", titel: "Richtig zielen", untertitel: "Zielmethoden im Überblick", bereich: "tec",
    abschnitte: [
      { titel: "Was heißt Zielen?",
        text: ["Zielen heißt, den Pfeil so loszuschicken, dass er das Ziel trifft. Er fliegt dabei nicht gerade, sondern in einem leichten Bogen.",
          "Wie hoch du halten musst, hängt also von der Entfernung ab. Die wichtigste Grundlage für jeden Treffer bleibt aber ein immer gleicher Schussablauf.",
          { zwischentitel: "Zielen und Visieren" },
          "Zielen kannst du allein mit Kopf und Körper. Zum Visieren brauchst du dagegen ein Hilfsmittel, zum Beispiel ein Visier am Bogen.",
          "Welchen Weg du nutzt, hängt vor allem von deinem Bogen ab."] },
      // Bewusst zielen: Forsch & Alles S. 84-85, World Archery Coaching Manual S. 250-251. Pfeilspitze bei Blankbogen und Langbogen: Wunsch J, 27.12.2026
      { titel: "Bewusst zielen",
        text: ["Dabei nutzt du einen festen Bezugspunkt, zum Beispiel die Pfeilspitze oder ein Visier.",
          { zwischentitel: "Mit der Pfeilspitze" },
          "So zielst du oft mit Blankbögen und Langbögen. Je nach Entfernung hältst du die Spitze über oder unter das Ziel.",
          { bild: "pfeilspitze" },
          { zwischentitel: "Mit Visier" },
          "Du stellst das Visier für jede Entfernung ein und hältst den Punkt auf das Ziel.",
          { zwischentitel: "Was du dafür brauchst" },
          "Bewusstes Zielen klappt nur mit einem sehr gleichmäßigen Ablauf und wenn du Entfernungen gut schätzen kannst."] },
      // Forsch & Alles S. 86, World Archery Coaching Manual S. 250 (Übung und Wiederholung)
      { titel: "Intuitiv zielen",
        text: ["Hier schaust du nur auf den Punkt, den du treffen willst, mit beiden Augen offen. An Pfeil und Bogen denkst du nicht.",
          "Dein Körper lernt aus vielen Schüssen, wohin er zielen muss, ähnlich wie beim Werfen eines Balls.",
          "Das klappt oft schon bei Anfängern erstaunlich gut. Bis du diese Technik routiniert anwenden kannst, brauchst du aber viel Übung und viele Wiederholungen."] },
      // Zweiter Tipp: Wunsch J, 27.12.2026, passt zu "Target Panic" im World Archery Coaching Manual S. 241-242
      { titel: "Tipps für den Anfang",
        text: [{ liste: [
          "Konzentrier dich zuerst auf den Ablauf, nicht auf das Treffen.",
          "Verfall nicht in Panik, sobald dein Visier in der Mitte der Zielscheibe ist. Achte auf einen sauberen Ablauf, statt auf den „richtigen“ Moment zum Loslassen zu warten.",
          "Probier ruhig verschiedene Wege aus. Dein Trainer hilft dir, den passenden zu finden."
        ] }] },
      // World Archery Coaching Manual S. 105, 134, 141, 183. Vergleich mit Kimme und Korn: J, 27.12.2026
      { titel: "Sehnenschatten",
        text: ["Wenn du mit Visier schießt, siehst du im vollen Auszug die Sehne als hellen, unscharfen Strich vor dem Bogen.",
          "Die Sehne selbst bewegt sich dabei nicht. Sie scheint nur zu wandern, wenn dein Auge an einer anderen Stelle ist, etwa weil du den Kopf neigst.",
          "Du weißt schon: Beim Bogenschießen soll der Ablauf immer gleich sein. Deshalb solltest du auch den Sehnenschatten immer an derselben Stelle sehen.",
          "So funktioniert das Visieren wie bei einem Gewehr mit Kimme und Korn: Der Sehnenschatten ist hinten die Kimme, dein Visier ist vorne das Korn.",
          "Viele Schützen „legen“ den Sehnenschatten deshalb zum Beispiel an die Kante des Griffstücks."],
        uebung: { art: "Simulation", aufgabe: "Bring das Visier in die Mitte der Zielscheibe und den Sehnenschatten an die Kante des Griffstücks.",
          schuesse: 3, erklaerung: "Visier und Sehnenschatten waren jedes Mal an derselben Stelle. So landen deine Pfeile nah beieinander." } }
    ]
  },
  { id: "aufwaermen", titel: "Richtig aufwärmen", untertitel: "Den Körper auf das Training vorbereiten", bereich: "kg" },
  { id: "atmung", titel: "Atmung beim Schuss", untertitel: "Wann du ein- und ausatmest", bereich: "kg" },
  { id: "wertung", titel: "Treffer werten", untertitel: "Treffer richtig auswerten", bereich: "umg" },   // Wissensbereich wie Thesis Kap. 1.2 (J, 01.01.2027)
  { id: "fehler", titel: "Häufige Fehler", untertitel: "Häufige Fehler erkennen und vermeiden", bereich: "tec" },
  { id: "uebungen", titel: "Übungen ohne Bogen", untertitel: "Muskeln und Haltung stärken", bereich: "kg" },
  { id: "konzentration", titel: "Konzentration", untertitel: "Konzentriert von Schuss zu Schuss", bereich: "kg" },
  { id: "lagerung", titel: "Lagern und Transport", untertitel: "Bogen und Pfeile richtig lagern", bereich: "pfl" },
  { id: "pflege", titel: "Ausrüstung pflegen", untertitel: "Sehne und Bogen pflegen", bereich: "pfl" },
  { id: "technikunterschiede", titel: "Technik je Bogenart", untertitel: "Technik je nach Bogenart", bereich: "tec" },
  { id: "pfeilkunde", titel: "Den Pfeil verstehen", untertitel: "Aufbau und Auswahl von Pfeilen", bereich: "aus" },
  {
    id: "bogenauswahl", titel: "Den Bogen auswählen", untertitel: "Den passenden Bogen finden", bereich: "aus",
    abschnitte: [
      { titel: "Der erste Bogen ist nicht der letzte",
        text: ["Welcher Bogen wirklich zu dir passt, merkst du erst beim Schießen, also mach dir nicht zu viel Druck.",
          "Der beste Bogen ist der, mit dem du gut zurechtkommst und den du gern in die Hand nimmst. Die besten technischen Werte muss er dafür nicht haben."] },
      { titel: "Der häufigste Fehler: Ein zu starker Bogen",
        text: ["Bogenschießen ist ein Gefühls- und Koordinationssport. Mit zu viel Zuggewicht kämpfst du gegen den Bogen und lernst keine saubere Technik.",
          "Auch der hundertste Pfeil sollte sich noch leicht ziehen lassen. Steigere das Zuggewicht erst später und langsam, denn Sehnen und Bänder brauchen Zeit.",
          "Richtwerte für den Anfang:",
          { liste: ["<b>Frauen:</b> bis ca. 15–20 lbs", "<b>Männer:</b> bis ca. 20–30 lbs"] },
          "25 lbs entsprechen etwa 11 kg auf der Zughand."] },
      // Leihen: Wunsch J, 27.12.2026, dazu Forsch & Alles S. 38 (Mieten statt kaufen)
      { titel: "Nicht gleich kaufen",
        text: ["Wenn du die Möglichkeit hast, leih dir zuerst in einem Verein einen Bogen aus. Lern erst einmal, mit ihm umzugehen.",
          "Auch in vielen Fachgeschäften kannst du ganze Bogensets ausleihen. Oft wird die Miete später beim Kauf angerechnet.",
          "Das lohnt sich gerade am Anfang: Du startest mit einem leichten Bogen und willst dein Zuggewicht später vielleicht noch erhöhen.",
          { zwischentitel: "Wenn du dann kaufst" },
          "Kauf keinen Bogen online, ohne ihn zu testen. Halte ihn vorher in der Hand und schieß ein paar Pfeile damit.",
          "Das geht im Fachgeschäft, auf einer Messe oder beim Bogenbauer. Kauf am besten gleich passende Pfeile dazu."] },
      { titel: "Rechts oder links?",
        text: ["Deine geschicktere Hand zieht die Sehne. Als Rechtshänder hältst du den Bogen also links und brauchst einen Rechtshandbogen.",
          { zwischentitel: "Auszugslänge" },
          "Das ist der Abstand von der Vorderkante des Bogens bis zur Sehne im vollen Auszug. Bei den meisten Menschen liegt er zwischen 26 und 28 Zoll.",
          "Wer groß ist, braucht entsprechend einen längeren Bogen.",
          { zwischentitel: "Grob schätzen" },
          "Deine Arme sind ausgestreckt von Fingerspitze zu Fingerspitze etwa so lang, wie du groß bist. Teilst du diese Länge durch 2,5, kennst du ungefähr deine Auszugslänge.",
          { minitool: "Auszugslänge schätzen" },
          "Genau misst du deine Auszugslänge im Fachgeschäft mit einem Messpfeil. Mit etwas Übung wird sie oft noch länger."] },
      { titel: "Preis und Bogenart",
        text: ["Ordentliche Bögen gibt es bereits ab ca. 200&nbsp;Euro.",
          "Weißt du noch nicht, was du willst, ist ein dreiteiliger Recurve-Übungsbogen (Take-Down) ein guter Start. Er verzeiht Fehler, und wenn du stärker wirst, baust du einfach kräftigere Wurfarme an."],
        uebung: { art: "Checkliste", titel: "Checkliste erstellen" } }
    ]
  },
  { id: "reparatur", titel: "Kleine Reparaturen", untertitel: "Kleine Schäden selbst reparieren", bereich: "pfl" },
  { id: "gesundheit", titel: "Gesund schießen", untertitel: "Gesund bleiben beim Bogenschießen", bereich: "kg" },
  { id: "wettkampf", titel: "Wettkämpfe", untertitel: "Ablauf eines Wettkampfs", bereich: "umg" }
];

/* Lektionen ohne eigene Abschnitte bekommen Platzhalter (bis die Miro-Texte übernommen sind) */
LEKTIONEN.forEach(function (l) {
  if (!l.abschnitte) {
    l.abschnitte = platzhalterAbschnitte(l.untertitel);
    l.gesperrt = true;   // noch nicht erstellt: Die App zeigt dann die Sperrseite (siehe js/ansicht-lektion.js)
  }
});
