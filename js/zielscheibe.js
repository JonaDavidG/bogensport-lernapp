/*
  Fortschritts-Zielscheibe
  ------------------------
  Wie die 5-Ring-Spot-Auflage: von außen nach innen Blau (6), Rot (7), Rot (8), Gold (9), Gold (10).
  Jeder erledigte Abschnitt füllt einen Ring. Bei 5 von 5 steckt ein Pfeil in der Mitte.
  Farbe ist nie die einzige Information: daneben steht immer "3/5" o. Ä.
*/
var RINGFARBEN = ["#1F5FA8", "#C62828", "#C62828", "#F5C518", "#F5C518"];

/* gefuellt: 0–5 Ringe, groesse: Pixel, text: Beschriftung für Screenreader (leer = nur Deko) */
function zielscheibe(gefuellt, groesse, text) {
  var radien = [176, 140.8, 105.6, 70.4, 35.2];
  var rolle = text ? 'role="img" aria-label="' + text + '"' : 'aria-hidden="true"';
  var svg = '<svg class="scheibe" width="' + groesse + '" height="' + groesse + '" viewBox="0 0 361.5 361.37" ' + rolle + '>';
  radien.forEach(function (r, i) {
    var an = i < gefuellt;
    svg += '<circle cx="178" cy="183.37" r="' + r + '" stroke-width="4" style="fill:' +
      (an ? RINGFARBEN[i] : "var(--aus)") + ";stroke:" + (an ? "rgba(28,28,28,.45)" : "var(--aus-linie)") + '"/>';
  });
  if (gefuellt >= 5) {
    // Pfeil in der Mitte (Vorlage von J)
    svg += '<g class="treffer" style="fill:var(--pfeil)"><circle cx="178" cy="183.37" r="10.4"/>' +
      '<rect x="259.19" y="-32.53" width="14.65" height="255.05" rx="7.32" transform="translate(387.79 350.63) rotate(-135)"/>' +
      '<path d="M314.9,54.97l33.76-33.76,11.2,11.19c2.97,2.98,1.72,8.05-2.3,9.3L314.9,54.97Z"/>' +
      '<path d="M306.56,46.59l33.76-33.75-11.19-11.2c-2.98-2.97-8.05-1.72-9.3,2.3L306.56,46.59Z"/></g>';
  }
  return svg + "</svg>";
}
