/*
  Inhalte der App: Wissensbereiche und Lektionen
  ------------------------------------------------
  Hier stehen nur Inhalte, kein Programmcode. Texte können direkt geändert werden.
  Quelle der Inhalte: Miro-Board (Lerneinheiten-Karten), Stand 20.12.2026.

  Aufbau einer Lektion:
    id         kurzer Name ohne Leerzeichen (für Speicher und Adresse)
    titel      Name auf dem Lernpfad
    untertitel ein Satz, worum es geht
    bereich    Kürzel des Wissensbereichs (siehe BEREICHE)
    abschnitte genau 5 Abschnitte, jeder mit:
                 titel   Überschrift
                 text    Liste von Absätzen (Text, oder {liste: [...]} für Aufzählungen)
                 bild    (optional) Beschreibung des Platzhalterbilds
                 uebung  (optional) {art: "...", aufgabe: "..."} – wird später als echte Übung gebaut
  Reihenfolge der Liste = empfohlener Lernweg.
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

var LEKTIONEN = [
  {
    id: "arten", titel: "Arten", untertitel: "Arten des Bogenschießens im Überblick", bereich: "umg",
    abschnitte: [
      { titel: "Viele Wege zum Bogensport",
        text: ["Bogenschießen ist viel abwechslungsreicher, als die meisten denken: Man kann drinnen oder draußen schießen, im Wettkampf oder einfach in der Freizeit, allein oder mit anderen. Du musst dich am Anfang nicht festlegen. Probier ruhig verschiedene Arten aus und finde heraus, was dir am meisten Spaß macht."] },
      { titel: "Scheibenschießen (Halle und im Freien)",
        text: [
          "Diese Art kennst du vielleicht von den Olympischen Spielen. Du schießt auf eine Zielscheibe mit verschiedenfarbigen Ringen. Das Ziel steht in einer festen, bekannten Entfernung.",
          "Im Verein schießt du meist auf Ringscheiben: im Winter in der Halle, im Sommer draußen.",
          { liste: [
            "<b>Halle:</b> meist 18 m, eine kleine Scheibe (z. B. 40 cm) und 3 Pfeile pro Durchgang. Einen Durchgang nennt man <b>Passe</b>.",
            "<b>Im Freien:</b> je nach Alter und Bogen 30 bis 70 m, meist eine große 122-cm-Scheibe und 6 Pfeile pro Passe."
          ] },
          "Für Kinder gibt es kürzere Entfernungen und größere Scheiben."
        ],
        bild: "Ringscheibe auf dem Schießplatz (Halle oder im Freien)" },
      { titel: "Feldbogen",
        text: ["Beim Feldbogen läufst du mit einer kleinen Gruppe eine Strecke durch die Natur und schießt unterwegs auf Scheiben. Manche Entfernungen sind angegeben, andere musst du selbst schätzen. Gewertet wird, wie genau du triffst."],
        bild: "Feldbogen-Scheibe im Gelände" },
      { titel: "3D-Schießen und weitere Arten",
        text: [
          "Hier sind die Ziele lebensgroße Tierfiguren aus Kunststoff, die irgendwo im Gelände stehen. Wie weit sie entfernt sind, weißt du nicht. Weil das mit jedem Bogen geht, ist 3D bei Familien und Freundesgruppen sehr beliebt.",
          { liste: [
            "<b>Bogenschießen vom Pferd:</b> Schießen aus dem Sattel",
            "<b>Kyudo:</b> japanisches Bogenschießen, ruhig und mit festen Ritualen",
            "<b>Bogenlaufen:</b> eine Mischung aus Laufen und Schießen, bei der auch das Tempo zählt"
          ] }
        ],
        bild: "3D-Tierfigur" },
      { titel: "Wie fange ich an?",
        text: ["Am besten mit einem Schnupperkurs. Danach findest du in einem Verein in deiner Nähe Leute, die dich beraten können. Kauf am Anfang nichts blind im Internet, denn welcher Bogen zu dir passt, merkst du erst beim Schießen."],
        uebung: { art: "Bildauswahl", aufgabe: "Tippe auf das passende Bild: Du schießt auf Tierfiguren im Wald. Welches Bild passt?" } }
    ]
  },
  {
    id: "sicherheit", titel: "Sicherer Umgang", untertitel: "Sicherer Umgang mit Pfeil und Bogen", bereich: "sic",
    abschnitte: [
      { titel: "Ist Bogenschießen gefährlich?",
        text: ["Nein, das Risiko ist sehr klein. Damit es so bleibt, gibt es ein paar einfache Regeln, die alle auf dem Platz kennen und immer einhalten. Sie sind schnell gelernt und werden bald zur Gewohnheit."] },
      { titel: "Die wichtigsten Regeln",
        text: [{ liste: [
          "Richte den Bogen nie auf Menschen oder Tiere, auch nicht ohne Pfeil.",
          "Lege den Pfeil erst auf die Sehne, wenn du sicher an deinem Platz stehst, niemals im Gehen.",
          "Schieße nie senkrecht in die Luft, denn du weißt nicht, wo der Pfeil landet.",
          "Neben und hinter dem Ziel muss alles frei und sicher sein.",
          "Renne nie, schon gar nicht mit Pfeilen in der Hand.",
          "Störe niemanden, der gerade schießt."
        ] }] },
      { titel: "Pfeile holen",
        text: [
          "Überraschend, aber wahr: Die meisten Unfälle passieren nicht beim Schießen, sondern beim Pfeileholen.",
          { liste: [
            "Geh nicht direkt von vorne auf die Scheibe zu, weil im Boden Pfeile stecken können.",
            "Stell dich neben die Scheibe, nie davor.",
            "Halte die Scheibe mit einer Hand fest und zieh den Pfeil mit der anderen langsam und gerade heraus.",
            "Schau vorher, ob jemand hinter dir steht."
          ] }
        ],
        bild: "Richtig Pfeile ziehen (seitlich neben der Scheibe)" },
      { titel: "Kaputte Pfeile und zwei goldene Regeln",
        text: [
          "Ein beschädigter Pfeil kann beim Schuss brechen und dich verletzen. Sortiere ihn deshalb sofort aus und schieße ihn nie wieder.",
          { liste: [
            "<b>Nie ohne Pfeil schießen (Leerschuss):</b> Ohne Pfeil geht die ganze Kraft in den Bogen. Er kann brechen, und die Teile können dich verletzen.",
            "<b>Nie weiter ziehen als vorgesehen</b> und nicht lange im vollen Auszug bleiben. Sonst ermüdet das Material und kann brechen."
          ] }
        ] },
      { titel: "Finde den Fehler",
        text: ["Tippe im Bild auf den Fehler. Danach erscheint eine kurze Erklärung."],
        uebung: { art: "Hotspot im Bild", aufgabe: "Person zeigt mit gespanntem Bogen zur Seite auf andere. Wo ist der Fehler?" } }
    ]
  },
  { id: "verhalten", titel: "Verhalten", untertitel: "Verhalten auf dem Schießplatz", bereich: "umg" },
  { id: "fachbegriffe", titel: "Fachbegriffe", untertitel: "Wichtige Fachbegriffe verstehen", bereich: "pfl" },
  { id: "bogenarten", titel: "Bogenarten", untertitel: "Recurve, Compound, Blank- und Langbogen", bereich: "aus" },
  { id: "bestandteile-recurve", titel: "Bestandteile Recurve\u00ADbogen", untertitel: "Woraus ein Recurvebogen besteht", bereich: "aus" },
  { id: "bestandteile-compound", titel: "Bestandteile Compound\u00ADbogen", untertitel: "Woraus ein Compoundbogen besteht", bereich: "aus" },
  { id: "zubehoer", titel: "Zubehör", untertitel: "Zubehör, das du brauchst", bereich: "aus" },
  { id: "kontrolle", titel: "Kontrolle", untertitel: "Ausrüstung vor dem Schießen prüfen", bereich: "sic" },
  { id: "orte", titel: "Orte", untertitel: "Orte, an denen du schießen kannst", bereich: "umg" },
  { id: "schiessablauf", titel: "Schießablauf", untertitel: "Der Schuss Schritt für Schritt", bereich: "tec" },
  { id: "aufwaermen", titel: "Aufwärmen", untertitel: "Aufwärmen vor dem Training", bereich: "kg" },
  { id: "atmung", titel: "Atmung", untertitel: "Richtig atmen beim Schuss", bereich: "kg" },
  { id: "zielen", titel: "Zielen", untertitel: "Zielmethoden im Überblick", bereich: "tec" },
  { id: "wertung", titel: "Wertung", untertitel: "Treffer richtig auswerten", bereich: "tec" },
  { id: "fehler", titel: "Häufige Fehler", untertitel: "Häufige Fehler erkennen und vermeiden", bereich: "tec" },
  { id: "uebungen", titel: "Unterstützende Übungen", untertitel: "Übungen ohne Bogen", bereich: "kg" },
  { id: "konzentration", titel: "Konzentration", untertitel: "Konzentriert von Schuss zu Schuss", bereich: "kg" },
  { id: "lagerung", titel: "Lagerung", untertitel: "Bogen und Pfeile richtig lagern", bereich: "pfl" },
  { id: "pflege", titel: "Pflege", untertitel: "Sehne und Bogen pflegen", bereich: "pfl" },
  { id: "technikunterschiede", titel: "Technik\u00ADunterschiede", untertitel: "Technik je nach Bogenart", bereich: "tec" },
  { id: "pfeilkunde", titel: "Pfeilkunde", untertitel: "Aufbau und Auswahl von Pfeilen", bereich: "aus" },
  { id: "bogenauswahl", titel: "Auswahl Bogen", untertitel: "Den passenden Bogen finden", bereich: "aus" },
  { id: "reparatur", titel: "Reparatur", untertitel: "Kleine Schäden selbst reparieren", bereich: "pfl" },
  { id: "gesundheit", titel: "Gesundes Bogen\u00ADschießen", untertitel: "Gesund bleiben beim Bogenschießen", bereich: "kg" },
  { id: "wettkampf", titel: "Wettkampf", untertitel: "Ablauf eines Wettkampfs", bereich: "umg" }
];

/* Lektionen ohne eigene Abschnitte bekommen Platzhalter (bis die Miro-Texte übernommen sind) */
LEKTIONEN.forEach(function (l) {
  if (!l.abschnitte) l.abschnitte = platzhalterAbschnitte(l.untertitel);
});
