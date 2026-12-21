/*
  Ansicht: Fortschritt (Tab 2)
  ----------------------------
  Gesamtfortschritt oben, darunter je Wissensbereich eine Zielscheibe mit Prozent.
  Aufklappen zeigt die Lektionen des Bereichs; Antippen öffnet die Lektion.
*/
var AnsichtFortschritt = (function () {

  function zeige() {
    App.setzeKopf(false);
    App.setzeFuss("");
    App.inhalt.innerHTML = App.titel("Fortschritt") + App.gesamtfortschritt() + '<div style="height:1rem"></div>' +
      BEREICHE.map(bereich).join("");

    App.inhalt.querySelectorAll("[data-klappe]").forEach(function (knopf) {
      knopf.addEventListener("click", function () {
        var id = knopf.dataset.klappe;
        App.offeneKlappen[id] = !App.offeneKlappen[id];
        var scroll = App.inhalt.scrollTop;
        zeige();
        App.inhalt.scrollTop = scroll;
      });
    });
  }

  function bereich(b) {
    var prozent = App.bereichProzent(b.id);
    var offen = !!App.offeneKlappen[b.id];
    var lektionen = LEKTIONEN.filter(function (l) { return l.bereich === b.id; });
    var fertig = lektionen.filter(function (l) { return Speicher.erledigt(l.id) >= 5; }).length;
    return '<div class="klappe' + (offen ? " offen" : "") + '">' +
      '<button data-klappe="' + b.id + '" aria-expanded="' + offen + '">' +
        '<span class="scheibe-mit-zahl">' + zielscheibe(Math.floor(prozent / 20), 52, prozent + " Prozent bearbeitet") +
        '<span class="zahl" aria-hidden="true">' + prozent + " %</span></span>" +
        '<span class="txt"><span class="name">' + b.name + '</span><br><span class="unter">' + fertig + " von " + lektionen.length + " Lektionen fertig</span></span>" +
        '<span class="pfeil-runter">' + ICON.runter + "</span>" +
      "</button>" +
      (offen ? '<div class="inhalt">' + lektionen.map(zeile).join("") + "</div>" : "") +
      "</div>";
  }

  function zeile(l) {
    var erledigt = Speicher.erledigt(l.id);
    return '<a class="zeile" href="#lektion/' + l.id + "/" + (erledigt >= 5 ? 1 : erledigt + 1) + '">' +
      App.scheibeMitZahl(l, 44) +
      '<span class="txt"><span class="name">' + l.titel + '</span><br><span class="unter">' + l.untertitel + "</span></span>" +
      ICON.rechts + "</a>";
  }

  return { zeige: zeige };
})();
