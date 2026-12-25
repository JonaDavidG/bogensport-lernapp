/*
  Zeichnungen für Lektionen und Übungen
  -------------------------------------
  Einfache, schematische Bilder als SVG, solange es noch keine eigenen Fotos und Illustrationen gibt.
  Aufruf: ZEICHNUNG.langbogen()  →  fertiges <svg> als Text.

  Teile, die man in Übungen antippen kann, haben data-teil="name".
  Die Namen kommen in js/daten-lektionen.js bei "richtig" und "andere" wieder vor.
  Farben stehen als Klassen in css/app.css (Abschnitt "Zeichnungen"), damit sie auch im dunklen Modus passen.
*/
var ZEICHNUNG = {};

/* Rahmen um jede Zeichnung */
function svgBild(breite, hoehe, inhalt) {
  return '<svg class="zeichnung" viewBox="0 0 ' + breite + " " + hoehe + '" aria-hidden="true">' + inhalt + "</svg>";
}

/* ---------- Ziele ---------- */

/* Ringscheibe: Weiß, Schwarz, Blau, Rot, Gold (von außen nach innen) */
function ringscheibe(x, y, r) {
  return ["#FFFFFF", "#1C1C1C", "#1F5FA8", "#C62828", "#F5C518"].map(function (farbe, i) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r * (5 - i) / 5 + '" fill="' + farbe + '" stroke="#8a857b" stroke-width="1"/>';
  }).join("");
}

ZEICHNUNG.halle = function () {
  return svgBild(300, 200,
    '<rect class="z-wand" width="300" height="200"/><rect class="z-boden" y="160" width="300" height="40"/>' +
    '<path class="z-linie" d="M0 40H300M60 0V40M150 0V40M240 0V40"/>' +                          // Hallendecke mit Lampen
    '<rect x="85" y="10" width="40" height="10" fill="#F5C518"/><rect x="175" y="10" width="40" height="10" fill="#F5C518"/>' +
    '<rect class="z-holz" x="95" y="55" width="110" height="110"/>' + ringscheibe(150, 110, 38));
};
ZEICHNUNG.freien = function () {
  return svgBild(300, 200,
    '<rect class="z-himmel" width="300" height="200"/><circle cx="255" cy="36" r="16" fill="#F5C518"/>' +
    '<rect class="z-wiese" y="140" width="300" height="60"/>' +
    '<path class="z-stange" d="M118 60 96 184M182 60 204 184M150 60V176"/>' + ringscheibe(150, 90, 62));
};
ZEICHNUNG.feld = function () {
  var ringe = [["#1C1C1C", 48], ["#1C1C1C", 38], ["#1C1C1C", 28], ["#F5C518", 18], ["#F5C518", 8]].map(function (k) {
    return '<circle cx="160" cy="104" r="' + k[1] + '" fill="' + k[0] + '" stroke="' + (k[0] === "#1C1C1C" ? "#fff" : "#1C1C1C") + '"/>';
  }).join("");
  return svgBild(300, 200,
    '<rect class="z-himmel" width="300" height="200"/><path class="z-huegel" d="M0 120Q80 50 170 110T300 80V200H0Z"/>' +
    '<path class="z-wiese" d="M0 170Q150 130 300 165V200H0Z"/>' + baum(40, 150, 1) + baum(262, 140, .8) +
    '<path class="z-stange" d="M128 60V172M192 60V170"/><rect x="108" y="52" width="104" height="104" fill="#fff" stroke="#8a857b"/>' + ringe);
};
ZEICHNUNG.tier = function () {
  return svgBild(300, 200,
    '<rect class="z-himmel" width="300" height="200"/><path class="z-huegel" d="M0 110Q90 70 180 100T300 90V200H0Z"/>' +
    '<rect class="z-wiese" y="160" width="300" height="40"/>' + baum(36, 160, 1.3) + baum(80, 150, .8) + baum(272, 155, 1.2) +
    // Hirsch: Beine, Körper, Hals, Kopf, Geweih
    '<g fill="#8A5A34" stroke="#8A5A34" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M128 124V172M140 126V172M184 126V172M196 122V172" stroke-width="7" fill="none"/>' +
      '<path d="M118 106Q122 92 150 94L188 92Q206 92 206 112Q204 132 184 134H142Q118 134 118 106Z"/>' +
      '<path d="M182 100 204 62 218 70 206 112Z"/><path d="M200 60Q208 50 220 56L236 66Q234 74 222 74L206 74Z"/>' +
      '<path d="M206 54Q196 40 200 24M201 40 188 32M212 53Q220 40 216 24M218 40 230 32" stroke-width="4" fill="none"/>' +
      '<path d="M118 104 110 114" stroke-width="6"/></g>' +
    '<circle cx="221" cy="62" r="2" fill="#1C1C1C"/>' +
    '<circle cx="172" cy="114" r="13" fill="none" stroke="#fff" stroke-width="2"/><circle cx="172" cy="114" r="5" fill="none" stroke="#fff" stroke-width="2"/>');
};
function baum(x, y, s) {
  return '<g transform="translate(' + x + " " + y + ") scale(" + s + ')"><rect x="-4" y="-14" width="8" height="24" fill="#7A5230"/>' +
    '<path class="z-baum" d="M0 -84 26 -36H12L30 -10H-30L-12 -36H-26Z"/></g>';
}

