/*
  Ansicht: Lektion
  ----------------
  Jede Lektion hat genau 5 Abschnitte. Oben zeigt die Zielscheibe, wie viele erledigt sind.
  "Weiter" markiert den aktuellen Abschnitt als erledigt. Nach Abschnitt 5 ist die Lektion fertig
  (Pfeil in der Mitte der Scheibe) und es geht zurück zum Lernpfad.
*/
var AnsichtLektion = (function () {

  function zeige(l, nr) {
    nr = Math.min(Math.max(nr, 1), 5);
    var abschnitt = l.abschnitte[nr - 1];
    var erledigt = Speicher.erledigt(l.id);

    App.setzeKopf(true,
      '<div class="lektion-status">' + zielscheibe(erledigt, 48, erledigt + " von 5 Abschnitten erledigt") +
      "<span>Abschnitt " + nr + " von 5</span></div>");
    App.kopf.classList.add("lektion");

    App.inhalt.innerHTML =
      '<p class="kicker">' + App.bereichName(l.bereich) + "</p>" +
      App.titel(l.titel) +
      "<h2>" + abschnitt.titel + "</h2>" +
      abschnitt.text.map(absatz).join("") +
      (abschnitt.bild ? '<div class="platzhalter">Bild: ' + abschnitt.bild + "</div>" : "") +
      (abschnitt.uebung ? uebung(abschnitt.uebung) : "");

    App.setzeFuss('<div class="lektion-nav">' +
      (nr > 1
        ? '<a class="knopf sekundaer" href="#lektion/' + l.id + "/" + (nr - 1) + '">' + ICON.links + "Zurück</a>"
        : '<button class="knopf sekundaer" disabled>' + ICON.links + "Zurück</button>") +
      '<button class="knopf primaer" id="weiter">' + (nr === 5 ? "Abschließen" : "Weiter" + ICON.rechts) + "</button></div>");

    document.getElementById("weiter").addEventListener("click", function () {
      Speicher.abschnittErledigt(l.id, nr);
      if (nr < 5) {
        location.replace("#lektion/" + l.id + "/" + (nr + 1)); // ersetzt, damit "Zurück" direkt zum Lernpfad führt
      } else {
        var naechste = App.empfohlen();
        App.auswahl = naechste ? naechste.id : l.id; // Lernpfad zeigt danach die nächste empfohlene Lektion
        location.hash = "#lernpfad";
      }
    });
  }

  /* Ein Absatz: Text oder Aufzählung */
  function absatz(a) {
    if (a.liste) return '<ul class="aufzaehlung">' + a.liste.map(function (p) { return "<li>" + p + "</li>"; }).join("") + "</ul>";
    return "<p>" + a + "</p>";
  }

  /* Übung: noch Platzhalter, wird je Format als echte Übung gebaut */
  function uebung(u) {
    return '<div class="uebung-kasten"><p class="art">Übung: ' + u.art + "</p><p>" + u.aufgabe + "</p>" +
      '<div class="platzhalter" style="margin:0">Übung folgt</div></div>';
  }

  return { zeige: zeige };
})();
