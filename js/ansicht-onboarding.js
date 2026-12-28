/*
  Ansicht: Onboarding (Wunsch J, 28.12.2026)
  ------------------------------------------
  Drei kurze Seiten beim ersten Öffnen der installierten App: #onboarding/1 bis #onboarding/3.
  Im Browser erscheint stattdessen die Installationsanleitung (js/ansicht-installieren.js).
  Man kann das Onboarding überspringen und in den Einstellungen wieder ansehen. Es fragt nichts ab.
  Grundlagen: wenig auf einmal (Jacobsen & Meyer 2019, S. 43; Chou 2019, Kap. 16),
  sagen, worum es geht (Kerres 2018, S. 455), Animation in Einführungen (Jacobsen & Meyer 2019, S. 498).
*/
var AnsichtOnboarding = (function () {

  var SEITEN = [
    {
      bild: function () { return '<img class="app-symbol" src="symbole/symbol-180.png" alt="">'; },
      titel: "Willkommen beim Bogensport!",
      text: ["Hier lernst du die Grundlagen, Schritt für Schritt.",
        "Die App ergänzt dein Training. Das Schießen selbst übst du mit deinem Trainer oder deiner Trainerin."]
    },
    {
      bild: function () { return '<div class="onboarding-scheibe">' + zielscheibe(5, 144, "") + "</div>"; },
      titel: "Jede Lektion ist eine Zielscheibe",
      text: ["Je mehr du schaffst, desto mehr Ringe werden farbig. Hast du alle Abschnitte und Übungen gemacht, trifft der Pfeil die Mitte. Dann ist die Lektion abgeschlossen.",
        "Wir empfehlen dir eine Reihenfolge. Du kannst aber jede Lektion frei wählen."]
    },
    {
      bild: function () {
        return '<ul class="onboarding-tools">' +
          [[ICON.buch, "Glossar"], [ICON.pfeil, "Spinewert-Rechner"], [ICON.auflage, "Distanz und Scheibe"], [ICON.checkliste, "Checkliste Bogenkauf"]]
            .map(function (t) { return "<li>" + t[0] + "<span>" + t[1] + "</span></li>"; }).join("") + "</ul>";
      },
      titel: "Schnell etwas nachschlagen",
      text: ["Unter „Tools“ findest du das Glossar, den Spinewert-Rechner und mehr.",
        "Dein Lernstand bleibt nur auf diesem Handy."]
    }
  ];

  /* Von selbst nur in der installierten App und nur, bis es einmal beendet oder übersprungen wurde */
  function beimStartNoetig() {
    return AnsichtInstallieren.istInstalliert() && !Speicher.einstellung("onboardingGesehen");
  }

  /* nr: Seite 1 bis 3 (aus der Adresse) */
  function zeige(nr) {
    nr = Math.min(Math.max(parseInt(nr, 10) || 1, 1), SEITEN.length);
    var seite = SEITEN[nr - 1];
    var letzte = nr === SEITEN.length;

    App.kopf.className = "kopf";
    App.kopf.innerHTML = '<div class="lektion-status"><span>' + nr + " von " + SEITEN.length + "</span></div>";
    App.inhalt.className = "abschluss onboarding";
    App.inhalt.innerHTML = '<div class="abschluss-mitte">' + seite.bild() +
      '<div class="abschluss-text">' + App.titel(seite.titel) +
      seite.text.map(function (t) { return "<p>" + t + "</p>"; }).join("") + "</div></div>";
    App.setzeFuss('<div class="abschluss-knoepfe">' +
      '<button class="knopf primaer" id="weiter">' + (letzte ? "Los geht’s" : "Weiter" + ICON.rechts) + "</button>" +
      (letzte ? "" : '<button class="knopf sekundaer" id="ueberspringen">Überspringen</button>') + "</div>");

    document.getElementById("weiter").addEventListener("click", function () {
      if (letzte) beende();
      else App.ersetze("#onboarding/" + (nr + 1));
    });
    if (!letzte) document.getElementById("ueberspringen").addEventListener("click", beende);

    var scheibe = App.inhalt.querySelector(".onboarding-scheibe");
    if (scheibe) animiere(scheibe);
  }

  /* Zum Lernpfad, oder zurück in die Einstellungen, wenn man von dort kommt */
  function beende() {
    Speicher.setzeEinstellung("onboardingGesehen", true);
    App.zurueckZu(App.zurueckZiel());
  }

  /* Die Ringe werden nacheinander farbig, dann trifft der Pfeil. Bei "Bewegung reduzieren" steht alles sofort da. */
  function animiere(scheibe) {
    if (!scheibe.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    scheibe.querySelectorAll(".scheibe > circle").forEach(function (ring, i) {
      ring.animate([{ fill: "var(--aus)", stroke: "var(--aus-linie)" }, {}], { duration: 300, delay: 500 + i * 400, fill: "backwards" });
    });
    scheibe.querySelector(".treffer").animate(
      [{ transform: "translate(420px, -420px)", opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: "none", opacity: 1 }],
      { duration: 300, delay: 2700, easing: "ease-in", fill: "backwards" });
    scheibe.querySelector(".scheibe").animate(
      [{ transform: "none" }, { transform: "scale(.95)" }, { transform: "none" }], { duration: 200, delay: 3000, easing: "ease-out" });
  }

  return { zeige: zeige, beimStartNoetig: beimStartNoetig };
})();
