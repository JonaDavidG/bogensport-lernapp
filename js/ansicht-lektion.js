/*
  Ansicht: Lektion
  ----------------
  Jede Lektion hat genau 5 Abschnitte. Oben zeigt die Zielscheibe, wie viele erledigt sind.
  "Weiter" markiert den aktuellen Abschnitt als erledigt.
  Nach Abschnitt 5 folgt der Abschluss (Wunsch J, 22.12.2026): Die Scheibe wandert von oben in die Mitte
  und wird größer, dann trifft der Pfeil. Darunter stehen das Lob und zwei Knöpfe.
*/
var AnsichtLektion = (function () {

  var startplatz = null; // Position der kleinen Scheibe oben, von dort startet die Animation im Abschluss

  /* schritt: "1" bis "5" oder "fertig" (aus der Adresse) */
  function zeige(l, schritt) {
    if (schritt === "fertig" && Speicher.erledigt(l.id) >= 5) { zeigeAbschluss(l); return; }
    var nr = Math.min(Math.max(parseInt(schritt, 10) || 1, 1), 5);
    var abschnitt = l.abschnitte[nr - 1];
    var erledigt = Speicher.erledigt(l.id);

    App.setzeKopf(true,
      '<div class="lektion-status">' + zielscheibe(erledigt, 48, erledigt + " von 5 Abschnitten erledigt") +
      "<span>Abschnitt " + nr + " von 5</span></div>");
    App.kopf.classList.add("lektion");

    App.inhalt.classList.add("grosser-text");
    App.inhalt.innerHTML =
      '<p class="kicker">' + App.bereichName(l.bereich) + "</p>" +
      App.titel(l.titel) +
      "<h2>" + abschnitt.titel + "</h2>" +
      abschnitt.text.map(absatz).join("") +
      (abschnitt.bild ? '<div class="platzhalter">Bild: ' + abschnitt.bild + "</div>" : "") +
      (abschnitt.uebung ? uebung(abschnitt.uebung) : "");
    App.inhalt.querySelectorAll("[data-pfiffe]").forEach(function (k) {
      k.addEventListener("click", function () { Feedback.pfiffe(Number(k.dataset.pfiffe)); });
    });

    App.setzeFuss('<div class="lektion-nav">' +
      (nr > 1
        ? '<button class="knopf sekundaer" id="zurueck">' + ICON.links + "Zurück</button>"
        : '<button class="knopf sekundaer" disabled>' + ICON.links + "Zurück</button>") +
      '<button class="knopf ' + (nr === 5 && abschnitt.uebung ? "sekundaer" : "primaer") + '" id="weiter">' + (nr === 5 ? "Abschließen" : "Weiter" + ICON.rechts) + "</button></div>");

    /* "Abschließen" geht immer, sieht aber erst nach der gelösten Übung wie der Hauptknopf aus (Wunsch J, 26.12.2026) */
    if (abschnitt.uebung) {
      var feld = App.inhalt.querySelector(".uebung-feld");
      feld.addEventListener("geschafft", function () { document.getElementById("weiter").className = "knopf primaer"; });
      Uebungen.starte(feld, abschnitt.uebung);
    }

    if (nr > 1) document.getElementById("zurueck").addEventListener("click", function () { App.ersetze("#lektion/" + l.id + "/" + (nr - 1)); });
    document.getElementById("weiter").addEventListener("click", function () {
      Speicher.abschnittErledigt(l.id, nr);
      if (nr === 5) startplatz = App.kopf.querySelector(".scheibe").getBoundingClientRect();
      App.ersetze("#lektion/" + l.id + "/" + (nr < 5 ? nr + 1 : "fertig"));
    });
  }

  /* Abschluss: Lob, nächste Lektion, zurück zur Übersicht */
  function zeigeAbschluss(l) {
    var naechste = App.empfohlen(); // null, wenn alle Lektionen fertig sind
    App.auswahl = naechste ? naechste.id : l.id; // Lernpfad zeigt danach die nächste empfohlene Lektion

    App.setzeKopf(true, '<div class="lektion-status"><span>5 von 5 Abschnitten</span></div>');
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

    var ziel = scheibe.getBoundingClientRect();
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
    if (a.pfiffe) return '<div class="pfiffe">' + a.pfiffe.map(function (p) {
      return '<button data-pfiffe="' + p.anzahl + '">' + ICON.tonAn + "<span><b>" + p.name + ":</b> " + p.text + "</span></button>";
    }).join("") + "</div>";
    if (a.webseite) return '<div class="weblink"><a class="knopf sekundaer" href="' + a.webseite + '" target="_blank" rel="noopener">' + a.name + ICON.linkExtern +
      '</a><p class="klein">' + a.hinweis + "</p></div>";
    if (a.liste) return '<ul class="aufzaehlung">' + a.liste.map(function (p) { return "<li>" + p + "</li>"; }).join("") + "</ul>";
    return "<p>" + a + "</p>";
  }

  /* Rahmen der Übung. Das Feld darin füllt js/uebungen.js. Ohne "aufgabe" fällt der Kopf der Kachel weg. */
  function uebung(u) {
    return '<div class="uebung-kasten">' + (u.aufgabe ? '<p class="art">Übung: ' + u.art + "</p><p>" + u.aufgabe + "</p>" : "") +
      '<div class="uebung-feld"></div></div>';
  }

  return { zeige: zeige };
})();
