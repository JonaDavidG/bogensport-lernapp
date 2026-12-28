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
    #lektion/<id>/<Abschnitt>  ansicht-lektion.js
    #lektion/<id>/fertig       ansicht-lektion.js (Abschluss mit Lob)
    #einstellungen             ansicht-einstellungen.js
    #installieren              ansicht-installieren.js (Anleitung: App auf das Handy holen)
    #onboarding/<Seite>        ansicht-onboarding.js (drei kurze Seiten beim ersten Öffnen)
*/

var App = {
  /* Elemente der Seite */
  rahmen: null, tabs: null,
  blatt: null, kopf: null, inhalt: null, fuss: null,   // das Blatt über den Tabs und seine drei Teile

  /* Zustand, der nur während der Sitzung gilt (nicht gespeichert) */
  auswahl: null,          // auf dem Lernpfad ausgewählte Lektion (id)
  letzterTab: "lernpfad", // wohin "Zurück" aus einer Lektion oder einem Tool führt
  offeneKlappen: {},      // aufgeklappte Bereiche im Tab Fortschritt / Einstellungen
  suchbegriff: "",
  aktuelleAnsicht: null,  // gerade gezeigte Ansicht (erster Teil der Adresse)
  adresse: "",            // gerade gezeigte Adresse, z. B. "#lektion/arten/2"
  schonGezeigt: null      // Adresse, die beim Wischen schon gezeichnet wurde (siehe js/wischen.js)
};

/* ---------- Blatt: Kopfzeile, Inhalt und Knopfleiste ---------- */

App.neuesBlatt = function () {
  var blatt = document.createElement("div");
  blatt.className = "blatt";
  blatt.innerHTML = '<header class="kopf"></header><main></main><div class="fuss" hidden></div>';
  return blatt;
};
/* Ab jetzt zeichnen alle Ansichten in dieses Blatt */
App.nimmBlatt = function (blatt) {
  App.blatt = blatt;
  App.kopf = blatt.querySelector(".kopf");
  App.inhalt = blatt.querySelector("main");
  App.fuss = blatt.querySelector(".fuss");
};

/* ---------- Hilfen zum Lernstand ---------- */

App.lektion = function (id) {
  return LEKTIONEN.find(function (l) { return l.id === id; });
};
App.nummer = function (lektion) { return LEKTIONEN.indexOf(lektion) + 1; };
App.bereichName = function (id) {
  return BEREICHE.find(function (b) { return b.id === id; }).name;
};
/* Fertig = alle Abschnitte erledigt */
App.istFertig = function (lektion) {
  return Speicher.erledigt(lektion.id) >= lektion.abschnitte.length;
};
/*
  Volle Ringe der Zielscheibe (0–5): Je 20 % der erledigten Abschnitte kommt ein Ring dazu (Wunsch J, 27.12.2026).
  Ausnahme: Hat eine Lektion das Feld "ringe", steht dort, nach welchem Abschnitt der jeweilige Ring voll ist.
*/
App.ringe = function (lektion) {
  var erledigt = Speicher.erledigt(lektion.id);
  if (lektion.ringe) return lektion.ringe.filter(function (abschnitt) { return erledigt >= abschnitt; }).length;
  return Math.min(5, Math.floor(erledigt * 5 / lektion.abschnitte.length));
};
/*
  Sperrseite (Wunsch J, 28.12.2026): Lektionen mit l.gesperrt sind noch nicht erstellt.
  Übersprungen = gesperrt, und danach ist schon eine Lektion angefangen.
  Ohne diese Regel würde "Weiterlernen" immer wieder auf dieselbe Sperrseite führen.
*/
App.uebersprungen = function (lektion) {
  return !!lektion.gesperrt && LEKTIONEN.slice(App.nummer(lektion)).some(function (l) { return !l.gesperrt && Speicher.erledigt(l.id) > 0; });
};
/* Empfohlene Lektion = erste Lektion im Lernweg, die noch nicht fertig und nicht übersprungen ist */
App.empfohlen = function () {
  return LEKTIONEN.find(function (l) { return !App.istFertig(l) && !App.uebersprungen(l); }) || null;
};
/* Nächste Lektion, die es schon gibt und die noch nicht fertig ist: erst dahinter suchen, dann von vorn */
App.naechsteVerfuegbare = function (lektion) {
  var n = App.nummer(lektion);
  return LEKTIONEN.slice(n).concat(LEKTIONEN.slice(0, n)).find(function (l) { return !l.gesperrt && !App.istFertig(l); }) || null;
};
App.anzahlFertig = function () {
  return LEKTIONEN.filter(App.istFertig).length;
};
App.irgendwasGelernt = function () {
  return LEKTIONEN.some(function (l) { return Speicher.erledigt(l.id) > 0; });
};
/* Prozent eines Wissensbereichs, jede Lektion zählt gleich viel */
App.bereichProzent = function (bereichId) {
  var lektionen = LEKTIONEN.filter(function (l) { return l.bereich === bereichId; });
  var summe = lektionen.reduce(function (s, l) { return s + Math.min(Speicher.erledigt(l.id) / l.abschnitte.length, 1); }, 0);
  return Math.round(summe / lektionen.length * 100);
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
  return '<span class="scheibe-mit-zahl">' + zielscheibe(App.ringe(lektion), groesse, n + " von " + lektion.abschnitte.length + " Abschnitten") +
    '<span class="zahl" aria-hidden="true">' + n + "/" + lektion.abschnitte.length + "</span></span>";
};

