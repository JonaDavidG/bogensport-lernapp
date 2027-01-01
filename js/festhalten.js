/*
  Festhalten (Wunsch J, 28.12.2026)
  ---------------------------------
  Auf dem iPhone kann man eine Seite über ihr Ende hinaus ziehen, danach federt sie zurück.
  In der App soll das nicht gehen: Sie bewegt sich nur, wenn es wirklich etwas zu scrollen gibt.
  Den ersten Teil erledigt "overscroll-behavior: none" in css/app.css. Das iPhone beachtet es aber nur
  bei Bereichen, die scrollen können. Kopfzeile, Tabs und kurze Seiten hält deshalb dieses Skript fest.
  Der Spinewert-Rechner nutzt dieselbe Datei.
*/
(function () {
  var start = null;   // hier hat der Finger aufgesetzt

  /* Lage des Fingers im Inhalt. Hält man das Handy quer, ist der Inhalt zurückgedreht (js/hochformat.js).
     Im Spinewert-Rechner gibt es Hochformat nicht: Dort dreht sich die Seite mit, in der er steckt. */
  function lage(t) { return window.Hochformat ? Hochformat.punkt(t.clientX, t.clientY) : { x: t.clientX, y: t.clientY }; }

  /* Kann der Bereich unter dem Finger noch in diese Richtung scrollen? weg > 0 = Finger zieht nach unten */
  function kannScrollen(element, weg) {
    for (var el = element; el && el !== document.documentElement; el = el.parentElement) {
      if (!/auto|scroll/.test(getComputedStyle(el).overflowY)) continue;
      if (weg > 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1) return true;
    }
    return false;
  }

  document.addEventListener("touchstart", function (e) {
    start = e.touches.length === 1 ? lage(e.touches[0]) : null;
  }, { passive: true });

  document.addEventListener("touchmove", function (e) {
    if (!start || e.touches.length > 1 || !e.cancelable) return;                    // zwei Finger = vergrößern
    if (window.visualViewport && window.visualViewport.scale > 1.01) return;        // vergrößerte Seite darf man verschieben
    if (e.target.type === "range") return;                                          // Regler bewegen sich selbst
    var jetzt = lage(e.touches[0]), x = jetzt.x - start.x, y = jetzt.y - start.y;
    if (Math.abs(y) > Math.abs(x) && !kannScrollen(e.target, y)) e.preventDefault();
  }, { passive: false });                                                           // sonst ignoriert der Browser preventDefault

  /* Gedrückt halten auf Android: kein Menü mit "Link kopieren" (iPhone: siehe css/app.css). Links ins Internet behalten es. */
  document.addEventListener("contextmenu", function (e) {
    if (e.target.closest("a, button, img") && !e.target.closest('a[href^="http"]')) e.preventDefault();
  });
})();
