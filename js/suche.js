/*
  Fehlertolerante Suche für das Glossar
  -------------------------------------
  Findet Begriffe auch dann, wenn sie falsch geschrieben sind. Das geht in zwei Schritten:

  1. lautform()  schreibt ein Wort so um, wie es klingt ("Rekurf" und "Recurve" werden fast gleich).
  2. abstand()   zählt, wie viele Buchstaben danach noch verschieden sind (Levenshtein-Distanz).

  Je länger das Wort, desto mehr Fehler sind erlaubt. Alles läuft im Browser, ohne Internet.
*/
var Suche = (function () {

  // Englische Fachwörter so, wie man sie auf Deutsch hört. Hier lassen sich weitere ergänzen.
  var GEHOERT = {
    köcher: ["köscher"],
    yumi: ["jumi"],
    recurve: ["rikörf", "riköf"],
    compound: ["kompaund"],
    release: ["rilis"],
    spine: ["spein"],
    cams: ["kems"],
    stacking: ["stäking"],
    peepsight: ["pipseit"],
    longbow: ["longbo"],
    barebow: ["bärbo"],
    selfbow: ["selfbo"],
    riser: ["reiser"],
    blunt: ["blant"],
    button: ["batten"],
    face: ["feis"],
    walking: ["woking"],
    flight: ["fleit"],
    fast: ["fahst"],
    clout: ["klaut"],
    hunter: ["hanter"],
    wraps: ["räps"],
    vanes: ["weins"],
    tiller: ["tila"],
    take: ["teik"],
    down: ["daun"],
    stave: ["steif"],
    point: ["peunt"],
    aim: ["eim"],
    vision: ["wischn"],
    centershot: ["senterschot"],
    fadeout: ["feidaut"]
  };

  // Diese Wörter stehen in Begriffen, helfen beim Suchen aber nicht
  var FUELLWOERTER = ["und", "oder", "des", "bei", "beim", "in", "im", "der", "mit", "ein", "meter"];

  /* Ein Wort in seine Lautform bringen */
  function lautform(wort) {
    return wort.toLowerCase()
      .replace(/ä|ae/g, "e").replace(/ö|oe/g, "o").replace(/ü|ue/g, "u").replace(/ß/g, "s")
      .replace(/[^a-z0-9]/g, "")
      .replace(/ph/g, "f").replace(/th/g, "t").replace(/sch|sh/g, "s")
      .replace(/chs|x/g, "ks").replace(/ch/g, "x")          // x steht ab hier für den Laut "ch"
      .replace(/c(?=[eiy])/g, "s").replace(/ck|c|q/g, "k")
      .replace(/tz|z/g, "s").replace(/dt/g, "t")
      .replace(/[vw]/g, "f").replace(/y/g, "i").replace(/ie/g, "i")
      .replace(/([aeiou])h(?![aeiou])/g, "$1")              // stummes h: Sehne, Sene
      .replace(/(.)\1+/g, "$1");                            // doppelte Buchstaben: Klicker, Kliker
  }

  /*
    Wie viele Buchstaben muss man ändern, damit "eingabe" in "wort" vorkommt?
    Gezählt werden falsche, fehlende, zusätzliche und vertauschte Buchstaben.
    ueberall = false: am Anfang des Wortes. ueberall = true: an beliebiger Stelle.
    Das Ende darf fehlen, damit die Suche schon beim Tippen Treffer zeigt.
  */
  function abstand(eingabe, wort, ueberall) {
    var vorvorher, vorher = [], zeile, i, j;
    for (j = 0; j <= wort.length; j++) vorher[j] = ueberall ? 0 : j;
    for (i = 1; i <= eingabe.length; i++) {
      zeile = [i];
      for (j = 1; j <= wort.length; j++) {
        var gleich = eingabe[i - 1] === wort[j - 1];
        zeile[j] = Math.min(vorher[j - 1] + (gleich ? 0 : 1), vorher[j] + 1, zeile[j - 1] + 1);
        if (i > 1 && j > 1 && eingabe[i - 1] === wort[j - 2] && eingabe[i - 2] === wort[j - 1]) {
          zeile[j] = Math.min(zeile[j], vorvorher[j - 2] + 1);
        }
      }
      vorvorher = vorher;
      vorher = zeile;
    }
    return Math.min.apply(null, vorher);
  }

  function erlaubteFehler(laenge) {
    if (laenge < 4) return 0;
    if (laenge < 7) return 1;
    if (laenge < 11) return 2;
    return 3;
  }

  /* Alle Lautformen eines Textes: jedes Wort, alles zusammengeschrieben und die gehörten Formen */
  var gemerkt = {};
  function formen(text) {
    if (gemerkt[text]) return gemerkt[text];
    var woerter = text.toLowerCase().split(/[^a-zäöüß0-9]+/).filter(function (w) { return w && FUELLWOERTER.indexOf(w) < 0; });
    var kern = text.toLowerCase().replace(/\(.*?\)/g, "");
    var liste = woerter.concat(kern);
    [].concat(liste).forEach(function (wort) {
      var gehoert = [wort];
      Object.keys(GEHOERT).forEach(function (englisch) {
        if (wort.indexOf(englisch) < 0) return;
        gehoert = gehoert.concat.apply(gehoert, GEHOERT[englisch].map(function (klang) {
          return gehoert.map(function (g) { return g.replace(englisch, klang); });
        }));
      });
      liste = liste.concat(gehoert.slice(1));
    });
    gemerkt[text] = liste.map(lautform).filter(Boolean);
    return gemerkt[text];
  }

  /* Bewertung eines Suchworts: 0 = klingt gleich, größer = weniger ähnlich, Infinity = passt nicht */
  function bewerte(wort, ziele) {
    var erlaubt = erlaubteFehler(wort.length);
    var beste = Infinity;
    ziele.forEach(function (ziel) {
      var vorn = abstand(wort, ziel, false);
      var andererAnfang = wort[0] !== ziel[0];
      if (vorn <= erlaubt && !(andererAnfang && wort.length < 6)) {   // kurze Wörter müssen gleich beginnen
        // Kleine Zuschläge: anderer Anfangsbuchstabe, Wort geht noch weiter
        beste = Math.min(beste, vorn + (andererAnfang ? 0.5 : 0) + Math.min(0.4, Math.abs(ziel.length - wort.length) * 0.05));
      }
      if (wort.length >= 5) {
        var innen = abstand(wort, ziel, true);
        if (innen <= erlaubt - 1) beste = Math.min(beste, innen + 0.6);   // Teil eines zusammengesetzten Wortes
      }
    });
    return beste;
  }

  /*
    Ähnliche Einträge finden, die ähnlichsten zuerst.
    liste: beliebige Objekte, textVon: Funktion, die den zu prüfenden Text liefert
    nurSehrAehnliche: true = nur Einträge, die praktisch gleich klingen
  */
  function aehnliche(eingabe, liste, textVon, nurSehrAehnliche) {
    var woerter = eingabe.split(/[^a-zA-ZäöüÄÖÜß0-9]+/).map(lautform).filter(Boolean);
    var zusammen = lautform(eingabe);
    if (!zusammen) return [];
    var treffer = liste.map(function (eintrag) {
      var ziele = formen(textVon(eintrag));
      var einzeln = woerter.reduce(function (summe, wort) { return summe + bewerte(wort, ziele); }, 0);
      return { eintrag: eintrag, wert: Math.min(einzeln, bewerte(zusammen, ziele)) };
    }).filter(function (t) { return t.wert < (nurSehrAehnliche ? 0.9 : Infinity); });
    treffer.sort(function (a, b) { return a.wert - b.wert; });
    // Nur was fast so gut passt wie der beste Treffer, höchstens acht
    return treffer.filter(function (t) { return t.wert <= treffer[0].wert + 1; }).slice(0, 8)
      .map(function (t) { return t.eintrag; });
  }

  return { aehnliche: aehnliche };
})();