/* ---------- Bögen von der Seite, das Ziel ist rechts ---------- */

/* oben = Pfad des oberen Wurfarms; unten wird er an der Mitte (y = 150) gespiegelt */
function bogen(oben, klasse, dicke) {
  var arm = '<path class="' + klasse + '" fill="none" stroke-width="' + dicke + '" d="' + oben + '"/>';
  return arm + '<g transform="matrix(1 0 0 -1 0 300)">' + arm + "</g>";
}
function sehne(punkte) { return '<path class="z-sehne" d="' + punkte + '"/>'; }
function griff(x, y1, y2, klasse) { return '<path class="' + (klasse || "z-griff") + '" stroke-width="13" d="M' + x + " " + y1 + "V" + y2 + '"/>'; }

ZEICHNUNG.langbogen = function () {
  return svgBild(300, 300, sehne("M128 14V286") + bogen("M126 12Q168 80 168 152", "z-bogen", 8) + griff(168, 134, 166));
};
ZEICHNUNG.recurve = function () {
  return svgBild(300, 300, sehne("M130 44V256") +
    bogen("M172 116Q168 74 138 50Q124 36 136 20L146 14", "z-bogen", 7) + griff(174, 112, 188, "z-bogen") + griff(172, 138, 168));
};
ZEICHNUNG.olympisch = function () {
  return svgBild(300, 300, sehne("M90 44V256") +
    bogen("M134 108Q130 72 98 50Q84 36 96 20L106 14", "z-karbon", 7) +
    '<path class="z-metall" stroke-width="10" d="M134 104Q152 124 134 148V194"/>' + griff(133, 148, 172) +
    '<path class="z-karbon" stroke-width="5" d="M138 182H282"/><path class="z-karbon" stroke-width="9" d="M272 182H286"/>' +  // Mittelstabilisator
    '<path class="z-karbon" stroke-width="4" d="M138 182 84 204"/><path class="z-karbon" stroke-width="9" d="M92 201 82 205"/>' + // Seitenstabilisator
    '<path class="z-karbon" stroke-width="3" d="M142 116H182M182 98V140"/><circle cx="182" cy="126" r="7" fill="none" class="z-visier"/>');
};
ZEICHNUNG.compound = function () {
  return svgBild(300, 300,
    sehne("M118 70V230M126 62 136 236M136 64 126 238") +
    bogen("M172 112Q170 84 134 64", "z-karbon", 10) +
    '<path class="z-metall" stroke-width="13" d="M172 108Q196 128 176 150V192"/>' + griff(176, 148, 174) +
    '<g class="z-rolle"><circle cx="130" cy="64" r="15"/><circle cx="130" cy="236" r="15"/></g>' +
    '<circle cx="130" cy="64" r="3" fill="#fff"/><circle cx="130" cy="236" r="3" fill="#fff"/>');
};
ZEICHNUNG.reiterbogen = function () {
  return svgBild(300, 300, sehne("M122 82V218") +
    bogen("M160 146Q182 108 140 92L122 82 118 62", "z-bogen", 8) + griff(161, 138, 162));
};
ZEICHNUNG.primitivbogen = function () {
  return svgBild(300, 300, sehne("M126 16V284") +
    '<path class="z-ast" fill="none" stroke-width="10" d="M124 14Q150 50 153 78Q164 108 164 132Q170 156 161 180Q160 214 148 234Q142 262 124 286"/>' +
    '<circle class="z-astloch" cx="154" cy="84" r="4"/><circle class="z-astloch" cx="152" cy="222" r="4"/>' +
    '<path class="z-wicklung" d="M158 136 174 140M158 143 174 147M158 150 174 154M157 157 173 161"/>');
};
ZEICHNUNG.takedown = function () {
  var arm = '<path class="z-bogen" fill="none" stroke-width="8" d="M0 0Q-6 -46 -36 -70Q-50 -84 -38 -98"/>';
  return svgBild(300, 200,
    '<g transform="translate(110 150)">' + arm + '</g><g transform="translate(246 150)">' + arm + "</g>" +
    '<path class="z-holz-linie" stroke-width="14" d="M150 40Q166 74 148 100V160"/>' + griff(148, 96, 128));
};
ZEICHNUNG.beschriftung = function () {
  return svgBild(300, 110,
    '<path class="z-holz" d="M0 26Q150 12 300 34V92Q150 74 0 84Z"/>' +
    '<text class="z-schrift" x="150" y="50" text-anchor="middle" transform="rotate(2 150 50)">60"</text>' +
    '<text class="z-schrift" x="150" y="70" text-anchor="middle" transform="rotate(2 150 70)">35# @ 28"</text>');
};

