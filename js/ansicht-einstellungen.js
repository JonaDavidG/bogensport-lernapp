/*
  Ansicht: Einstellungen (Zahnrad oben rechts)
  --------------------------------------------
  Ton, Vibration, dunkler Modus, Informationen und "Fortschritt zurücksetzen"
  (mit Sicherheitsabfrage). Alles wird sofort im Browser gespeichert.
*/
var AnsichtEinstellungen = (function () {

  var QUELLEN = [
    "Forsch, H. & Alles, F.: Bogenschießen einfach anfangen",
    "World Archery (2015): Coaching Manual, Entry Level",
    "Deutscher Schützenbund: Sportordnung, Stand 01.01.2027"
  ];

  function zeige() {
    var ton = Speicher.einstellung("ton");
    var vib = Speicher.einstellung("vibration");
    var dunkel = Speicher.einstellung("modus") === "dunkel";

    App.setzeKopf(true);
    App.setzeFuss("");
    App.inhalt.classList.add("grosser-text");   // gleiche Schriftgröße wie in den Lektionen (Wunsch J, 26.12.2026)
    App.inhalt.innerHTML = App.titel("Einstellungen") +
      "<h2>Rückmeldung bei Übungen</h2>" +
      '<div class="gruppe">' +
        schalter("ton", "Ton", "Ton bei richtigen und falschen Antworten", ton) +
        schalter("vibration", "Vibration", "Nur auf Android-Geräten", vib) +
      "</div>" +
      "<h2>Darstellung</h2>" +
      '<div class="gruppe">' + schalter("modus", "Dunkler Modus", "Dunkle Farben, angenehm bei wenig Licht", dunkel) + "</div>" +
      "<h2>Informationen</h2>" +
      '<div class="gruppe">' +
        (AnsichtInstallieren.istInstalliert() ? "" : '<a class="eintrag" href="#installieren"><span class="txt">Als App auf das Handy holen</span>' + ICON.rechts + "</a>") +
        '<a class="eintrag" href="#onboarding/1"><span class="txt">Einführung ansehen</span>' + ICON.rechts + "</a>" +
        klappe("ueber", "Über diese App", "<p>Diese App entsteht im Rahmen einer Bachelorarbeit an der Technischen Hochschule Ulm. Sie hilft dir beim Einstieg in den Bogensport. Dein Lernstand bleibt nur auf deinem Gerät gespeichert.</p>") +
        klappe("quellen", "Quellen", '<ul class="aufzaehlung">' + QUELLEN.map(function (q) { return "<li>" + q + "</li>"; }).join("") + "</ul>") +
        klappe("impressum", "Impressum und Datenschutz", "<p>Die App speichert keine persönlichen Daten auf einem Server. Name und Kontakt der verantwortlichen Person folgen.</p>") +
      "</div>" +
      "<h2>Lernstand</h2>" +
      '<div class="gruppe"><button class="eintrag rot" id="zuruecksetzen">' + ICON.zuruecksetzen +
        '<span class="txt"><b>Fortschritt zurücksetzen</b><span class="unter">Alle Zielscheiben werden geleert.</span></span></button></div>';

    App.inhalt.querySelectorAll("[data-schalter]").forEach(function (k) {
      k.addEventListener("click", function () {
        var name = k.dataset.schalter;
        var an = k.getAttribute("aria-checked") !== "true"; // neuer Zustand
        if (name === "modus") {
          Speicher.setzeEinstellung("modus", an ? "dunkel" : "hell");
          document.documentElement.dataset.modus = an ? "dunkel" : "hell";
        } else {
          Speicher.setzeEinstellung(name, an);
        }
        schalteUm(k, name, an);
      });
    });
    App.inhalt.querySelectorAll("[data-klappe]").forEach(function (k) {
      k.addEventListener("click", function () {
        App.offeneKlappen["e-" + k.dataset.klappe] = !App.offeneKlappen["e-" + k.dataset.klappe];
        neuZeichnen();
      });
    });
    document.getElementById("zuruecksetzen").addEventListener("click", dialog);
  }

  function neuZeichnen() { var s = App.inhalt.scrollTop; zeige(); App.inhalt.scrollTop = s; }

  /* Symbol vor dem Schalter, passend zum Zustand */
  function symbol(name, an) {
    if (name === "ton") return an ? ICON.tonAn : ICON.tonAus;
    if (name === "vibration") return an ? ICON.vibration : ICON.vibrationAus;
    return an ? ICON.mond : ICON.sonne;
  }

  function schalter(name, titel, unter, an) {
    return '<div class="eintrag"><span class="symbol-platz">' + symbol(name, an) + "</span>" +
      '<span class="txt">' + titel + '<span class="unter">' + unter + "</span></span>" +
      '<button class="schalter" role="switch" aria-checked="' + an + '" aria-label="' + titel + '" data-schalter="' + name + '">' +
      '<span class="bahn"><span class="griff"></span></span></button></div>';
  }

  /*
    Schalter umlegen (nach dem Vorbild von iOS, Wunsch J, 23.12.2026):
    Der Griff hebt sich ab und wird durchsichtig wie Glas, gleitet hinüber und setzt sich wieder.
    Die Ansicht wird dafür nicht neu gezeichnet, sonst gäbe es keine Bewegung.
  */
  function schalteUm(knopf, name, an) {
    var griff = knopf.querySelector(".griff");
    var vorher = getComputedStyle(griff).transform; // auch mitten in einer Bewegung richtig

    knopf.setAttribute("aria-checked", an);
    knopf.parentNode.querySelector(".symbol-platz").innerHTML = symbol(name, an);

    if (!griff.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    griff.getAnimations().forEach(function (a) { a.cancel(); });
    var ziel = an ? 20 : 0; // Weg des Griffs in Pixeln, wie in css/app.css
    var glas = "rgba(255, 255, 255, .45)";
    griff.animate([
      { transform: vorher === "none" ? "translateX(0)" : vorher },
      { transform: "translateX(" + (an ? 8 : 12) + "px) scale(1.35, 1.4)", backgroundColor: glas, offset: 0.3 },
      { transform: "translateX(" + ziel + "px) scale(1.35, 1.4)", backgroundColor: glas, offset: 0.65 },
      { transform: "translateX(" + ziel + "px) scale(1)" }
    ], { duration: 450, easing: "ease-in-out" });
  }

  function klappe(id, titel, inhalt) {
    var offen = !!App.offeneKlappen["e-" + id];
    return '<button class="eintrag" data-klappe="' + id + '" aria-expanded="' + offen + '"><span class="txt">' + titel + "</span>" +
      '<span style="transition:transform .2s;' + (offen ? "transform:rotate(180deg)" : "") + '">' + ICON.runter + "</span></button>" +
      (offen ? '<div class="aufgeklappt">' + inhalt + "</div>" : "");
  }

  /* Sicherheitsabfrage vor dem Zurücksetzen */
  function dialog() {
    var d = document.createElement("div");
    d.className = "dialog grosser-text";
    d.setAttribute("role", "dialog");
    d.setAttribute("aria-modal", "true");
    d.setAttribute("aria-labelledby", "dialog-titel");
    d.innerHTML = '<div class="box"><h2 id="dialog-titel">Fortschritt zurücksetzen?</h2>' +
      "<p>Alle Zielscheiben werden geleert. Das kannst du nicht rückgängig machen.</p>" +
      '<div class="knoepfe"><button class="knopf warnung" id="ja">Zurücksetzen</button>' +
      '<button class="knopf sekundaer" id="nein">Abbrechen</button></div></div>';
    App.rahmen.appendChild(d);
    var schliessen = function () { d.remove(); document.removeEventListener("keydown", esc); document.getElementById("zuruecksetzen").focus(); };
    var esc = function (e) {
      if (e.key === "Escape") schliessen();
      // Fokus bleibt im Dialog (Tab springt zwischen den beiden Knöpfen)
      if (e.key === "Tab") {
        var ja = d.querySelector("#ja"), nein = d.querySelector("#nein");
        if (e.shiftKey && document.activeElement === ja) { e.preventDefault(); nein.focus(); }
        else if (!e.shiftKey && document.activeElement === nein) { e.preventDefault(); ja.focus(); }
      }
    };
    document.addEventListener("keydown", esc);
    d.querySelector("#nein").addEventListener("click", schliessen);
    d.querySelector("#ja").addEventListener("click", function () {
      Speicher.fortschrittLoeschen();
      App.auswahl = LEKTIONEN[0].id;
      schliessen();
    });
    d.querySelector("#nein").focus();
  }

  return { zeige: zeige };
})();
