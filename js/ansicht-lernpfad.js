/*
  Ansicht: Lernpfad (Tab 1)
  -------------------------
  - Zickzack-Pfad von unten (Lektion 1) nach oben (letzte Lektion)
  - Jede Lektion als Zielscheibe mit Fortschritt
  - Antippen wählt eine Lektion aus; der Knopf unten startet sie
  - Tiefenwirkung: Die Lektion in der Bildschirmmitte ist am größten,
    nach oben und unten werden Scheibe und Schrift kleiner.
    Bei "Bewegung reduzieren" im Gerät bleibt alles gleich groß.
  - Der Pfad beginnt unten in der Mitte und führt von dort zu Lektion 1
  - Pfadlinie grün bis zur empfohlenen Lektion, danach grau
*/
var AnsichtLernpfad = (function () {

  var KLEINSTE_GROESSE = 0.6;   // so stark schrumpfen Lektionen am Rand (60 %)
  var bewegungReduziert = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function zeige() {
    var empfohlen = App.empfohlen();
    var auswahl = App.lektion(App.auswahl) || empfohlen || LEKTIONEN[0];
    var vonOben = LEKTIONEN.slice().reverse(); // oben steht die letzte Lektion

    App.setzeKopf(false);
    App.inhalt.innerHTML =
      '<div class="lernpfad-kopf">' + App.titel("Lernpfad") + App.gesamtfortschritt() + "</div>" +
      '<div class="pfad" id="pfad"><svg class="linien" id="linien" aria-hidden="true"></svg>' +
      '<div class="pfad-ende"><span>Ende des Lernpfads</span></div>' +
      vonOben.map(function (l) { return station(l, l === auswahl, l === empfohlen); }).join("") +
      '<div class="pfad-auslauf"></div></div>';
    App.setzeFuss(startKnopf(auswahl, empfohlen));

    // Antippen einer Lektion = auswählen (nicht sofort öffnen)
    App.inhalt.querySelectorAll(".knoten, .etikett").forEach(function (el) {
      el.addEventListener("click", function () {
        App.auswahl = el.closest(".station").dataset.id;
        var scroll = App.inhalt.scrollTop;
        zeige();
        App.inhalt.scrollTop = scroll;
        tiefe();
      });
    });

    zeichneLinien();
    zentriere(auswahl);
    App.inhalt.onscroll = tiefe;
    tiefe();
  }

  /* Eine Station auf dem Pfad (gerade Nummern links, ungerade rechts) */
  function station(l, ausgewaehlt, empfohlen) {
    var n = App.nummer(l);
    var erledigt = Speicher.erledigt(l.id);
    var beschreibung = "Lektion " + n + ": " + l.titel.replace(/\u00AD/g, "") + ", " + erledigt + " von 5 Abschnitten" +
      (empfohlen ? ", empfohlen" : "") + (ausgewaehlt ? ", ausgewählt" : "");
    return '<div class="station ' + (n % 2 === 0 ? "links" : "rechts") + (ausgewaehlt ? " ausgewaehlt" : "") + '" data-id="' + l.id + '">' +
      '<button class="knoten" aria-label="' + beschreibung + '" aria-pressed="' + ausgewaehlt + '">' + zielscheibe(erledigt, 64, "") + "</button>" +
      '<span class="etikett" aria-hidden="true">' +
        '<span class="name">' + l.titel + "</span>" +
        '<span class="bereich">' + App.bereichName(l.bereich) + " · " + erledigt + "/5</span>" +
      "</span></div>";
  }

  /*
    Beschriftung des Knopfs (Entscheidung J, 20.12.2026):
    - ganz am Anfang (noch nichts gelernt):         "Lernen starten"
    - empfohlene oder angefangene Lektion:          "Weiterlernen"
    - frei gewählte, noch nicht begonnene Lektion:  "Lektion starten"
    - fertige Lektion (5/5):                        "Lektion wiederholen"
    Hinter jeder Beschriftung steht der Pfeil ➤.
    Über dem Knopf steht, um welche Lektion es geht (Entscheidung J, 22.12.2026):
    "Nächste Lektion: …" bei der empfohlenen, sonst "Ausgewählte Lektion: …".
  */
  function startKnopf(l, empfohlen) {
    var erledigt = Speicher.erledigt(l.id);
    var text, abschnitt = erledigt + 1;
    var pfeil = ICON.pfeilWeiter.replace('class="ic"', 'class="ic weiter-pfeil"');
    if (erledigt >= 5) { text = "Lektion wiederholen"; abschnitt = 1; }
    else if (!App.irgendwasGelernt()) text = "Lernen starten";
    else if (l === empfohlen || erledigt > 0) text = "Weiterlernen";
    else text = "Lektion starten";
    var zeile = (l === empfohlen ? "Nächste" : "Ausgewählte") + " Lektion: ";
    return '<p class="naechste-lektion" id="naechste-lektion">' + zeile + "<b>" + l.titel + "</b></p>" +
      '<a class="knopf primaer" href="#lektion/' + l.id + "/" + abschnitt + '" aria-describedby="naechste-lektion">' + text + pfeil + "</a>";
  }

  /* Ausgewählte Lektion in die Mitte scrollen */
  function zentriere(l) {
    var el = App.inhalt.querySelector('.station[data-id="' + l.id + '"]');
    if (!el) return;
    App.inhalt.scrollTop = mitte(el) - App.inhalt.clientHeight / 2;
  }

  /* Mitte einer Station im Inhaltsbereich (in Pixeln ab oben) */
  function mitte(el) { return el.parentNode.offsetTop + el.offsetTop + el.offsetHeight / 2; }

  /*
    Tiefenwirkung beim Scrollen.
    Der "Fokus" liegt in der Bildschirmmitte. Am unteren Ende des Pfads rutscht er
    nach unten auf Lektion 1, am oberen Ende nach oben auf die letzte Lektion.
    So ist am Anfang Lektion 1 am größten, dann 2, dann 3; ab Lektion 3 liegt der Fokus mittig.
  */
  function tiefe() {
    if (bewegungReduziert) return;
    var box = App.inhalt;
    var stationen = box.querySelectorAll(".station");
    if (!stationen.length) return;
    var hoehe = box.clientHeight;
    var maxScroll = box.scrollHeight - hoehe;
    var fokus = box.scrollTop + hoehe / 2;

    var unten = mitte(stationen[stationen.length - 1]);          // Lektion 1
    var versatzUnten = unten - (maxScroll + hoehe / 2);           // > 0, wenn Lektion 1 unter der Mitte liegt
    if (versatzUnten > 0) fokus += versatzUnten * Math.max(0, 1 - (maxScroll - box.scrollTop) / versatzUnten);

    var oben = mitte(stationen[0]);                               // letzte Lektion
    var versatzOben = hoehe / 2 - oben;                           // > 0, wenn sie über der Mitte liegt
    if (versatzOben > 0) fokus -= versatzOben * Math.max(0, 1 - box.scrollTop / versatzOben);

    stationen.forEach(function (st) {
      var abstand = Math.abs(mitte(st) - fokus);
      var faktor = 1 - (1 - KLEINSTE_GROESSE) * Math.min(abstand / (hoehe * 0.55), 1);
      st.querySelector(".knoten").style.transform = "scale(" + faktor.toFixed(3) + ")";
      st.querySelector(".etikett").style.transform = "scale(" + faktor.toFixed(3) + ")";
    });
  }

  /* Gepunktete Linie zwischen den Scheiben (von Mitte zu Mitte, die Scheiben liegen darüber) */
  function zeichneLinien() {
    var pfad = document.getElementById("pfad"), svg = document.getElementById("linien");
    var punkte = Array.prototype.map.call(pfad.querySelectorAll(".knoten"), function (k) {
      return { x: k.offsetLeft + k.offsetWidth / 2, y: k.closest(".station").offsetTop + k.offsetHeight / 2 };
    });
    // grün bis zur empfohlenen Lektion (alles davor ist lückenlos fertig)
    var fertigBis = 0;
    while (fertigBis < LEKTIONEN.length && Speicher.erledigt(LEKTIONEN[fertigBis].id) >= 5) fertigBis++;
    var grau = "", gruen = "", n = punkte.length;
    // Startpunkt des Pfads: unten in der Mitte, direkt über der Knopfleiste. Von dort geht es zu Lektion 1.
    punkte.push({ x: pfad.offsetWidth / 2, y: pfad.offsetHeight });
    for (var i = 0; i < n; i++) {
      var a = punkte[i], b = punkte[i + 1], m = (a.y + b.y) / 2;
      var stueck = "M" + a.x + "," + a.y + " C" + a.x + "," + m + " " + b.x + "," + m + " " + b.x + "," + b.y + " ";
      if (n - 1 - i <= fertigBis) gruen += stueck; else grau += stueck;
    }
    svg.setAttribute("viewBox", "0 0 " + pfad.offsetWidth + " " + pfad.offsetHeight);
    svg.innerHTML =
      '<path d="' + grau + '" fill="none" stroke="var(--pfad)" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>' +
      (gruen ? '<path d="' + gruen + '" fill="none" stroke="var(--gruen)" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round"/>' : "");
  }

  // Linien neu zeichnen, wenn sich die Größe ändert (Drehen, Schrift geladen)
  window.addEventListener("resize", function () { if (document.getElementById("pfad")) { zeichneLinien(); tiefe(); } });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (document.getElementById("pfad")) { zeichneLinien(); tiefe(); } });

  return { zeige: zeige };
})();
