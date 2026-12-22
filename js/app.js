/*
  App-Steuerung
  -------------
  Die App besteht aus einer einzigen HTML-Seite. Welche Ansicht gezeigt wird,
  steht in der Adresse hinter dem # (z. B. #lernpfad oder #lektion/arten/2).
  So funktioniert auch die Zurück-Taste des Handys, und die App läuft ohne Server,
  also auch direkt von der CD (Doppelklick auf index.html).

  Ansichten (je eine eigene Datei in js/):
    #lernpfad                  ansicht-lernpfad.js
    #fortschritt               ansicht-fortschritt.js
    #tools                     ansicht-tools.js
    #werkzeug/<name>           ansicht-tools.js
    #lektion/<id>/<1–5>        ansicht-lektion.js
    #einstellungen             ansicht-einstellungen.js
*/

var App = {
  /* Elemente der Seite */
  kopf: null, inhalt: null, fuss: null, tabs: null, rahmen: null,

  /* Zustand, der nur während der Sitzung gilt (nicht gespeichert) */
  auswahl: null,          // auf dem Lernpfad ausgewählte Lektion (id)
  letzterTab: "lernpfad", // wohin "Zurück" aus Lektion/Einstellungen führt
  offeneKlappen: {},      // aufgeklappte Bereiche im Tab Fortschritt / Einstellungen
  suchbegriff: ""
};

/* ---------- Hilfen zum Lernstand ---------- */

App.lektion = function (id) {
  return LEKTIONEN.find(function (l) { return l.id === id; });
};
App.nummer = function (lektion) { return LEKTIONEN.indexOf(lektion) + 1; };
App.bereichName = function (id) {
  return BEREICHE.find(function (b) { return b.id === id; }).name;
};
/* Empfohlene Lektion = erste Lektion im Lernweg, die noch nicht fertig ist */
App.empfohlen = function () {
  return LEKTIONEN.find(function (l) { return Speicher.erledigt(l.id) < 5; }) || null;
};
App.anzahlFertig = function () {
  return LEKTIONEN.filter(function (l) { return Speicher.erledigt(l.id) >= 5; }).length;
};
App.irgendwasGelernt = function () {
  return LEKTIONEN.some(function (l) { return Speicher.erledigt(l.id) > 0; });
};
/* Prozent eines Wissensbereichs (alle Abschnitte zusammen) */
App.bereichProzent = function (bereichId) {
  var lektionen = LEKTIONEN.filter(function (l) { return l.bereich === bereichId; });
  var summe = lektionen.reduce(function (s, l) { return s + Speicher.erledigt(l.id); }, 0);
  return Math.round(summe / (lektionen.length * 5) * 100);
};

/* ---------- Bausteine, die mehrere Ansichten nutzen ---------- */

App.titel = function (text) { return '<h1 class="titel">' + text + "</h1>"; };

App.gesamtfortschritt = function () {
  var fertig = App.anzahlFertig();
  var prozent = Math.round(fertig / LEKTIONEN.length * 100);
  return '<div class="gesamt">' +
    '<div class="leiste" aria-hidden="true"><span style="width:' + prozent + '%"></span></div>' +
    '<div class="text">' + fertig + " von " + LEKTIONEN.length + " Lektionen geschafft</div></div>";
};

App.scheibeMitZahl = function (lektion, groesse) {
  var n = Speicher.erledigt(lektion.id);
  return '<span class="scheibe-mit-zahl">' + zielscheibe(n, groesse, n + " von 5 Abschnitten") +
    '<span class="zahl" aria-hidden="true">' + n + "/5</span></span>";
};

/* Kopfzeile: optional Zurück-Knopf, rechts immer das Zahnrad (außer in den Einstellungen) */
App.setzeKopf = function (mitZurueck, mitte) {
  App.kopf.className = "kopf";
  App.kopf.innerHTML =
    (mitZurueck ? '<a class="symbolknopf links" href="#' + App.letzterTab + '" aria-label="Zurück">' + ICON.links + "</a>" : "") +
    (mitte || '<span class="platz"></span>') +
    (location.hash === "#einstellungen" ? "" : '<a class="symbolknopf" href="#einstellungen" aria-label="Einstellungen">' + ICON.zahnrad + "</a>");
};

App.setzeFuss = function (html) {
  App.fuss.hidden = !html;
  App.fuss.innerHTML = html || "";
};

App.zeichneTabs = function (aktiv) {
  var tabs = [
    ["lernpfad", ICON.zielscheibe, "Lernpfad"],
    ["fortschritt", ICON.balken, "Fortschritt"],
    ["tools", ICON.werkzeugkiste, "Tools"]
  ];
  App.tabs.innerHTML = tabs.map(function (t) {
    return '<a href="#' + t[0] + '"' + (t[0] === aktiv ? ' aria-current="page"' : "") + ">" + t[1] + "<span>" + t[2] + "</span></a>";
  }).join("");
};

/* ---------- Router: zeigt die Ansicht passend zur Adresse ---------- */

App.zeige = function () {
  var teile = (location.hash.replace("#", "") || "lernpfad").split("/");
  var ziel = teile[0];
  var istTab = ["lernpfad", "fortschritt", "tools"].indexOf(ziel) >= 0;

  if (istTab) App.letzterTab = ziel;
  // Tab-Farbe: Unterseiten erben die Farbe ihres Tabs, Einstellungen bleiben neutral
  App.rahmen.dataset.tab = ziel === "einstellungen" ? "" : (ziel === "lektion" ? "lernpfad" : (istTab ? ziel : App.letzterTab));
  App.tabs.hidden = ziel === "lektion";
  App.rahmen.classList.toggle("ohne-tabs", ziel === "lektion");
  App.zeichneTabs(istTab ? ziel : App.letzterTab);
  var offenerDialog = App.rahmen.querySelector(".dialog");
  if (offenerDialog) offenerDialog.remove();
  App.inhalt.scrollTop = 0;
  App.inhalt.onscroll = null;

  if (ziel === "lernpfad") AnsichtLernpfad.zeige();
  else if (ziel === "fortschritt") AnsichtFortschritt.zeige();
  else if (ziel === "tools") AnsichtTools.zeige();
  else if (ziel === "werkzeug") AnsichtTools.zeigeWerkzeug(teile[1]);
  else if (ziel === "einstellungen") AnsichtEinstellungen.zeige();
  else if (ziel === "lektion" && App.lektion(teile[1])) AnsichtLektion.zeige(App.lektion(teile[1]), parseInt(teile[2], 10) || 1);
  else location.replace("#lernpfad");
};

/* ---------- Start ---------- */

document.addEventListener("DOMContentLoaded", function () {
  App.rahmen = document.getElementById("app");
  App.kopf = document.getElementById("kopf");
  App.inhalt = document.getElementById("inhalt");
  App.fuss = document.getElementById("fuss");
  App.tabs = document.getElementById("tabs");

  document.documentElement.dataset.modus = Speicher.einstellung("modus");
  // Beim Öffnen steht die App auf der empfohlenen Lektion
  var start = App.empfohlen();
  App.auswahl = start ? start.id : LEKTIONEN[0].id;

  window.addEventListener("hashchange", App.zeige);
  App.zeige();
});