/* Kopfzeile: optional Zurück-Knopf, in der Mitte z. B. der Titel eines Tabs, rechts immer das Zahnrad (außer in den Einstellungen) */
App.setzeKopf = function (mitZurueck, mitte) {
  var ziel = App.zurueckZiel();
  App.kopf.className = "kopf";
  App.kopf.innerHTML =
    (mitZurueck ? '<a class="symbolknopf links" href="' + ziel + '" aria-label="Zurück">' + ICON.links + "</a>" : "") +
    (mitte || '<span class="platz"></span>') +
    (App.aktuelleAnsicht === "einstellungen" ? "" : '<a class="symbolknopf" href="#einstellungen" aria-label="Einstellungen">' + ICON.zahnrad + "</a>");
  if (mitZurueck) App.kopf.querySelector(".links").addEventListener("click", function (e) {
    e.preventDefault();
    App.zurueckZu(ziel);
  });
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
  // Leiste nur einmal aufbauen, danach nur den aktiven Tab umschalten (sonst gäbe es keinen Übergang)
  if (!App.tabs.children.length) {
    App.tabs.innerHTML = '<span class="pille" aria-hidden="true"></span>' + tabs.map(function (t) {
      return '<a href="#' + t[0] + '">' + t[1] + "<span>" + t[2] + "</span></a>";
    }).join("");
  }
  App.tabs.querySelectorAll("a").forEach(function (a) {
    if (a.getAttribute("href") === "#" + aktiv) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
};

/* Farbige Pille hinter den aktiven Tab schieben. sofort = ohne Bewegung (Start, Fenstergröße) */
App.schiebePille = function (sofort) {
  var pille = App.tabs.querySelector(".pille");
  var tab = App.tabs.querySelector("[aria-current]");
  if (App.tabs.hidden || !pille || !tab) return;
  pille.classList.toggle("sofort", sofort);
  pille.dataset.tab = tab.getAttribute("href").slice(1);
  pille.style.width = tab.offsetWidth + "px";
  pille.style.transform = "translateX(" + tab.offsetLeft + "px)";
};

/* Übergang beim Tab-Wechsel: Der neue Inhalt gleitet aus der Richtung des Tabs herein und blendet ein */
App.tabUebergang = function (von, zu) {
  var reihenfolge = ["lernpfad", "fortschritt", "tools"];
  var richtung = reihenfolge.indexOf(zu) > reihenfolge.indexOf(von) ? 1 : -1;
  if (!App.inhalt.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  [App.inhalt, App.fuss].forEach(function (el) {
    el.animate(
      [{ opacity: 0, transform: "translateX(" + richtung * 32 + "px)" }, { opacity: 1, transform: "none" }],
      { duration: 240, easing: "cubic-bezier(.2, .8, .2, 1)" }
    );
  });
};

/* ---------- Verlauf: einen Schritt zurück ---------- */

/* Jeder Eintrag im Browser-Verlauf merkt sich, welche Adresse davor kam */
App.merkeVorher = function () {
  if (!history.state) history.replaceState({ vorher: App.adresse }, "");
  App.adresse = location.hash || "#lernpfad";
};

/*
  Adresse wechseln ohne neuen Eintrag im Verlauf, z. B. von Abschnitt 2 zu 3.
  Eine Lektion zählt im Verlauf so immer nur als ein Schritt: Auch die Zurück-Taste des Handys
  führt aus jedem Abschnitt dorthin, wo man die Lektion geöffnet hat.
*/
App.ersetze = function (adresse) {
  history.replaceState(history.state, "", adresse);
  App.adresse = adresse;
  App.zeige();
};

/*
  Wohin führen Zurück-Pfeil und Zurückwischen?
  Einstellungen: dorthin, wo man das Zahnrad angetippt hat (auch mitten in eine Lektion oder ein Tool).
  Installationsanleitung und Onboarding: zu den Einstellungen, wenn man von dort kommt.
  Lektion und Tool: zum Tab, von dem aus man sie geöffnet hat.
*/
App.zurueckZiel = function () {
  var vorher = history.state && history.state.vorher;
  if (App.aktuelleAnsicht === "installieren" || App.aktuelleAnsicht === "onboarding") return vorher === "#einstellungen" ? vorher : "#lernpfad";
  return App.aktuelleAnsicht === "einstellungen" && vorher ? vorher : "#" + App.letzterTab;
};

/* Zurück zu einer Adresse. Liegt sie im Verlauf direkt davor, geht der Browser wirklich zurück. */
App.zurueckZu = function (ziel) {
  if (history.state && history.state.vorher === ziel) history.back();
  else App.ersetze(ziel);
};

/* ---------- Router: zeigt die Ansicht passend zur Adresse ---------- */

App.zeige = function () {
  var schonGezeigt = App.schonGezeigt === location.hash;
  App.schonGezeigt = null;
  if (schonGezeigt) return;           // nach dem Wischen steht die Ansicht schon da
  Wischen.abbrechen();

  var vorher = App.aktuelleAnsicht;   // für den Übergang beim Tab-Wechsel
  var tabsWarenWeg = App.tabs.hidden;
  App.zeichne(location.hash);
  App.zeigeAktivenTab(!vorher || tabsWarenWeg);

  var tabs = ["lernpfad", "fortschritt", "tools"], jetzt = App.aktuelleAnsicht;
  if (tabs.indexOf(vorher) >= 0 && tabs.indexOf(jetzt) >= 0 && vorher !== jetzt) App.tabUebergang(vorher, jetzt);
};

/* Zeichnet die Ansicht zu einer Adresse in das aktuelle Blatt */
App.zeichne = function (adresse) {
  var teile = (adresse.replace("#", "") || "lernpfad").split("/");
  var ziel = teile[0];
  var istTab = ["lernpfad", "fortschritt", "tools"].indexOf(ziel) >= 0;

  App.aktuelleAnsicht = ziel;
  if (istTab) App.letzterTab = ziel;
  if (ziel === "werkzeug") App.letzterTab = "tools";   // auch wenn die Seite dort neu geladen wird
  // Tab-Farbe: Unterseiten erben die Farbe ihres Tabs, Einstellungen bleiben neutral
  var ohneTabs = ["lektion", "installieren", "onboarding"].indexOf(ziel) >= 0;
  App.blatt.dataset.tab = ["einstellungen", "installieren", "onboarding"].indexOf(ziel) >= 0 ? "" : (ziel === "lektion" ? "lernpfad" : App.letzterTab);
  App.tabs.hidden = ohneTabs;
  App.blatt.classList.toggle("ohne-tabs", ohneTabs);
  var offenerDialog = App.rahmen.querySelector(".dialog");
  if (offenerDialog) offenerDialog.remove();
  App.inhalt.className = "";
  App.inhalt.scrollTop = 0;
  App.inhalt.onscroll = null;

  if (ziel === "lernpfad") AnsichtLernpfad.zeige();
  else if (ziel === "fortschritt") AnsichtFortschritt.zeige();
  else if (ziel === "tools") AnsichtTools.zeige();
  else if (ziel === "werkzeug") AnsichtTools.zeigeWerkzeug(teile[1]);
  else if (ziel === "einstellungen") AnsichtEinstellungen.zeige();
  else if (ziel === "installieren") AnsichtInstallieren.zeige();
  else if (ziel === "onboarding") AnsichtOnboarding.zeige(teile[1]);
  else if (ziel === "lektion" && App.lektion(teile[1])) AnsichtLektion.zeige(App.lektion(teile[1]), teile[2]);
  else location.replace("#lernpfad");
};

/* Aktiven Tab markieren und die Pille dorthin schieben (sofort = ohne Bewegung) */
App.zeigeAktivenTab = function (sofort) {
  App.zeichneTabs(App.letzterTab);
  App.schiebePille(sofort);
};

/*
  Wörter mit Bindestrich zusammenhalten (Wunsch J, 22.12.2026)
  Browser brechen nach einem Bindestrich um: "Spinewert-" / "Rechner".
  Hinter jeden Bindestrich im Wort kommt deshalb ein unsichtbares Zeichen (\u2060),
  das den Umbruch verhindert. Das ganze Wort rutscht dann in die nächste Zeile.
  Der Beobachter ruft die Funktion immer auf, wenn eine Ansicht neu gezeichnet wurde.
*/
App.haltWoerterZusammen = function () {
  var texte = document.createTreeWalker(App.rahmen, NodeFilter.SHOW_TEXT);
  while (texte.nextNode()) {
    if (texte.currentNode.parentNode.tagName === "OPTION") continue; // Auswahllisten brechen nicht um
    var alt = texte.currentNode.data;
    var neu = alt.replace(/([-–])(?=[^\s\u2060])/g, "$1\u2060")
      .replace(/(\d) (?=(m|cm|lbs|Zoll|Pfeile)\b)/g, "$1\u00A0"); // "70 m" bleibt zusammen (festes Leerzeichen)
    if (neu !== alt) texte.currentNode.data = neu;
  }
};

/* ---------- Start ---------- */

document.addEventListener("DOMContentLoaded", function () {
  App.rahmen = document.getElementById("app");
  App.tabs = document.getElementById("tabs");
  App.nimmBlatt(App.neuesBlatt());
  App.rahmen.insertBefore(App.blatt, App.tabs);

  document.documentElement.dataset.modus = Speicher.einstellung("modus");
  // Beim Öffnen steht die App auf der empfohlenen Lektion
  var start = App.empfohlen();
  App.auswahl = start ? start.id : LEKTIONEN[0].id;

  window.addEventListener("hashchange", function () { App.merkeVorher(); App.zeige(); });
  window.addEventListener("resize", function () { App.schiebePille(true); });
  document.addEventListener("touchstart", function () {}, { passive: true }); // sonst zeigt Safari auf dem iPhone keine Tipp-Rückmeldung (:active)
  new MutationObserver(App.haltWoerterZusammen).observe(App.rahmen, { childList: true, subtree: true });
  Wischen.starte();
  if (AnsichtInstallieren.beimStartNoetig()) history.replaceState(null, "", "#installieren");
  if (AnsichtOnboarding.beimStartNoetig()) history.replaceState(null, "", "#onboarding/1");
  App.merkeVorher();
  App.zeige();
});
