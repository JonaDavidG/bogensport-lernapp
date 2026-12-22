/*
  Ansicht: Tools (Tab 3)
  ----------------------
  Schnellsuche über Lektionen und Glossar, Liste der Werkzeuge, Glossar.
  Der Spinewert-Rechner liegt als eigene Seite im Ordner werkzeuge/,
  "Entfernungen und Auflagen" steht in js/ansicht-entfernungen.js.
*/
var AnsichtTools = (function () {

  var WERKZEUGE = [
    { id: "spinewert", name: "Spinewert-Rechner", unter: "Passende Pfeile für deinen Bogen finden", icon: ICON.pfeil,
      adresse: "werkzeuge/spinewert/index.html" },
    { id: "entfernungen", name: "Entfernungen und Auflagen", unter: "Was du in deiner Klasse und deinem Alter schießt", icon: ICON.lineal,
      zeige: function () { AnsichtEntfernungen.zeige(); } },
    { id: "checkliste", name: "Checkliste Bogenkauf", unter: "Worauf du beim Kauf achtest", icon: ICON.checkliste }
  ];

  function zeige() {
    App.setzeKopf(false);
    App.setzeFuss("");
    App.inhalt.innerHTML = App.titel("Tools") +
      '<label class="suche">' + ICON.lupe + '<input id="suche" type="search" placeholder="Schnellsuche" aria-label="Lektionen und Glossar durchsuchen" value="' +
        App.suchbegriff.replace(/"/g, "&quot;") + '"></label>' +
      '<div id="treffer">' + treffer() + "</div>";

    document.getElementById("suche").addEventListener("input", function (e) {
      App.suchbegriff = e.target.value;
      document.getElementById("treffer").innerHTML = treffer();
    });
  }

  /* Inhalt unter dem Suchfeld: ohne Suchbegriff Werkzeuge + ganzes Glossar, sonst Treffer */
  function treffer() {
    var q = App.suchbegriff.trim().toLowerCase();
    var passt = function (text) { return text.replace(/\u00AD/g, "").toLowerCase().indexOf(q) >= 0; };
    var html = "";

    if (q) {
      var lektionen = LEKTIONEN.filter(function (l) {
        return passt(l.titel + " " + l.untertitel + " " + JSON.stringify(l.abschnitte));
      });
      html += "<h2>Lektionen (" + lektionen.length + ")</h2>" + (lektionen.length
        ? lektionen.map(function (l) {
            return '<a class="zeile" href="#lektion/' + l.id + '/1">' + App.scheibeMitZahl(l, 44) +
              '<span class="txt"><span class="name">' + l.titel + '</span><br><span class="unter">' + l.untertitel + "</span></span></a>";
          }).join("")
        : '<p class="hinweis">Keine Lektion gefunden.</p>');
    } else {
      html += "<h2>Werkzeuge</h2>" + WERKZEUGE.map(werkzeugKarte).join("");
    }

    var glossar = GLOSSAR.filter(function (g) { return !q || passt(g.begriff + " " + g.erklaerung); });
    html += "<h2>Glossar</h2>" + (glossar.length
      ? '<dl class="glossar">' + glossar.map(function (g) { return "<div><dt>" + g.begriff + "</dt><dd>" + g.erklaerung + "</dd></div>"; }).join("") + "</dl>"
      : '<p class="hinweis">Kein Eintrag gefunden.</p>');
    return html;
  }

  function werkzeugKarte(w) {
    return '<a class="werkzeug" href="#werkzeug/' + w.id + '">' +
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
      App.inhalt.innerHTML = '<iframe src="' + w.adresse + "#in-app" + dunkel + '" title="' + w.name + '"></iframe>';
      return;
    }
    App.inhalt.innerHTML = App.titel(w.name) + '<div class="platzhalter">Werkzeug „' + w.name + "“<br>folgt</div>";
  }

  return { zeige: zeige, zeigeWerkzeug: zeigeWerkzeug };
})();
