/*
  Ansicht: Werkzeug "Entfernungen und Auflagen"
  ---------------------------------------------
  Alter (heutiges Alter) und Bogenart eingeben, darunter erscheinen sofort die passenden Zeilen
  aus js/daten-entfernungen.js, sortiert nach Verband und Disziplin.
*/
var AnsichtEntfernungen = (function () {

  // Eingaben bleiben erhalten, solange die App offen ist
  var alter = "";
  var bogen = "Recurve";

  function zeige() {
    App.inhalt.innerHTML = App.titel("Entfernungen und Auflagen") +
      "<p>Gib dein Alter ein und wähle deinen Bogen. Du siehst dann, auf welche Entfernung du im Turnier schießt.</p>" +
      '<div class="eingaben">' +
        '<div><label for="alter">Dein Alter</label>' +
          '<div class="mit-einheit"><input id="alter" type="number" inputmode="numeric" min="5" max="99" value="' + alter + '" aria-describedby="alter-fehler"> Jahre</div>' +
          '<p class="fehler" id="alter-fehler" role="alert" hidden>' + ICON.falsch + " Bitte gib ein Alter zwischen 5 und 99 ein.</p></div>" +
        '<div><label for="bogen">Bogenart</label>' +
          '<span class="auswahl"><select id="bogen">' +
            '<optgroup label="Häufig">' + BOGENARTEN.haeufig.map(option).join("") + "</optgroup>" +
            '<optgroup label="Weitere">' + BOGENARTEN.weitere.map(option).join("") + "</optgroup>" +
          "</select>" + ICON.runter + "</span>" +
          '<p class="hinweis">Recurve heißt hier: mit Visier.</p></div>' +
      "</div>" +
      '<div id="ergebnis" aria-live="polite"></div>' +
      '<p class="hinweis">Quellen: DSB-Sportordnung (Stand 01.01.2027), DBSV-Wettkampfordnung 2026, DFBV-Sportordnung 09/2026.</p>';

    document.getElementById("alter").addEventListener("input", function (e) { alter = e.target.value; rechne(); });
    document.getElementById("bogen").addEventListener("change", function (e) { bogen = e.target.value; rechne(); });
    rechne();
  }

  function option(name) {
    return "<option" + (name === bogen ? " selected" : "") + ">" + name + "</option>";
  }

  /* Eingabe prüfen und Ergebnis neu zeichnen */
  function rechne() {
    var feld = document.getElementById("alter");
    var jahre = Number(alter);
    var leer = alter === "" && !feld.validity.badInput;
    var gueltig = !leer && Number.isInteger(jahre) && jahre >= 5 && jahre <= 99;
    document.getElementById("alter-fehler").hidden = leer || gueltig;
    feld.setAttribute("aria-invalid", !leer && !gueltig);
    document.getElementById("ergebnis").innerHTML = gueltig ? ergebnis(jahre) : "";
  }

  function ergebnis(jahre) {
    var fuerBogen = ENTFERNUNGEN.filter(function (z) { return z[2].indexOf(bogen) >= 0; });
    var treffer = fuerBogen.filter(function (z) { return jahre >= z[3] && jahre <= z[4]; });
    if (!treffer.length) {
      return '<p class="hinweis">Für ' + bogen + " mit " + jahre + " Jahren gibt es hier keinen Eintrag. Frag am besten in deinem Verein nach.</p>";
    }

    return Object.keys(VERBAENDE).map(function (verband) {
      var karten = "";
      var ohneKlasse = [];   // Disziplinen, die es für diesen Bogen gibt, aber nicht für dieses Alter
      DISZIPLINEN.forEach(function (disziplin) {
        var passt = function (z) { return z[0] === verband && z[1] === disziplin; };
        var zeilen = treffer.filter(passt);
        karten += zeilen.map(karte).join("");
        if (!zeilen.length && fuerBogen.some(passt)) ohneKlasse.push(disziplin);
      });
      if (!karten) return "";
      return '<h2 class="verband">' + verband + "<small>" + VERBAENDE[verband] + "</small></h2>" + karten +
        (ohneKlasse.length ? '<p class="hinweis">Für dein Alter keine Klasse: ' + ohneKlasse.join(", ") + "</p>" : "");
    }).join("");
  }

  function karte(z) {
    return '<div class="ergebnis"><h3>' + z[1] + '</h3><p class="klasse">' + z[5] + "</p><dl>" +
      "<dt>Entfernung</dt><dd>" + z[6] + "</dd>" +
      "<dt>Auflage</dt><dd>" + z[7] + "</dd>" +
      "<dt>Pfeile</dt><dd>" + z[8] + "</dd></dl></div>";
  }

  return { zeige: zeige };
})();