/* ---------- Recurvebogen mit allen Teilen (für Hotspots und "Bild beschriften") ---------- */

ZEICHNUNG.recurveTeile = function () {
  var armOben = "M200 160Q196 96 118 58Q88 44 104 22L114 14";
  var armUnten = "M200 360Q196 424 118 462Q88 476 104 498L114 506";
  return '<svg class="zeichnung" viewBox="0 0 360 520" aria-hidden="true">' +
    // Sehne mit Mittelwicklung und Nockpunkt
    '<path data-teil="sehne" class="z-sehne" d="M99 48V472"/>' +
    '<path data-teil="mittelwicklung" class="z-mittelwicklung" d="M99 216V296"/>' +
    // Wurfarme und Tips
    '<path data-teil="wurfarm" class="z-karbon" fill="none" stroke-width="9" d="' + armOben + '"/>' +
    '<path data-teil="wurfarm" class="z-karbon" fill="none" stroke-width="9" d="' + armUnten + '"/>' +
    '<path data-teil="tip" class="z-tip" fill="none" stroke-width="10" d="M97 42Q95 32 104 22L114 14"/>' +
    '<path data-teil="tip" class="z-tip" fill="none" stroke-width="10" d="M97 478Q95 488 104 498L114 506"/>' +
    // Stabilisatoren
    '<path data-teil="stabilisator" class="z-karbon" stroke-width="6" d="M206 322H336"/><path data-teil="stabilisator" class="z-karbon" stroke-width="12" d="M330 322H346"/>' +
    '<path data-teil="seitenstabilisator" class="z-karbon" stroke-width="5" d="M206 322 136 352"/><path data-teil="seitenstabilisator" class="z-karbon" stroke-width="11" d="M142 349 132 354"/>' +
    // Visier
    '<path data-teil="visier" class="z-karbon" stroke-width="4" d="M212 178H262M262 156V226"/><circle data-teil="visier" class="z-visier" cx="262" cy="204" r="8"/>' +
    // Mittelteil, Schussfenster, Griff
    '<path data-teil="mittelteil" class="z-metall" fill="none" stroke-width="16" d="M200 152Q202 172 212 184M200 262V312L200 368"/>' +
    '<path data-teil="schussfenster" class="z-metall" fill="none" stroke-width="11" d="M212 184Q222 220 214 262H200"/>' +
    '<path data-teil="griff" class="z-griff" fill="none" stroke-width="18" d="M194 272Q186 288 194 308"/>' +
    // Pfeil, Auflage, Button, Klicker
    '<path data-teil="pfeil" class="z-pfeil" d="M99 247H246"/><path data-teil="pfeil" class="z-pfeilspitze" d="M244 243 256 247 244 251Z"/>' +
    '<path data-teil="pfeil" class="z-feder" d="M106 247 112 239H128L132 247Z"/>' +
    '<path data-teil="auflage" class="z-auflage" d="M213 260 206 251H198"/>' +
    '<circle data-teil="button" class="z-button" cx="212" cy="241" r="4"/>' +
    '<path data-teil="klicker" class="z-klicker" d="M221 216 232 254"/>' +
    '<circle data-teil="nockpunkt" class="z-nockpunkt" cx="99" cy="247" r="4.5"/></svg>';
};

