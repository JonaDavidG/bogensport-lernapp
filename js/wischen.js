/*
  Wischen (Wunsch J, 25.12.2026)
  ------------------------------
  - Lernpfad, Fortschritt, Tools: nach links oder rechts wischen wechselt den Tab.
  - Lektion: von links nach rechts wischen führt einen Schritt zurück,
    bei Abschnitt 1 aus der Lektion hinaus.
  Alles geht weiterhin auch mit den Knöpfen. Mit der Maus passiert nichts.
*/
var Wischen = (function () {

  var MINDESTWEG = 60;  // so viele Pixel muss der Finger waagerecht zurücklegen
  var RAND = 24;        // am linken Rand hat das iPhone eine eigene Zurück-Geste
  var TABS = ["lernpfad", "fortschritt", "tools"];

  // Hier zieht oder schiebt man selbst etwas, deshalb zählt die Bewegung nicht als Wischen
  var AUSNAHMEN = "input, select, .griff-ziehen, .begriff, .wort, .dialog";

  var istIPhone = /iPhone|iPod/.test(navigator.userAgent);
  var start = null;     // Startpunkt des Fingers, null = es wird nicht gewischt

  function beginn(e) {
    var finger = e.touches[0];
    start = null;
    if (e.touches.length > 1) return;                      // zwei Finger = vergrößern
    if (e.target.closest(AUSNAHMEN)) return;
    if (istIPhone && finger.clientX < RAND) return;        // sonst ginge es zwei Schritte zurück
    start = { x: finger.clientX, y: finger.clientY, adresse: location.hash };
  }

  function ende(e) {
    if (!start) return;
    var x = e.changedTouches[0].clientX - start.x;         // größer als 0 = nach rechts gewischt
    var y = e.changedTouches[0].clientY - start.y;
    var adresse = start.adresse;
    start = null;
    if (adresse !== location.hash) return;                 // das Handy ist schon selbst zurückgegangen
    if (Math.abs(x) < MINDESTWEG || Math.abs(x) < 2 * Math.abs(y)) return; // zu kurz oder eher gescrollt

    var tab = TABS.indexOf(App.aktuelleAnsicht);
    if (tab >= 0) {
      var naechster = TABS[tab + (x < 0 ? 1 : -1)];        // am ersten und letzten Tab: undefined
      if (naechster) location.hash = naechster;
    } else if (App.aktuelleAnsicht === "lektion" && x > 0) {
      App.gleitetZurueck = true;
      AnsichtLektion.zurueck();
    }
  }

  function starte() {
    App.rahmen.addEventListener("touchstart", beginn, { passive: true });
    App.rahmen.addEventListener("touchend", ende);
    App.rahmen.addEventListener("touchcancel", function () { start = null; }); // das Handy hat die Geste übernommen
  }

  return { starte: starte };
})();
