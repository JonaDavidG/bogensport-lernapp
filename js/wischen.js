/*
  Wischen vom Bildschirmrand (Wunsch J, 25.12.2026, Vorbild: Google Chrome auf dem iPhone)
  ---------------------------------------------------------------------------------------
  Die Geste beginnt immer ganz außen am Rand, die Seiten folgen dem Finger:
  - vom rechten Rand zur Mitte: Der nächste Tab legt sich über den aktuellen.
  - vom linken Rand zur Mitte:  Die aktuelle Seite gleitet nach rechts weg, darunter liegt die vorherige
    (Tabs: der Tab links daneben, Lektion, Tool und Einstellungen: dasselbe Ziel wie der Zurück-Pfeil oben links).
  Lässt man zu früh los, gleitet alles zurück und nichts ändert sich.
  Alles geht weiterhin auch mit den Knöpfen.

  So funktioniert es: Eine Seite ist ein "Blatt" (Kopfzeile, Inhalt, Knopfleiste). Beim Wischen gibt es kurz zwei:
  das alte Blatt bleibt unverändert liegen, die neue Ansicht wird in ein zweites Blatt gezeichnet.
  Am Ende wird eines der beiden entfernt.
*/
var Wischen = (function () {

  var RAND = 24;        // so nah am Rand (in Pixeln) muss der Finger aufsetzen
  var DAUER = 250;      // Millisekunden, bis die Seite nach dem Loslassen an ihrem Platz ist
  var TABS = ["lernpfad", "fortschritt", "tools"];

  var finger = null;    // Finger, der am Rand aufgesetzt hat: Startpunkt, Seite und Art der Bewegung
  var geste = null;     // laufendes Wischen mit den zwei Blättern

  /* Wohin führt das Wischen? richtung 1 = weiter (rechter Rand), -1 = zurück (linker Rand). "" = nirgendwohin */
  function zielAdresse(richtung) {
    var tab = TABS.indexOf(App.aktuelleAnsicht);
    if (tab >= 0) return TABS[tab + richtung] ? "#" + TABS[tab + richtung] : "";
    return richtung === -1 ? App.zurueckZiel() : "";   // aus Lektion, Tool oder Einstellungen hinaus
  }

  /* ---------- Finger ---------- */

  /* Lage des Fingers im Inhalt (hält man das Handy quer, ist der Inhalt zurückgedreht, siehe js/hochformat.js) */
  function lage(t) { return Hochformat.punkt(t.clientX, t.clientY); }

  function beginn(e) {
    if (geste && geste.rolltAus) { e.preventDefault(); return; }
    if (e.touches.length > 1) { abbrechen(); finger = null; return; }   // zwei Finger = vergrößern
    var t = lage(e.touches[0]), app = Hochformat.rechteck(App.rahmen);
    var istTab = TABS.indexOf(App.aktuelleAnsicht) >= 0;
    var links = t.x - app.left < RAND, rechts = app.right - t.x < RAND;
    finger = null;
    if (e.target.closest(".dialog, input")) return;
    if (!links && !(rechts && istTab)) return;

    // Am Rand hat der iPhone-Browser eine eigene Zurück-Geste. preventDefault schaltet sie für diese Berührung ab,
    // leider auch das Antippen und Scrollen. Beides machen wir deshalb unten selbst.
    e.preventDefault();
    finger = { x: t.x, y: t.y, letztesX: t.x, letztesY: t.y, zeit: e.timeStamp, tempo: 0,
      richtung: links ? -1 : 1, art: "", element: e.target };
  }

  function bewegung(e) {
    if (!finger) return;
    var t = lage(e.touches[0]);
    var x = (t.x - finger.x) * -finger.richtung;   // Weg vom Rand zur Mitte, immer positiv
    if (!finger.art) {
      if (Math.hypot(t.x - finger.x, t.y - finger.y) < 8) return;
      finger.art = Math.abs(t.y - finger.y) > Math.abs(x) ? "scrollen" : "wischen";
      if (finger.art === "wischen") starteGeste(finger.richtung);
    }
    if (finger.art === "scrollen") scrolle(finger.letztesY - t.y);
    if (finger.art === "wischen" && geste) schiebe(x / geste.breite);
    // Tempo in Pixeln je Millisekunde, positiv = zur Mitte
    if (e.timeStamp > finger.zeit) finger.tempo = (t.x - finger.letztesX) * -finger.richtung / (e.timeStamp - finger.zeit);
    finger.letztesX = t.x; finger.letztesY = t.y; finger.zeit = e.timeStamp;
  }

  function scrolle(weg) {
    App.inhalt.scrollTop += weg;
    var seite = App.inhalt.querySelector("iframe");   // eingebettetes Tool: Es scrollt selbst, wir sagen ihm nur, wie weit
    if (seite) seite.contentWindow.postMessage({ scrolle: weg }, "*");
  }

  function ende(e) {
    if (!finger) return;
    var f = finger;
    finger = null;
    if (!f.art) f.element.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1 })); // nur angetippt
    if (!geste) return;
    var schnell = e.timeStamp - f.zeit < 100 && Math.abs(f.tempo) > 0.2;
    rolleAus(schnell ? f.tempo > 0 : geste.anteil > 0.4);  // kurzer Schwung oder fast bis zur Mitte
  }

  /* ---------- Die zwei Blätter ---------- */

  function starteGeste(richtung) {
    var ziel = zielAdresse(richtung);
    if (!ziel) return;
    var alt = App.blatt;
    geste = { ziel: ziel, richtung: richtung, alt: alt, breite: alt.offsetWidth, anteil: 0, rolltAus: false,
      vorher: { ansicht: App.aktuelleAnsicht, letzterTab: App.letzterTab, auswahl: App.auswahl, tabsWeg: App.tabs.hidden } };

    // Altes Blatt in seiner Größe festhalten, das neue nimmt seinen Platz ein
    alt.style.width = alt.offsetWidth + "px";
    alt.style.height = alt.offsetHeight + "px";
    alt.classList.add("alt");
    var neu = geste.neu = App.neuesBlatt();
    App.rahmen.insertBefore(neu, alt);   // vor dem alten, damit getElementById die neuen Knöpfe findet
    App.nimmBlatt(neu);
    App.zeichne(ziel);
    if (geste.vorher.tabsWeg) App.zeigeAktivenTab(true);

    geste.oben = richtung === 1 ? neu : alt;
    geste.unten = richtung === 1 ? alt : neu;
    geste.oben.classList.add("oben");
    geste.unten.classList.add("unten");
    schiebe(0);
  }

  /* anteil: 0 = Geste beginnt, 1 = neue Seite ist ganz da */
  function schiebe(anteil) {
    geste.anteil = Math.min(1, Math.max(0, anteil));
    var weg = geste.richtung === 1 ? 1 - geste.anteil : geste.anteil;   // so weit ist das obere Blatt nach rechts gerückt
    geste.oben.style.transform = "translateX(" + weg * 100 + "%)";
    geste.unten.style.transform = "translateX(" + (weg - 1) * 25 + "%)"; // das untere rückt nur ein Stück mit
    geste.unten.style.setProperty("--dunkel", (1 - weg) * 0.15);
  }

  /* Nach dem Loslassen: fertig = zur neuen Seite, sonst zurück zur alten */
  function rolleAus(fertig) {
    var ruhig = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    geste.rolltAus = true;
    geste.oben.classList.add("ausrollen");
    geste.unten.classList.add("ausrollen");
    schiebe(fertig ? 1 : 0);
    if (fertig) App.zeigeAktivenTab(geste.vorher.tabsWeg);
    geste.uhr = setTimeout(fertig ? uebernehmen : abbrechen, ruhig ? 0 : DAUER);
  }

  function uebernehmen() {
    var g = geste;
    geste = null;
    g.alt.remove();
    raeumeAuf(g.neu);
    App.schonGezeigt = g.ziel;            // die Ansicht steht schon, der Router soll sie nicht noch einmal zeichnen
    if (TABS.indexOf(g.vorher.ansicht) < 0) App.zurueckZu(g.ziel);
    else location.hash = g.ziel;
  }

  /* Altes Blatt wieder einsetzen, so wie es war (auch mit angefangener Übung) */
  function abbrechen() {
    if (!geste) return;
    var g = geste;
    geste = null;
    clearTimeout(g.uhr);
    g.neu.remove();
    raeumeAuf(g.alt);
    App.nimmBlatt(g.alt);
    App.aktuelleAnsicht = g.vorher.ansicht;
    App.letzterTab = g.vorher.letzterTab;
    App.auswahl = g.vorher.auswahl;
    App.tabs.hidden = g.vorher.tabsWeg;
    App.zeigeAktivenTab(true);
  }

  function raeumeAuf(blatt) {
    blatt.classList.remove("alt", "oben", "unten", "ausrollen");
    blatt.removeAttribute("style");
  }

  function starte() {
    // passive: false, sonst ignoriert der Browser preventDefault
    App.rahmen.addEventListener("touchstart", beginn, { passive: false });
    App.rahmen.addEventListener("touchmove", bewegung, { passive: true });
    App.rahmen.addEventListener("touchend", ende);
    App.rahmen.addEventListener("touchcancel", function () { finger = null; abbrechen(); }); // das Handy hat die Geste übernommen
  }

  return { starte: starte, abbrechen: abbrechen };
})();
