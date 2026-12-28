/*
  Ansicht: Tools (Tab 3)
  ----------------------
  Liste der Werkzeuge: Rechner, Entfernungen, Checkliste und Glossar.
  Der Spinewert-Rechner liegt als eigene Seite im Ordner werkzeuge/,
  "Distanz und Scheibe" steht in js/ansicht-entfernungen.js, das Glossar in js/ansicht-glossar.js.
*/
var AnsichtTools = (function () {

  var WERKZEUGE = [
    { id: "spinewert", name: "Spinewert-Rechner", unter: "Berechne, welche\u00A0Pfeile zu dir passen", icon: ICON.pfeil, // \u00A0 = festes Leerzeichen, Umbruch erst nach "Pfeile"
      adresse: "werkzeuge/spinewert/index.html" },
    { id: "entfernungen", name: "Distanz und Scheibe", unter: "Finde die richtige Entfernung und Scheibengröße für dich", icon: ICON.auflage,
      zeige: function () { AnsichtEntfernungen.zeige(); } },
    { id: "checkliste", name: "Checkliste Bogenkauf", unter: "Worauf du beim Kauf achtest", icon: ICON.checkliste,
      zeige: function () {
        App.inhalt.innerHTML = App.titel("Checkliste Bogenkauf") + '<div class="uebung-kasten"><div class="uebung-feld"></div></div>';
        Uebungen.starte(App.inhalt.querySelector(".uebung-feld"), { art: "Checkliste" }); // dieselbe wie in der Lektion "Den Bogen auswählen"
      } },
    { id: "glossar", name: "Glossar", unter: "Fachbegriffe suchen und nachlesen", icon: ICON.buch,
      zeige: function () { AnsichtGlossar.zeige(); } }
  ];

  function zeige() {
    App.setzeKopf(false, App.titel("Tools"));
    App.setzeFuss("");
    App.inhalt.innerHTML = WERKZEUGE.map(werkzeugKarte).join("");
  }

  function werkzeugKarte(w) {
    // Das Icon steht zweimal da: klein vor dem Text und sehr groß, blass und angeschnitten im Hintergrund
    return '<a class="werkzeug" href="#werkzeug/' + w.id + '">' +
      '<span class="hintergrund ' + w.id + '">' + w.icon + "</span>" +
      '<span class="symbol">' + w.icon + "</span>" +
      '<span class="txt"><span class="name">' + w.name + '</span><span class="unter">' + w.unter + "</span></span>" +
      ICON.rechts + "</a>";
  }

  /*
    Ein Werkzeug öffnen:
    - mit zeige: eigene Ansicht in der App
    - mit adresse: eigene Seite, wird eingebettet, damit Kopfzeile und Tabs stehen bleiben.
      "#in-app" sagt der Seite, dass sie in der App läuft.
    - sonst: Platzhalter, wird noch gebaut
  */
  function zeigeWerkzeug(id) {
    var w = WERKZEUGE.find(function (x) { return x.id === id; });
    if (!w) { location.replace("#tools"); return; }
    App.setzeKopf(true);
    App.setzeFuss("");
    if (w.zeige) { w.zeige(); return; }
    if (w.adresse) {
      var dunkel = Speicher.einstellung("modus") === "dunkel" ? "-dunkel" : "";
      App.inhalt.className = "eingebettet";
      App.inhalt.innerHTML = '<iframe src="' + w.adresse + "#in-app" + dunkel + '" title="' + w.name + '"></iframe>' +
        '<div class="wischrand"></div>'; // Berührungen im iframe bemerkt die App nicht, deshalb liegt am linken Rand ein Streifen darüber (js/wischen.js)
      return;
    }
    App.inhalt.innerHTML = App.titel(w.name) + '<div class="platzhalter">Werkzeug „' + w.name + "“<br>folgt</div>";
  }

  return { zeige: zeige, zeigeWerkzeug: zeigeWerkzeug };
})();
