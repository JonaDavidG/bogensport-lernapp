/*
  Speicher: Lernstand und Einstellungen im Browser (localStorage)
  ----------------------------------------------------------------
  Es gibt keine Anmeldung und keinen Server. Alles bleibt auf dem Gerät.
  Gespeichert wird ein einziges Objekt unter dem Schlüssel SCHLUESSEL:
    fortschritt  { lektions-id: Anzahl erledigter Abschnitte }
    ton          true/false
    vibration    true/false
    modus        "hell" oder "dunkel"
    anleitungGesehen  true, sobald jemand die Installationsanleitung mit "Im Browser weitermachen" geschlossen hat
    onboardingGesehen true, sobald das Onboarding beendet oder übersprungen wurde
    checkliste   { antworten, zubehoer, haken, fertig } der Checkliste Bogenkauf (fehlt, solange sie niemand ausgefüllt hat)
*/
var Speicher = (function () {
  var SCHLUESSEL = "bogensport-lernapp";
  var STANDARD = { fortschritt: {}, ton: true, vibration: true, modus: "hell" };
  var daten = laden();

  function laden() {
    try {
      var gespeichert = JSON.parse(localStorage.getItem(SCHLUESSEL));
      return Object.assign({}, STANDARD, gespeichert || {});
    } catch (e) {
      // localStorage gesperrt (z. B. privater Modus): App läuft trotzdem, merkt sich aber nichts
      return Object.assign({}, STANDARD);
    }
  }

  function sichern() {
    try { localStorage.setItem(SCHLUESSEL, JSON.stringify(daten)); } catch (e) { /* siehe oben */ }
  }

  return {
    /* Anzahl erledigter Abschnitte einer Lektion */
    erledigt: function (lektionId) { return daten.fortschritt[lektionId] || 0; },

    /* Abschnitt als erledigt merken; der Wert wird nie kleiner */
    abschnittErledigt: function (lektionId, anzahl) {
      if (anzahl > (daten.fortschritt[lektionId] || 0)) {
        daten.fortschritt[lektionId] = anzahl;
        sichern();
      }
    },

    einstellung: function (name) { return daten[name]; },
    setzeEinstellung: function (name, wert) { daten[name] = wert; sichern(); },

    /* Einstellungen > Fortschritt zurücksetzen */
    fortschrittLoeschen: function () { daten.fortschritt = {}; sichern(); }
  };
})();
