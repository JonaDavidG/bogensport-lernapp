/*
  Hochformat (Wunsch J, 01.01.2027: "Die Anwendung bleibt komplett locked im Hochformat, so wie bei Duolingo")
  -----------------------------------------------------------------------------------------------------
  Hält man das Handy quer, soll gar nichts passieren. Eine App aus dem App Store kann das Drehen einfach sperren.
  Eine Web-App auf dem iPhone kann das nicht: Safari beachtet weder "orientation" in app.webmanifest
  noch screen.orientation.lock() (caniuse.com, 01.01.2027). Auf Android hält die installierte App das Hochformat
  über app.webmanifest ohnehin fest.

  Deshalb dieser Trick: Dreht das Handy die Seite ins Querformat, dreht dieses Skript den ganzen Inhalt
  um 90 Grad zurück (Klasse "gedreht" an <html>, Maße in --quer-b und --quer-h, siehe css/app.css).
  Für den Menschen, der das Handy hält, bleibt die App damit stehen wie vorher.

  Der Browser meldet Finger und Positionen aber weiter im gedrehten Fenster. Wo die App selbst rechnet
  (Wischen, Festhalten, Karten ziehen, Klickbild, Abschluss-Animation), rechnet sie deshalb mit
  Hochformat.punkt() und Hochformat.rechteck() in die Lage des Inhalts um. Ohne Drehung ändern beide nichts.

  Gilt nur für Handys: Computer (Maus) und Tablets (auch quer mindestens 500 px hoch) sind ausgenommen.
  Gemessen wird am Bildschirm, nicht am Fenster. So löst die eingeblendete Tastatur nichts aus.
*/
var Hochformat = (function () {
  var drehung = 0;              // 0 = nichts gedreht, -90 = Inhalt nach links gedreht, 90 = nach rechts
  var breite = 0, hoehe = 0;    // Fenster im Querformat, beim letzten Prüfen

  /* Quer, wenn das Gerät es meldet oder das Fenster breiter ist als die kurze Seite des Bildschirms.
     Das Zweite fängt iPhones ab, die die Lage nicht zuverlässig melden. Die Tastatur ändert nur die Höhe, nie die Breite. */
  function istQuer() {
    var gemeldet = screen.orientation && screen.orientation.type ? screen.orientation.type.indexOf("landscape") === 0
      : typeof window.orientation === "number" && Math.abs(window.orientation) === 90;   // ältere iPhones
    return gemeldet || window.innerWidth > Math.min(screen.width, screen.height) + 1;
  }

  function istHandy() {
    return window.matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 500;
  }

  /* In welche Richtung wurde das Handy gedreht? 90 = gegen den Uhrzeigersinn (Oberkante links), -90 = im Uhrzeigersinn */
  function winkel() {
    if (typeof window.orientation === "number") return window.orientation;   // iPhone und Android kennen das noch
    if (screen.orientation && typeof screen.orientation.angle === "number") return screen.orientation.angle === 270 ? -90 : screen.orientation.angle;
    return 90;
  }

  function pruefe() {
    breite = window.innerWidth;
    hoehe = window.innerHeight;
    drehung = !(istHandy() && istQuer()) ? 0 : winkel() === -90 ? 90 : -90;   // immer gegen die Drehung des Handys
    var html = document.documentElement;
    html.style.setProperty("--quer-b", hoehe + "px");    // Breite des Inhalts = Höhe des Fensters
    html.style.setProperty("--quer-h", breite + "px");   // Höhe des Inhalts = Breite des Fensters
    html.classList.toggle("gedreht", drehung !== 0);
    html.classList.toggle("gedreht-links", drehung === -90);
    html.classList.toggle("gedreht-rechts", drehung === 90);
  }

  /* Punkt im Fenster (clientX, clientY) → Punkt im Inhalt */
  function punkt(x, y) {
    if (drehung === -90) return { x: hoehe - y, y: x };
    if (drehung === 90) return { x: y, y: breite - x };
    return { x: x, y: y };
  }

  /* Wie getBoundingClientRect(), aber in der Lage des Inhalts */
  function rechteck(el) {
    var r = el.getBoundingClientRect();
    if (!drehung) return r;
    var a = punkt(r.left, r.top), b = punkt(r.right, r.bottom);
    var links = Math.min(a.x, b.x), oben = Math.min(a.y, b.y), rechts = Math.max(a.x, b.x), unten = Math.max(a.y, b.y);
    return { left: links, top: oben, right: rechts, bottom: unten, width: rechts - links, height: unten - oben, x: links, y: oben };
  }

  if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener("change", pruefe);
  window.addEventListener("orientationchange", function () { pruefe(); setTimeout(pruefe, 300); });   // manche Handys melden die neuen Maße erst später
  window.addEventListener("resize", pruefe);
  pruefe();

  return { punkt: punkt, rechteck: rechteck, gedreht: function () { return drehung !== 0; } };
})();
