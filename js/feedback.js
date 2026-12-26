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

  return {
    richtig: function () { ton([660, 880]); vibriere(40); },
    falsch: function () { ton([300, 220]); vibriere([60, 60, 60]); },
    aufnehmen: function () { vibriere(15); },   // Karte aufgenommen oder abgelegt
    vorbei: function () { vibriere(8); }        // Karte hat den Platz mit einer anderen getauscht
  };
})();
