/*
  Bilder der Lektionen und Übungen
  --------------------------------
  Alle Fotos und Grafiken der App stehen hier an einer Stelle.
  Solange "datei" leer ist, zeigt die App einen Platzhalter mit der Beschreibung aus "text".

  Eigenes Bild einsetzen: Datei in den Ordner medien/ legen und den Pfad eintragen, z. B.
    halle: { text: "Ringscheibe in der Halle", datei: "medien/halle.jpg" }
*/
var BILDER = {
  /* Arten des Bogensports */
  halle:  { text: "Ringscheibe in der Halle", datei: "" },
  freien: { text: "Ringscheibe im Freien", datei: "" },
  feld:   { text: "Feldbogen-Scheibe im Gelände", datei: "" },
  feldBergauf: { text: "Schuss bergauf im Gelände auf eine Feldbogen-Scheibe", datei: "" },
  tier:   { text: "3D-Tierfigur", datei: "" },

  /* Sicher schießen */
  sicherStehen: { text: "Person an der Schießlinie, der Bogen zeigt zur Scheibe, davor ist alles frei", datei: "" },
  pfeilZiehen:  { text: "Pfeil richtig ziehen: seitlich neben der Scheibe, eine Hand an der Scheibe", datei: "" },
  pfeilKaputt:  { text: "Gesplitterter Pfeilschaft von Nahem", datei: "" },

  /* Sicher schießen: Finde den Fehler */
  fehlerZuFrueh:  { text: "Person an der Schießlinie hat schon einen Pfeil eingelegt, andere Personen sind noch vor der Linie", datei: "" },
  fehlerZiehen:   { text: "Person zieht einen Pfeil aus der Scheibe, eine andere Person steht direkt davor", datei: "" },
  fehlerGehen:    { text: "Person geht zur Schießlinie, der Pfeil liegt schon auf der Sehne", datei: "" },
  fehlerSplitter: { text: "Pfeil mit gesplittertem Schaft, im Bogen eingelegt", datei: "" },

  /* Regeln am Schießplatz, Fachbegriffe */
  schiessplatz: { text: "Schießplatz von hinten: Wartelinie, Schießlinie und Scheiben", datei: "" },
  anDerLinie:   { text: "Mehrere Personen schießen von der Schießlinie, andere warten dahinter", datei: "" },
  training:     { text: "Im Training: Eine Person zeigt einer anderen etwas am Bogen", datei: "" },
  standhoehe:   { text: "Aufgespannter Bogen, der Abstand zwischen Griff und Sehne ist markiert", datei: "" },
  pfeilNocke:   { text: "Pfeil auf der Sehne von Nahem, mit Nocke und Leitfeder", datei: "" },

  /* Bogenarten */
  langbogen:     { text: "Langbogen", datei: "" },
  recurve:       { text: "Einfacher Recurvebogen", datei: "" },
  olympisch:     { text: "Olympischer Recurvebogen", datei: "" },
  compound:      { text: "Compoundbogen mit Rollen (Cams)", datei: "" },
  takedown:      { text: "Take-Down-Recurve: Mittelteil und zwei Wurfarme", datei: "" },

  /* Aufbau Recurvebogen */
  recurveGanz:    { text: "Ganzer Recurvebogen von der Seite", datei: "" },
  recurveMitte:   { text: "Mittelteil eines Recurvebogens von der Seite", datei: "" },
  recurveSehne:   { text: "Mitte der Sehne mit Nockpunkt", datei: "" },
  recurveAuflage: { text: "Pfeilauflage, Button und Klicker von Nahem", datei: "" },
  beschriftung:   { text: "Beschriftung am unteren Wurfarm", datei: "" },

  /* Aufbau Compoundbogen (das Foto vom ganzen Bogen ist "compound" bei den Bogenarten) */
  compoundRolle:   { text: "Rolle am Wurfarm mit Sehne und Kabeln", datei: "" },
  compoundVisier:  { text: "Visier mit Scope und Wasserwaage", datei: "" },
  compoundPeep:    { text: "Peep in der Sehne von Nahem", datei: "" },
  compoundLoop:    { text: "D-Loop mit eingehängtem Release", datei: "" },
  auflageKlinge:   { text: "Pfeil auf einer Klingen-Auflage", datei: "" },
  auflageBuerste:  { text: "Pfeil in einer Bürsten-Auflage", datei: "" },

  /* Schießablauf (Lernkarten bei den Fachbegriffen, die Lektion selbst hat Videos) */
  schritt7: { text: "Finger lösen die Sehne", datei: "" },
  schritt8: { text: "Haltung direkt nach dem Schuss", datei: "" },

  /* Richtig zielen */
  sehnenschatten: { text: "Blick durch den Bogen auf die Scheibe", datei: "" }
};

function hatBild(name) { return BILDER[name].datei !== ""; }

/* Das Bild selbst oder der Platzhalter. beschriften = true: mit Bildunterschrift */
function bild(name, beschriften) {
  var b = BILDER[name];
  if (!hatBild(name)) return '<span class="platzhalter">Bild: ' + b.text + "</span>";
  var foto = '<img src="' + b.datei + '" alt="' + b.text + '" draggable="false">';
  return beschriften ? '<figure class="bild">' + foto + "<figcaption>" + b.text + "</figcaption></figure>" : foto;
}

/*
  Videos in den Abschnitten, z. B. datei: "medien/compound-zeitlupe.mp4"
  schleife: true = läuft ohne Ton von selbst immer wieder, Antippen hält an
*/
var FILME = {
  compoundSchuss:  { text: "Schuss mit dem Compoundbogen in Zeitlupe", datei: "" },
  auflageDropAway: { text: "Drop-Away-Auflage klappt beim Schuss weg (Schleife)", datei: "", schleife: true },

  /* Schießablauf: je Schritt ein Video, das die Bewegung aus mehreren Ansichten zeigt */
  schritt1: { text: "Stand, aus mehreren Ansichten", datei: "" },
  schritt2: { text: "Vorbereitung, aus mehreren Ansichten", datei: "" },
  schritt3: { text: "Kopf drehen, aus mehreren Ansichten", datei: "" },
  schritt4: { text: "Heben, aus mehreren Ansichten", datei: "" },
  schritt5: { text: "Ausziehen, aus mehreren Ansichten", datei: "" },
  schritt6: { text: "Ankern, aus mehreren Ansichten", datei: "" },
  schritt7: { text: "Zielen, aus mehreren Ansichten", datei: "" },
  schritt8: { text: "Dehnen und lösen, aus mehreren Ansichten", datei: "" },
  schritt9: { text: "Nachhalten, aus mehreren Ansichten", datei: "" }
};

function film(name) {
  var f = FILME[name];
  if (!f.datei) return '<span class="platzhalter">Video: ' + f.text + "</span>";
  // Wer in den Geräteeinstellungen weniger Bewegung wählt, startet auch die Schleife selbst
  var ruhig = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var art = f.schleife && !ruhig ? 'autoplay loop onclick="this.paused ? this.play() : this.pause()"' : "controls";
  return '<div class="film abschnitt-film"><video src="' + f.datei + '" ' + art + ' muted playsinline preload="metadata" aria-label="' + f.text + '"></video></div>';
}
