/*
  Ansicht: Glossar (Eintrag im Tab Tools)
  ---------------------------------------
  Oben Suchfeld und zwei Knöpfe zum Sortieren: nach Kategorien (Standard) oder von A bis Z.
  Die Begriffe stehen in js/daten-glossar.js.
  Beim Suchen erscheinen unter den Begriffen auch passende Lektionen.
  Steht das Gesuchte in keinem Begriff, helfen ähnlich klingende Begriffe weiter (js/suche.js).
*/
var AnsichtGlossar = (function () {

  // Bleibt erhalten, solange die App offen ist
  var sortierung = "kategorien"; // "kategorien" oder "abc"
  var offeneKategorien = {};     // aufgeklappte Kategorien

  function zeige() {
    App.inhalt.innerHTML = App.titel("Glossar") +
      '<div class="glossar-kopf">' +
        '<label class="suche">' + ICON.lupe + '<input id="suche" type="search" placeholder="Suchen" aria-label="Glossar durchsuchen" value="' +
          App.suchbegriff.replace(/"/g, "&quot;") + '"></label>' +
        '<button class="sortierknopf" data-sortierung="kategorien" aria-label="Nach Kategorien sortieren" title="Nach Kategorien">' + ICON.kategorien + "</button>" +
        '<button class="sortierknopf" data-sortierung="abc" aria-label="Von A bis Z sortieren" title="Von A bis Z">A–Z</button>' +
      "</div>" +
      '<div id="treffer"></div>';
    zeichne();

    document.getElementById("suche").addEventListener("input", function (e) {
      App.suchbegriff = e.target.value;
      zeichne();
    });
    App.inhalt.querySelectorAll(".sortierknopf").forEach(function (knopf) {
      knopf.addEventListener("click", function () {
        sortierung = knopf.dataset.sortierung;
        App.inhalt.scrollTop = 0;
        zeichne();
      });
    });
    // Kategorie auf- und zuklappen (ein Listener für alle, weil die Liste neu gezeichnet wird)
    document.getElementById("treffer").addEventListener("click", function (e) {
      var knopf = e.target.closest("[data-kategorie]");
      if (!knopf) return;
      var nr = knopf.dataset.kategorie;
      offeneKategorien[nr] = !offeneKategorien[nr];
      zeichne();
      document.querySelector('[data-kategorie="' + nr + '"]').focus({ preventScroll: true });
    });
  }

  /* Alles unter dem Suchfeld neu zeichnen */
  function zeichne() {
    App.inhalt.querySelectorAll(".sortierknopf").forEach(function (knopf) {
      knopf.setAttribute("aria-pressed", knopf.dataset.sortierung === sortierung);
    });

    var q = App.suchbegriff.trim().toLowerCase();
    var passt = function (text) { return text.toLowerCase().indexOf(q) >= 0; };

    // Kategorien mit den Begriffen, die zur Suche passen
    var gruppen = GLOSSAR.map(function (g, nr) {
      return { nr: nr, name: g.kategorie, begriffe: g.begriffe.filter(function (b) { return passt(b.begriff + " " + b.erklaerung); }) };
    }).filter(function (g) { return g.begriffe.length; });
    var alle = gruppen.reduce(function (liste, g) { return liste.concat(g.begriffe); }, []);

    // Vielleicht verschrieben? Dann ähnliche Begriffe vorschlagen, die ähnlichsten zuerst.
    var aehnliche = [];
    if (q && !alle.some(function (b) { return b.begriff.toLowerCase().indexOf(q) >= 0; })) {
      var alleBegriffe = GLOSSAR.reduce(function (liste, g) { return liste.concat(g.begriffe); }, []);
      aehnliche = Suche.aehnliche(q, alleBegriffe, function (b) { return b.begriff; }, alle.length > 0)
        .filter(function (b) { return alle.indexOf(b) < 0; });
    }

    var html = "";
    if (aehnliche.length) {
      html += '<p class="glossar-status" role="status">Kein Begriff heißt genau so. Meinst du:</p>' +
        '<dl class="glossar vorschlaege">' + aehnliche.map(eintrag).join("") + "</dl>";
      if (alle.length) html += "<h2>Kommt in Erklärungen vor</h2>";
    }
    if (q && !alle.length && !aehnliche.length) {
      html += '<p class="glossar-status" role="status">Kein Begriff gefunden. Versuche es mit einem kürzeren Wort.</p>';
    }
    if (alle.length) html += '<p class="glossar-status" role="status">' + alle.length + (alle.length === 1 ? " Begriff, " : " Begriffe, ") +
      (sortierung === "abc" ? "sortiert von A bis Z" : "sortiert nach Kategorien") + "</p>";
    html += sortierung === "abc" ? nachAlphabet(alle) : gruppen.map(function (g) { return kategorie(g, !!q); }).join("");

    if (q) {
      var lektionen = LEKTIONEN.filter(function (l) {
        return passt(l.titel + " " + l.untertitel + " " + JSON.stringify(l.abschnitte));
      });
      if (!lektionen.length) lektionen = Suche.aehnliche(q, LEKTIONEN, function (l) { return l.titel; });
      if (lektionen.length) html += "<h2>Passende Lektionen</h2>" + lektionen.map(lektionZeile).join("");
    }
    document.getElementById("treffer").innerHTML = html;
  }

  /* Von A bis Z, mit Buchstaben als Zwischenüberschrift */
  function nachAlphabet(begriffe) {
    var ohneZeichen = function (b) { return b.begriff.replace(/^[„"]/, ""); };   // „Scheibe frei“ steht unter S
    var html = "";
    var letzter = "";
    begriffe.slice().sort(function (a, b) { return ohneZeichen(a).localeCompare(ohneZeichen(b), "de"); }).forEach(function (b) {
      var anfang = ohneZeichen(b).charAt(0).toUpperCase().replace("Ä", "A").replace("Ö", "O").replace("Ü", "U");
      if (/[0-9]/.test(anfang)) anfang = "0–9";
      if (anfang !== letzter) {
        html += (letzter ? "</dl>" : "") + "<h2>" + anfang + '</h2><dl class="glossar">';
        letzter = anfang;
      }
      html += eintrag(b);
    });
    return html ? html + "</dl>" : "";
  }

  /* Eine Kategorie zum Aufklappen. Beim Suchen sind alle Kategorien mit Treffern offen. */
  function kategorie(g, suchtGerade) {
    var offen = suchtGerade || !!offeneKategorien[g.nr];
    return '<div class="klappe' + (offen ? " offen" : "") + '">' +
      '<button data-kategorie="' + g.nr + '" aria-expanded="' + offen + '"' + (suchtGerade ? " disabled" : "") + ">" +
        '<span class="txt"><span class="name">' + g.name + '</span><br><span class="unter">' + g.begriffe.length + (g.begriffe.length === 1 ? " Begriff" : " Begriffe") + "</span></span>" +
        (suchtGerade ? "" : '<span class="pfeil-runter">' + ICON.runter + "</span>") +
      "</button>" +
      (offen ? '<div class="inhalt"><dl class="glossar">' + g.begriffe.map(eintrag).join("") + "</dl></div>" : "") +
      "</div>";
  }

  function eintrag(b) {
    return "<div><dt>" + b.begriff + "</dt><dd>" + b.erklaerung + "</dd></div>";
  }

  function lektionZeile(l) {
    return '<a class="zeile" href="#lektion/' + l.id + '/1">' + App.scheibeMitZahl(l, 44) +
      '<span class="txt"><span class="name">' + l.titel + '</span><br><span class="unter">' + l.untertitel + "</span></span></a>";
  }

  return { zeige: zeige };
})();
