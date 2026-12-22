/*
  Ansicht: Glossar (Eintrag im Tab Tools)
  ---------------------------------------
  Suchfeld oben, darunter alle Begriffe von A bis Z aus js/daten-glossar.js.
  Beim Suchen erscheinen unter den Begriffen auch passende Lektionen.
*/
var AnsichtGlossar = (function () {

  function zeige() {
    App.inhalt.innerHTML = App.titel("Glossar") +
      '<label class="suche">' + ICON.lupe + '<input id="suche" type="search" placeholder="Begriff suchen" aria-label="Glossar durchsuchen" value="' +
        App.suchbegriff.replace(/"/g, "&quot;") + '"></label>' +
      '<div id="treffer">' + treffer() + "</div>";

    document.getElementById("suche").addEventListener("input", function (e) {
      App.suchbegriff = e.target.value;
      document.getElementById("treffer").innerHTML = treffer();
    });
  }

  /* Inhalt unter dem Suchfeld: ohne Suchbegriff alle Begriffe, sonst nur Treffer */
  function treffer() {
    var q = App.suchbegriff.trim().toLowerCase();
    // \u00AD = unsichtbares Trennzeichen, stört beim Vergleichen
    var passt = function (text) { return text.replace(/\u00AD/g, "").toLowerCase().indexOf(q) >= 0; };

    var begriffe = GLOSSAR.filter(function (g) { return passt(g.begriff + " " + g.erklaerung); });
    var html = begriffe.length ? liste(begriffe) : '<p class="hinweis">Kein Begriff gefunden.</p>';
    if (!q) return html;

    var lektionen = LEKTIONEN.filter(function (l) {
      return passt(l.titel + " " + l.untertitel + " " + JSON.stringify(l.abschnitte));
    });
    if (lektionen.length) html += "<h2>Passende Lektionen</h2>" + lektionen.map(lektionZeile).join("");
    return html;
  }

  /* Begriffe alphabetisch, mit Buchstaben als Zwischenüberschrift (Ä zählt als A usw.) */
  function liste(begriffe) {
    var html = "";
    var buchstabe = "";
    begriffe.slice().sort(function (a, b) { return a.begriff.localeCompare(b.begriff, "de"); }).forEach(function (g) {
      var anfang = g.begriff.charAt(0).toUpperCase().replace("Ä", "A").replace("Ö", "O").replace("Ü", "U");
      if (anfang !== buchstabe) {
        html += (buchstabe ? "</dl>" : "") + "<h2>" + anfang + '</h2><dl class="glossar">';
        buchstabe = anfang;
      }
      html += "<div><dt>" + g.begriff + "</dt><dd>" + g.erklaerung + "</dd></div>";
    });
    return html + "</dl>";
  }

  function lektionZeile(l) {
    return '<a class="zeile" href="#lektion/' + l.id + '/1">' + App.scheibeMitZahl(l, 44) +
      '<span class="txt"><span class="name">' + l.titel + '</span><br><span class="unter">' + l.untertitel + "</span></span></a>";
  }

  return { zeige: zeige };
})();