/* ---------- Schütze ---------- */

/* Punkt zwischen a und b, t von 0 bis 1 */
function zwischen(a, b, t) { return a + (b - a) * t; }

/* Arm mit Ellbogen: Schulter → Hand. knick = wohin der Ellbogen zeigt (1 oder -1) */
function arm(sx, sy, hx, hy, knick) {
  var dx = hx - sx, dy = hy - sy, weite = Math.max(1, Math.hypot(dx, dy)), laenge = 45; // Länge von Ober- und Unterarm
  var seite = Math.sqrt(Math.max(0, laenge * laenge - weite * weite / 4)) * knick;
  var ex = (sx + hx) / 2 - dy / weite * seite, ey = (sy + hy) / 2 + dx / weite * seite;
  return '<path class="z-arm" d="M' + sx + " " + sy + "L" + ex + " " + ey + "L" + hx + " " + hy + '"/>';
}

/*
  Haltungen im Schussablauf, Schritt 1 bis 8.
  bogen: Bogenhand x, y und Drehung des Bogens in Grad
  hand:  Zughand x, y (hält ab Schritt 2 die Sehne, solange "sehne" true ist), ellbogen: der Arm dazu
  blick: 0 = nach vorn, 1 = zum Ziel
  pfeil: 0 = kein Pfeil, 1 = Pfeil liegt auf
*/
var HALTUNGEN = [
  { bogen: [208, 186, 62], hand: [122, 186], ellbogen: [124, 150], sehne: false, blick: 0, pfeil: 0 },
  { bogen: [226, 172, 24], hand: [203, 165], ellbogen: [160, 160], sehne: true,  blick: 0, pfeil: 1 },
  { bogen: [226, 172, 24], hand: [203, 165], ellbogen: [160, 160], sehne: true,  blick: 1, pfeil: 1 },
  { bogen: [240, 158, 14], hand: [204, 152], ellbogen: [156, 148], sehne: true,  blick: 1, pfeil: 1 },
  { bogen: [262, 102, 0],  hand: [212, 102], ellbogen: [146, 96],  sehne: true,  blick: 1, pfeil: 1 },
  { bogen: [264, 98, 0],   hand: [186, 97],  ellbogen: [122, 92],  sehne: true,  blick: 1, pfeil: 1 },
  { bogen: [264, 98, 0],   hand: [172, 98],  ellbogen: [112, 94],  sehne: false, blick: 1, pfeil: 0 },
  { bogen: [264, 98, 0],   hand: [158, 102], ellbogen: [106, 100], sehne: false, blick: 1, pfeil: 0 }
];

