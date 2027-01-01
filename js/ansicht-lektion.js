/*
  Ansicht: Lektion
  ----------------
  Eine Lektion hat meist 5 Abschnitte. Oben zeigt die Zielscheibe, wie weit man ist (App.ringe in js/app.js).
  "Weiter" markiert den aktuellen Abschnitt als erledigt.
  Nach dem letzten Abschnitt folgt der Abschluss (Wunsch J, 22.12.2026): Die Scheibe wandert von oben in die Mitte
  und wird größer, dann trifft der Pfeil. Darunter stehen das Lob und zwei Knöpfe.
*/
var AnsichtLektion = (function () {

  var startplatz = null; // Position der kleinen Scheibe oben, von dort startet die Animation im Abschluss

  /* schritt: Nummer des Abschnitts oder "fertig" (aus der Adresse) */
  function zeige(l, schritt) {
    if (l.gesperrt) { zeigeSperrseite(l); return; }
    var anzahl = l.abschnitte.length;
    if (schritt === "fertig" && App.istFertig(l)) { zeigeAbschluss(l); return; }
    var nr = Math.min(Math.max(parseInt(schritt, 10) || 1, 1), anzahl);
    var abschnitt = l.abschnitte[nr - 1];
    var erledigt = Speicher.erledigt(l.id);

    App.setzeKopf(true,
      '<div class="lektion-status">' + zielscheibe(App.ringe(l), 48, erledigt + " von " + anzahl + " Abschnitten erledigt") +
      "<span>Abschnitt " + nr + " von " + anzahl + "</span></div>");
    App.kopf.classList.add("lektion");

    App.inhalt.classList.add("grosser-text");
    App.inhalt.innerHTML =
      '<p class="kicker">' + App.bereichName(l.bereich) + "</p>" +
      App.titel(l.titel) +
      (abschnitt.nummer
        ? '<h2 class="mit-nummer"><span class="nummer">' + abschnitt.nummer + "</span> " + abschnitt.titel + "</h2>"
        : "<h2>" + abschnitt.titel + "</h2>") +
      (abschnitt.interaktion ? '<div class="uebung-feld interaktion"></div>' : "") +
      abschnitt.text.map(absatz).join("") +
      (abschnitt.bild ? '<div class="platzhalter">Bild: ' + abschnitt.bild + "</div>" : "") +
      (abschnitt.karte ? lernkarte(abschnitt.karte) : "") +
      (abschnitt.uebung ? uebung(abschnitt.uebung) : "");

    /* Der Hauptknopf ist erst blau, wenn die Übung gelöst oder die Lernkarte umgedreht ist. Antippen geht immer. */
    var nochOffen = (nr === anzahl && abschnitt.uebung) || (abschnitt.karte && erledigt < nr);

    App.setzeFuss('<div class="lektion-nav">' +
      (nr > 1
        ? '<button class="knopf sekundaer" id="zurueck">' + ICON.links + "Zurück</button>"
        : '<button class="knopf sekundaer" disabled>' + ICON.links + "Zurück</button>") +
      '<button class="knopf ' + (nochOffen ? "sekundaer" : "primaer") + '" id="weiter">' + (nr === anzahl ? "Abschließen" : "Weiter" + ICON.rechts) + "</button></div>");

    /* "Abschließen" geht immer, sieht aber erst nach der gelösten Übung wie der Hauptknopf aus (Wunsch J, 26.12.2026) */
    if (abschnitt.uebung) {
      var feld = App.inhalt.querySelector(".uebung-feld");
      feld.addEventListener("geschafft", function () { document.getElementById("weiter").className = "knopf primaer"; });
      Uebungen.starte(feld, abschnitt.uebung);
    }

    /* Interaktion ohne Übung (Video steuern): steht ohne Kasten direkt unter der Überschrift (Wunsch J, 27.12.2026) */
    if (abschnitt.interaktion) Uebungen.starte(App.inhalt.querySelector(".interaktion"), abschnitt.interaktion);

    /* Kleine Werkzeuge mitten im Text (Wunsch J, 27.12.2026) */
    App.inhalt.querySelectorAll("[data-minitool]").forEach(function (platz) { Uebungen.starte(platz, { art: platz.dataset.minitool }); });

    if (abschnitt.karte) {
      var karte = App.inhalt.querySelector(".lernkarte");
      karte.addEventListener("click", function () {
        var offen = karte.classList.toggle("umgedreht");
        karte.querySelector(".vorn").setAttribute("aria-hidden", offen);
        karte.querySelector(".hinten").setAttribute("aria-hidden", !offen);
        document.getElementById("weiter").className = "knopf primaer";
      });
    }

    if (nr > 1) document.getElementById("zurueck").addEventListener("click", function () { App.ersetze("#lektion/" + l.id + "/" + (nr - 1)); });
    document.getElementById("weiter").addEventListener("click", function () {
      Speicher.abschnittErledigt(l.id, nr);
      if (nr === anzahl) startplatz = Hochformat.rechteck(App.kopf.querySelector(".scheibe"));
      App.ersetze("#lektion/" + l.id + "/" + (nr < anzahl ? nr + 1 : "fertig"));
    });
  }

  /* Sperrseite für Lektionen, die noch nicht erstellt sind (Wunsch J, 28.12.2026). Es wird kein Fortschritt gespeichert. */
  function zeigeSperrseite(l) {
    var naechste = App.naechsteVerfuegbare(l); // null, wenn alle erstellten Lektionen fertig sind

    App.setzeKopf(true);
    App.kopf.classList.add("lektion");
    App.inhalt.className = "abschluss";
    App.inhalt.innerHTML =
      '<div class="abschluss-mitte">' +
        '<div class="sperr-symbol">' + ICON.sanduhr + "</div>" +
        '<div class="abschluss-text">' + App.titel(l.titel) +
        "<p>Diese Lektion ist noch nicht erstellt.</p>" +
        '<p class="sperr-hinweis">' + (naechste
          ? "Weiter geht es mit:<br><b>" + naechste.titel + "</b>"
          : "Du hast alle Lektionen geschafft, die es schon gibt.") + "</p></div></div>";

    App.setzeFuss('<div class="abschluss-knoepfe">' +
      (naechste ? '<button class="knopf primaer" id="naechste">Zur nächsten Lektion' + ICON.rechts + "</button>" : "") +
      '<a class="knopf ' + (naechste ? "sekundaer" : "primaer") + '" href="#lernpfad">Zurück zur Übersicht</a></div>');
    if (naechste) document.getElementById("naechste").addEventListener("click", function () {
      App.auswahl = naechste.id;
      App.ersetze("#lektion/" + naechste.id + "/" + (Speicher.erledigt(naechste.id) + 1));
    });
  }

  /* Abschluss: Lob, nächste Lektion, zurück zur Übersicht */
  function zeigeAbschluss(l) {
    var naechste = App.empfohlen(); // null, wenn alle Lektionen fertig sind
    App.auswahl = naechste ? naechste.id : l.id; // Lernpfad zeigt danach die nächste empfohlene Lektion

    App.setzeKopf(true, '<div class="lektion-status"><span>' + l.abschnitte.length + " von " + l.abschnitte.length + " Abschnitten</span></div>");
    App.kopf.classList.add("lektion");

    App.inhalt.className = "abschluss";
    App.inhalt.innerHTML =
      '<div class="abschluss-mitte">' +
        '<div class="abschluss-scheibe">' + zielscheibe(5, 176, "") + "</div>" +
        '<div class="abschluss-text">' + App.titel("Klasse!") +
        "<p>Du hast die Lektion bestanden.</p>" +
        (naechste ? "" : '<p class="aufruf">Du hast damit den ganzen Lernpfad geschafft.</p>') + "</div></div>";

    App.setzeFuss('<div class="abschluss-knoepfe">' +
      (naechste ? '<button class="knopf primaer" id="naechste">Weiter zur nächsten Lektion' + ICON.rechts + "</button>" : "") +
      '<a class="knopf ' + (naechste ? "sekundaer" : "primaer") + '" href="#lernpfad">Zurück zur Übersicht</a></div>');
    if (naechste) document.getElementById("naechste").addEventListener("click", function () {
      App.ersetze("#lektion/" + naechste.id + "/" + (Speicher.erledigt(naechste.id) + 1));
    });

    animiereAbschluss();
  }

  /*
    Animation im Abschluss (etwa 1,6 Sekunden):
    1. Der letzte Ring der kleinen Scheibe in der Kopfzeile wird gold.
    2. Die Scheibe wandert nach unten in die Mitte und wird größer.
    3. Der Pfeil fliegt ein und trifft die Mitte, die Scheibe federt kurz nach.
    4. Text und Knöpfe blenden ein.
    Ohne Startplatz (Seite neu geladen) oder bei "Bewegung reduzieren" steht alles sofort da.
  */
  function animiereAbschluss() {
    var start = startplatz;
    startplatz = null;
    var scheibe = App.inhalt.querySelector(".abschluss-scheibe");
    if (!start || !scheibe.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    var ziel = Hochformat.rechteck(scheibe);   // Lage im Inhalt, auch wenn er zurückgedreht ist (js/hochformat.js)
    var oben = "translate(" + (start.left - ziel.left) + "px, " + (start.top - ziel.top) + "px) scale(" + start.width / ziel.width + ")";
    var sanft = "cubic-bezier(.3, .9, .3, 1)";

    // 1. letzter Ring wird gold
    scheibe.querySelectorAll("circle")[4].animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, fill: "backwards" });

    // 2. Scheibe wandert in die Mitte. Solange darf sie über den Rand des Inhalts hinausragen.
    App.inhalt.classList.add("bewegt");
    scheibe.animate([{ transform: oben }, { transform: "none" }], { duration: 700, delay: 200, easing: sanft, fill: "backwards" });

    // 3. Pfeil fliegt ein (Maße im Koordinatensystem der Zielscheibe), beim Treffer federt die Scheibe
    scheibe.querySelector(".treffer").animate(
      [{ transform: "translate(420px, -420px)", opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: "none", opacity: 1 }],
      { duration: 300, delay: 950, easing: "ease-in", fill: "backwards" })
      .onfinish = function () { App.inhalt.classList.remove("bewegt"); };
    scheibe.querySelector(".scheibe").animate(
      [{ transform: "none" }, { transform: "scale(.95)" }, { transform: "none" }], { duration: 200, delay: 1250, easing: "ease-out" });

    // 4. Text, Kopfzeile und Knöpfe blenden ein
    [App.kopf.querySelector(".lektion-status"), App.inhalt.querySelector(".abschluss-text"), App.fuss.firstChild].forEach(function (el) {
      el.animate([{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }],
        { duration: 300, delay: 1300, easing: "ease-out", fill: "backwards" });
    });
  }

  /* Ein Baustein des Textes, die Arten sind in js/daten-lektionen.js erklärt */
  function absatz(a) {
    if (a.zwischentitel) return a.nummer
      ? '<h3 class="mit-nummer"><span class="nummer">' + a.nummer + "</span> " + a.zwischentitel + "</h3>"
      : "<h3>" + a.zwischentitel + "</h3>";
    if (a.schritte) return '<ol class="aufzaehlung">' + a.schritte.map(function (p) { return "<li>" + p + "</li>"; }).join("") + "</ol>";
    if (a.bilder) return '<div class="bilderreihe">' + a.bilder.map(function (name) { return bild(name); }).join("") + "</div>";
    if (a.bild) return bild(a.bild, true);
    if (a.film) return film(a.film);
    if (a.minitool) return '<div class="uebung-kasten minitool"><p class="art">' + a.minitool + '</p><div class="uebung-feld" data-minitool="' + a.minitool + '"></div></div>';
    if (a.begriffe) return '<dl class="begriffe">' + a.begriffe.map(function (b) {
      return "<div><dt>" + b[0] + "</dt><dd>" + b[1] + "</dd></div>";
    }).join("") + "</dl>";
    if (a.ampel) return '<ul class="ampel">' + a.ampel.map(function (l) {
      return '<li><span class="licht ' + l.farbe + '"></span><span><b>' + l.name + ":</b> " + l.text + "</span></li>";
    }).join("") + "</ul>";
    if (a.webseite) return '<div class="weblink"><a class="knopf sekundaer" href="' + a.webseite + '" target="_blank" rel="noopener">' + a.name + ICON.linkExtern +
      '</a><p class="klein">' + a.hinweis + "</p></div>";
    if (a.liste) return '<ul class="aufzaehlung">' + a.liste.map(function (p) { return "<li>" + p + "</li>"; }).join("") + "</ul>";
    return "<p>" + a + "</p>";
  }

  /* Eine Lernkarte als eigener Abschnitt: vorn der Begriff, hinten die Erklärung. Antippen dreht sie um. */
  function lernkarte(k) {
    return '<button class="lernkarte gross"><span class="innen">' +
      '<span class="vorn"><span class="merkmal">' + k.begriff + '</span><span class="tipp">' + ICON.antippen + 'Zum Umdrehen antippen</span></span>' +
      '<span class="hinten" aria-hidden="true">' + (k.bild ? bild(k.bild) : "") + "<b>" + k.begriff + "</b>" +
        k.erklaerung.map(function (satz) { return "<span>" + satz + "</span>"; }).join("") + "</span>" +
      "</span></button>";
  }

  /* Rahmen der Übung. Das Feld darin füllt js/uebungen.js. Ohne "aufgabe" fällt der Kopf der Kachel weg, mit "titel" steht nur dieser Titel darüber. */
  function uebung(u) {
    return '<div class="uebung-kasten">' + (u.titel ? '<p class="art">' + u.titel + "</p>" : "") + (u.aufgabe ? '<p class="art">Übung: ' + u.art + "</p><p>" + u.aufgabe + "</p>" : "") +
      '<div class="uebung-feld"></div></div>';
  }

  return { zeige: zeige };
})();
