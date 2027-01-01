/*
  Hochformat (Wunsch J, 01.01.2027)
  ---------------------------------
  Die App ist für das Hochformat gemacht. Hält man das Handy quer, legt sich ein Hinweis über alles:
  "Dreh dein Handy". Dreht man zurück, geht es genau dort weiter, wo man war.

  Warum nur ein Hinweis und keine echte Sperre? Das iPhone lässt Webseiten das Drehen nicht sperren:
  Safari beachtet weder "orientation" in app.webmanifest noch screen.orientation.lock() (caniuse.com, 01.01.2027).
  Auf Android hält die installierte App das Hochformat über app.webmanifest ohnehin fest.

  Gilt nur für Handys: Computer (Maus) und Tablets (auch quer mindestens 500 px hoch) sind ausgenommen.
  Gemessen wird am Bildschirm, nicht am Fenster. So löst die eingeblendete Tastatur den Hinweis nicht aus.
  Der Spinewert-Rechner liegt als eigene Seite in der App und wird vom Hinweis mit abgedeckt.
*/
(function () {
  var hinweis = document.createElement("div");
  hinweis.className = "drehhinweis";
  hinweis.setAttribute("role", "alert");
  hinweis.hidden = true;
  hinweis.innerHTML = '<div class="drehhinweis-symbol">' + ICON.handy + "</div>" +
    '<p class="drehhinweis-titel">Dreh dein Handy</p>' +
    "<p>Die App ist für das Hochformat gemacht.</p>";
  document.body.appendChild(hinweis);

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

  function pruefe() {
    var quer = istHandy() && istQuer();
    hinweis.hidden = !quer;
    var app = document.getElementById("app");
    if (app) app.setAttribute("aria-hidden", quer ? "true" : "false");   // Screenreader lesen dann nur den Hinweis
  }

  if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener("change", pruefe);
  window.addEventListener("orientationchange", pruefe);
  window.addEventListener("resize", pruefe);
  pruefe();
})();