/* Bogen in der Hand: h = Haltung. Die Sehne läuft über die Zughand oder ist gerade. */
function bogenInHand(h) {
  var x = h.bogen[0], y = h.bogen[1], winkel = h.bogen[2] * Math.PI / 180;
  var dreh = function (px, py) { return [x + px * Math.cos(winkel) - py * Math.sin(winkel), y + px * Math.sin(winkel) + py * Math.cos(winkel)]; };
  var zug = h.sehne ? Math.max(0, Math.hypot(x - h.hand[0], y - h.hand[1]) - 24) : 0;   // wie weit die Sehne gezogen ist
  var oben = dreh(-24 - zug * .16, -74 + zug * .1), unten = dreh(-24 - zug * .16, 74 - zug * .1);
  var knieOben = dreh(8, -50), knieUnten = dreh(8, 50), mitte = dreh(0, 0);
  var pfad = "M" + oben + "Q" + knieOben + " " + dreh(2, -16) + "L" + dreh(2, 16) + "Q" + knieUnten + " " + unten;
  return '<path class="z-bogen" fill="none" stroke-width="6" d="' + pfad + '"/>' +
    '<path class="z-sehne" d="M' + oben + (h.sehne ? "L" + h.hand : "") + "L" + unten + '"/>' +
    (h.pfeil ? '<path class="z-pfeil" d="M' + h.hand + "L" + verlaengert(h.hand, mitte, 92) + '"/>' : "");
}
/* Punkt auf der Linie von a durch b, "laenge" von a entfernt */
function verlaengert(a, b, laenge) {
  var weite = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [a[0] + (b[0] - a[0]) / weite * laenge, a[1] + (b[1] - a[1]) / weite * laenge];
}

/* Person mit Bogen. h = Haltung */
function schuetze(h) {
  var kopfX = 168, blick = h.blick;
  return '<path class="z-bein" d="M160 186 138 276M172 186 194 276"/>' +
    '<path class="z-rumpf" d="M150 116H180L176 188H156Z"/>' +
    '<circle class="z-kopf" cx="' + kopfX + '" cy="82" r="18"/>' +
    '<path class="z-gesicht" d="M' + zwischen(kopfX, kopfX + 16, blick) + " 80L" + zwischen(kopfX, kopfX + 22, blick) + ' 84"/>' +
    bogenInHand(h) +
    '<path class="z-arm" d="M154 120L' + h.ellbogen + "L" + h.hand + '"/>' +
    arm(178, 118, h.bogen[0], h.bogen[1], h.bogen[2] > 40 ? -1 : 1);
}

function standplatz(zielX) {
  return '<rect class="z-wiese" y="272" width="400" height="28"/><path class="z-schiesslinie" d="M166 280V296"/>' +
    '<path class="z-stange" d="M' + (zielX + 4) + " 130 " + (zielX + 14) + ' 276"/>' +
    '<rect class="z-holz" x="' + zielX + '" y="50" width="14" height="96"/>' +                               // Scheibe von der Seite
    '<rect x="' + (zielX - 4) + '" y="62" width="4" height="72" fill="#1F5FA8"/><rect x="' + (zielX - 4) + '" y="78" width="4" height="40" fill="#C62828"/>' +
    '<rect x="' + (zielX - 4) + '" y="90" width="4" height="16" fill="#F5C518"/>';
}

