/*
  Rückmeldung bei Übungen: Ton und Vibration
  -------------------------------------------
  Beides lässt sich in den Einstellungen abschalten.
  - Ton: wird im Browser erzeugt (Web Audio), keine Tondateien nötig.
  - Vibration: Vibration-API. Funktioniert auf Android, NICHT auf dem iPhone (Safari unterstützt sie nicht).
  Farbe, Symbol und Text zeigen das Ergebnis immer zusätzlich an (G-06).
*/
var Feedback = (function () {
  var audio = null;

  function ton(frequenzen) {
    if (!Speicher.einstellung("ton")) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      var start = audio.currentTime;
      frequenzen.forEach(function (f, i) {
        var osz = audio.createOscillator();
        var laut = audio.createGain();
        osz.type = "sine";
        osz.frequency.value = f;
        laut.gain.setValueAtTime(0.0001, start + i * 0.12);
        laut.gain.exponentialRampToValueAtTime(0.2, start + i * 0.12 + 0.02);
        laut.gain.exponentialRampToValueAtTime(0.0001, start + i * 0.12 + 0.18);
        osz.connect(laut).connect(audio.destination);
        osz.start(start + i * 0.12);
        osz.stop(start + i * 0.12 + 0.2);
      });
    } catch (e) { /* kein Ton möglich */ }
  }

  function vibriere(muster) {
    if (Speicher.einstellung("vibration") && navigator.vibrate) navigator.vibrate(muster);
  }

  /* Pfiffsignale zum Anhören (Lektion Verhalten). Läuft auch bei "Ton aus", weil man sie selbst antippt. */
  function pfiffe(anzahl) {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      var dauer = anzahl > 3 ? 0.18 : 0.45, pause = anzahl > 3 ? 0.1 : 0.3;   // Gefahr: viele kurze Pfiffe
      for (var i = 0; i < anzahl; i++) {
        var start = audio.currentTime + 0.05 + i * (dauer + pause);
        var osz = audio.createOscillator(), triller = audio.createOscillator(), hub = audio.createGain(), laut = audio.createGain();
        osz.type = "triangle";
        osz.frequency.value = 2600;
        triller.frequency.value = 32;         // schnelles Schwanken wie bei einer Trillerpfeife
        hub.gain.value = 140;
        triller.connect(hub).connect(osz.frequency);
        laut.gain.setValueAtTime(0.0001, start);
        laut.gain.exponentialRampToValueAtTime(0.25, start + 0.03);
        laut.gain.setValueAtTime(0.25, start + dauer - 0.05);
        laut.gain.exponentialRampToValueAtTime(0.0001, start + dauer);
        osz.connect(laut).connect(audio.destination);
        [osz, triller].forEach(function (o) { o.start(start); o.stop(start + dauer); });
      }
    } catch (e) { /* kein Ton möglich */ }
  }

  return {
    pfiffe: pfiffe,
    richtig: function () { ton([660, 880]); vibriere(40); },
    falsch: function () { ton([300, 220]); vibriere([60, 60, 60]); }
  };
})();