/*
  Ein Bild aus dem Schussablauf. schritt = 0 bis 7, Zwischenwerte ergeben die Bewegung (z. B. 4.5).
  Nach dem Lösen (ab Schritt 7) fliegt der Pfeil ins Ziel.
*/
ZEICHNUNG.schussablauf = function (schritt) {
  var nr = Math.min(7, Math.floor(schritt)), t = Math.min(7, schritt) - nr;
  var a = HALTUNGEN[nr], b = HALTUNGEN[Math.min(7, nr + 1)];
  var misch = function (x, y) { return x.map(function (wert, i) { return zwischen(wert, y[i], t); }); };
  // Sehne loslassen geht schnell, Sehne greifen passiert erst am Ende der Bewegung
  var h = {
    bogen: misch(a.bogen, b.bogen), hand: misch(a.hand, b.hand), ellbogen: misch(a.ellbogen, b.ellbogen), blick: zwischen(a.blick, b.blick, t),
    sehne: a.sehne && !b.sehne ? t < .15 : a.sehne || t > .9,
    pfeil: a.pfeil && !b.pfeil ? t < .15 : a.pfeil || t > .9
  };
  var flug = nr >= 6 ? 1 : (nr === 5 && t >= .15 ? (t - .15) / .85 : 0);
  var spitze = zwischen(278, 372, flug);
  return svgBild(400, 300, standplatz(372) + schuetze(h) +
    (flug ? '<path class="z-pfeil" d="M' + (spitze - 92) + " 98H" + spitze + '"/>' : ""));
};
HALTUNGEN.forEach(function (h, i) {
  ZEICHNUNG["schritt" + (i + 1)] = function () { return ZEICHNUNG.schussablauf(i); };
});

/* Voller Auszug mit Beschriftung (Lektion Fachbegriffe) */
ZEICHNUNG.vollauszug = function () {
  var wort = function (x, y, text, linie) {
    return '<path class="z-hinweislinie" d="' + linie + '"/><text class="z-wort" x="' + x + '" y="' + y + '">' + text + "</text>";
  };
  return svgBild(360, 270, schuetze(HALTUNGEN[5]) +
    wort(272, 160, "Bogenhand", "M266 104 296 146") + wort(20, 60, "Zughand", "M88 62 180 94") +
    wort(200, 24, "Ankerpunkt", "M222 30 190 90") + wort(20, 168, "Nockpunkt", "M104 160 182 101"));
};

/* ---------- Bilder für "Finde den Fehler" (Lektion Sicherer Umgang) ---------- */

function stehend(x, y, s) {
  return '<g transform="translate(' + x + " " + y + ") scale(" + s + ')"><circle class="z-kopf" cx="0" cy="-104" r="13"/>' +
    '<path class="z-rumpf" d="M-12 -84H12L9 -38H-9Z"/><path class="z-arm" d="M-13 -80-18 -46M13 -80 18 -46"/><path class="z-bein" d="M-5 -36-8 0M5 -36 8 0"/></g>';
}
function flaeche(teil, x, y, b, h) { return '<rect data-teil="' + teil + '" class="z-tippflaeche" x="' + x + '" y="' + y + '" width="' + b + '" height="' + h + '"/>'; }

ZEICHNUNG.fehlerRichtung = function () {
  return svgBild(400, 300,
    '<rect class="z-wiese" y="272" width="400" height="28"/><path class="z-stange" d="M34 130 22 276M66 130 78 276"/>' + ringscheibe(50, 110, 42) +
    stehend(346, 278, 1.25) + stehend(384, 274, 1.1) + schuetze(HALTUNGEN[5]) +
    flaeche("scheibe", 0, 60, 108, 220) + flaeche("personen", 312, 120, 88, 165) + flaeche("bogen", 192, 20, 104, 156));
};
ZEICHNUNG.fehlerZiehen = function () {
  return svgBild(400, 300,
    '<rect class="z-wiese" y="272" width="400" height="28"/><path class="z-stange" d="M280 60 240 280M280 60 326 280"/>' + ringscheibe(280, 130, 78) +
    '<path class="z-pfeil" d="M312 150 352 172M250 96 214 70"/>' +
    // Person von hinten, genau vor der Scheibe
    '<g><path class="z-bein" d="M270 226 264 282M290 226 296 282"/><path class="z-rumpf" d="M260 146H300L295 230H265Z"/>' +
    '<circle class="z-kopf" cx="280" cy="120" r="18"/><path class="z-arm" d="M262 152 240 122 222 78M298 152 312 190 300 214"/></g>' +
    flaeche("scheibe", 196, 44, 168, 236) + flaeche("person", 244, 98, 74, 190));
};
ZEICHNUNG.fehlerGehen = function () {
  var h = { bogen: [208, 160, 14], hand: [184, 154], sehne: true, blick: 1, pfeil: 1 };
  return svgBild(400, 300,
    '<rect class="z-wiese" y="272" width="400" height="28"/><path class="z-schiesslinie" stroke-width="6" d="M340 274V298"/>' +
    '<text class="z-wort" x="340" y="262" text-anchor="middle">Schießlinie</text>' +
    '<path class="z-bein" d="M124 188 152 232 170 276M116 188 100 234 70 262"/><path class="z-rumpf" d="M104 118H134L130 190H110Z"/>' +
    '<circle class="z-kopf" cx="122" cy="84" r="18"/><path class="z-gesicht" d="M138 82 144 86"/>' + arm(110, 120, 184, 154, -1) + bogenInHand(h) + arm(132, 120, 208, 160, -1) +
    '<path class="z-hinweislinie" d="M246 236H292M284 229 292 236 284 243"/>' +
    flaeche("person", 60, 62, 112, 218) + flaeche("linie", 296, 240, 90, 60) + flaeche("bogen", 164, 78, 128, 156));
};
ZEICHNUNG.fehlerKoecher = function () {
  var pfeil = function (x, dreh, teil, kaputt) {
    return '<g transform="translate(' + x + " 200) rotate(" + dreh + ')">' +
      (kaputt
        ? '<path class="z-schaft" d="M0 0V-62M4 -86V-150"/><path class="z-splitter" d="M0 -56 -10 -76M0 -56 0 -80M0 -56 9 -70M4 -92 -7 -74M4 -92 14 -70M4 -92 6 -72"/>'
        : '<path class="z-schaft" d="M0 0V-150"/>') +
      '<path class="z-feder" d="M' + (kaputt ? 4 : 0) + " -108 " + (kaputt ? 16 : 12) + " -118V-140L" + (kaputt ? 4 : 0) + " -146L" + (kaputt ? -8 : -12) + ' -140V-118Z"/>' +
      '<rect data-teil="' + teil + '" class="z-tippflaeche" x="-20" y="-156" width="40" height="140"/></g>';
  };
  return svgBild(240, 270, '<g transform="translate(-80 -24)">' + pfeil(168, -14, "pfeile") + pfeil(232, 14, "pfeile") + pfeil(200, 0, "splitter", true) +
    '<path data-teil="koecher" class="z-koecher" d="M146 176H254L242 288H158Z"/><path class="z-koecherrand" d="M142 176H258"/></g>');
};

/* ---------- Schießplatz von oben (Lektion Verhalten) ---------- */

ZEICHNUNG.schiessplatz = function () {
  var scheiben = [60, 150, 240].map(function (x) {
    return '<rect class="z-holz" x="' + (x - 22) + '" y="22" width="44" height="10"/><rect x="' + (x - 16) + '" y="32" width="32" height="4" fill="#C62828"/>';
  }).join("");
  var leute = function (y, liste) { return liste.map(function (x) { return '<circle class="z-kopf" cx="' + x + '" cy="' + y + '" r="8"/>'; }).join(""); };
  return '<svg class="zeichnung" viewBox="-36 0 372 270" aria-hidden="true">' +
    '<rect class="z-wiese" x="-36" width="372" height="270"/>' + scheiben +
    '<path class="z-schiesslinie" stroke-width="4" d="M16 170H284"/>' + leute(170, [60, 150, 240]) + leute(238, [40, 72, 104]) +
    '<path class="z-hinweislinie" d="M60 156V48M150 156V48M240 156V48" stroke-dasharray="4 6"/>' +
    '<text class="z-wort" x="150" y="16" text-anchor="middle">Scheiben</text>' +
    '<text class="z-wort" x="150" y="200" text-anchor="middle">Schießlinie</text>' +
    '<text class="z-wort" x="124" y="243">Wartebereich</text></svg>';
};
