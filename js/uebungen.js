/*
  Übungen in den Lektionen
  ------------------------
  Es gibt 9 Formate (Auswahl im Miro-Board) und "Fragen zum Bild" (Wunsch J, 25.12.2026). Die Inhalte stehen in js/daten-lektionen.js, hier steht nur der Ablauf.
  Uebungen.starte(feld, u) baut die Übung u in das Element "feld".

  In dieser Datei:                      In js/uebungen-spezial.js:
    Bildauswahl      Hotspot im Bild      Video steuern
    Reihenfolge      Bild beschriften     Simulation (Sehnenschatten)
    Zuordnung        Lernkarten           Checkliste (Bogenkauf)
    Fragen zum Bild

  "Bildauswahl" und "Lernkarten" nutzt im Moment keine Lektion. Sie bleiben für die Lektionen, die später dazukommen.
  Die Lernkarten bei "Wichtige Fachbegriffe" sind eigene Abschnitte (js/ansicht-lektion.js).

  Alle Übungen sind freiwillig: "Weiter" geht immer. Falsche Antworten kosten nichts.
  Ergebnis immer mit Farbe, Symbol und Text (G-06), dazu Ton und Vibration (js/feedback.js).
*/
var Uebungen = (function () {

  var FORMATE = {};   // Name des Formats → Funktion(feld, u)

  function starte(feld, u) {
    FORMATE[u.art](feld, u);
  }

  /* ---------- Bausteine, die mehrere Übungen nutzen ---------- */

  /* Rückmeldung unter der Übung. richtig: true, false oder null (nur Hinweis, ohne Ton) */
  function melde(feld, richtig, text) {
    var m = feld.querySelector(".meldung");
    m.className = "meldung " + (richtig === null ? "hinweis" : richtig ? "richtig" : "falsch");
    m.innerHTML = (richtig === null ? ICON.info : richtig ? ICON.richtig : ICON.falsch) + "<span>" + text + "</span>";
    if (richtig === true) Feedback.richtig();
    if (richtig === false) Feedback.falsch();
    zeigeGanz(m);
  }
  /*
    Falsche Antwort: klar sagen, dass es falsch war, dann motivieren. Keine Tipps (Wunsch J, 26.12.2026, gilt für alle Übungen).
    Die Sätze wechseln sich ab. davor: optional ein kurzer Satz, z. B. was gerade angetippt wurde.
  */
  var MUTMACHER = [
    "Leider ist das nicht richtig. Probier es gleich noch einmal!",
    "Fast! Das ist noch nicht richtig. Bleib dran!",
    "Das stimmt leider nicht. Versuch es noch einmal, du schaffst das!",
    "Das ist leider falsch. Kein Problem, aus Fehlern lernst du!"
  ];
  var mutNr = 0;
  function ermutige(feld, davor) {
    melde(feld, false, (davor ? davor + " " : "") + MUTMACHER[mutNr]);
    mutNr = (mutNr + 1) % MUTMACHER.length;
  }
  /* Nur die letzte Antwort bleibt markiert: frühere falsche Antworten werden wieder blass blau */
  function entferneFalsch(feld) {
    feld.querySelectorAll(".ist-falsch").forEach(function (k) {
      k.classList.remove("ist-falsch");
      k.querySelector(".marke").innerHTML = "";
    });
  }
  function leereMeldung(feld) {
    var m = feld.querySelector(".meldung");
    m.className = "meldung";
    m.innerHTML = "";
  }
  var MELDUNG = '<div class="meldung" role="status"></div>';

  /*
    Die ganze Übung ist gelöst. Der Knopf der Übung verschwindet, und die Lektion erfährt davon:
    Dort wird "Abschließen" jetzt zum gefüllten blauen Knopf (js/ansicht-lektion.js). Weiter geht es erst, wenn man ihn antippt.
  */
  function geschafft(feld) {
    var platz = feld.querySelector(".uebung-knopf");
    if (platz) platz.innerHTML = "";
    feld.dispatchEvent(new Event("geschafft"));
  }

  /* Gefüllter blauer Knopf unter der Übung, z. B. "Nächste Frage" */
  function zeigeKnopf(feld, text, beimKlick) {
    var platz = feld.querySelector(".uebung-knopf");
    platz.innerHTML = '<button class="knopf primaer">' + text + "</button>";
    platz.firstChild.addEventListener("click", beimKlick);
    zeigeGanz(platz);
  }
  var KNOPF = '<div class="uebung-knopf"></div>';

  /* So weit scrollen, dass das Element ganz zu sehen ist (nicht beim Zuordnen, Wunsch J, 26.12.2026) */
  function zeigeGanz(element) {
    if (element.closest(".ohne-scrollen")) return;
    var ruhig = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollIntoView({ block: "nearest", behavior: ruhig ? "auto" : "smooth" });
  }

  /* Neue, zufällig gemischte Liste. Sie ist nie in der ursprünglichen Reihenfolge. */
  function gemischt(liste) {
    var neu = liste.slice();
    do {
      for (var i = neu.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var merke = neu[i]; neu[i] = neu[j]; neu[j] = merke;
      }
    } while (neu.length > 1 && neu.every(function (x, k) { return x === liste[k]; }));
    return neu;
  }

  /*
    Ein Element mit Finger oder Maus auf ein Ziel ziehen.
    ziele: CSS-Auswahl der möglichen Ziele, abgelegt(ziel): wird beim Loslassen über einem Ziel aufgerufen.
    Ein kurzes Antippen ohne Bewegung bleibt ein normaler Klick.
  */
  function ziehbar(element, ziele, abgelegt) {
    element.addEventListener("pointerdown", function (e) {
      if (element.disabled) return;
      var startX = e.clientX, startY = e.clientY, kopie = null;

      function zielUnter(x, y) {
        var el = document.elementFromPoint(x, y);   // rechnet selbst mit, wenn der Inhalt zurückgedreht ist (js/hochformat.js)
        return el && el.closest(ziele);
      }
      function markiere(ziel) {
        document.querySelectorAll(".ziel-aktiv").forEach(function (z) { z.classList.remove("ziel-aktiv"); });
        if (ziel) ziel.classList.add("ziel-aktiv");
      }
      function bewegen(e) {
        if (!kopie) {
          if (Math.hypot(e.clientX - startX, e.clientY - startY) < 8) return;
          kopie = element.cloneNode(true);              // Kopie folgt dem Finger, das Original bleibt stehen
          kopie.classList.add("zieh-kopie");
          kopie.style.width = element.offsetWidth + "px";
          kopie.style.minHeight = element.offsetHeight + "px";
          kopie.style.fontSize = getComputedStyle(element).fontSize;   // sonst wäre die Schrift außerhalb der Lektion kleiner
          document.body.appendChild(kopie);
          element.classList.add("wird-gezogen");
        }
        var p = Hochformat.punkt(e.clientX, e.clientY);   // Lage im Inhalt, auch wenn er zurückgedreht ist (js/hochformat.js)
        kopie.style.left = p.x - element.offsetWidth / 2 + "px";
        kopie.style.top = p.y - element.offsetHeight - 8 + "px"; // etwas über dem Finger, damit man das Ziel sieht
        markiere(zielUnter(e.clientX, e.clientY));
      }
      function ende(e) {
        document.removeEventListener("pointermove", bewegen);
        document.removeEventListener("pointerup", ende);
        document.removeEventListener("pointercancel", ende);
        if (!kopie) return;
        kopie.remove();
        element.classList.remove("wird-gezogen");
        markiere(null);
        // Nach dem Ziehen folgt noch ein "click". Der soll nichts mehr auslösen.
        var stopp = function (k) { k.stopPropagation(); k.preventDefault(); };
        document.addEventListener("click", stopp, { capture: true, once: true });
        setTimeout(function () { document.removeEventListener("click", stopp, true); }, 50);
        var ziel = e.type === "pointerup" && zielUnter(e.clientX, e.clientY);
        if (ziel) abgelegt(ziel);
      }
      document.addEventListener("pointermove", bewegen);
      document.addEventListener("pointerup", ende);
      document.addEventListener("pointercancel", ende);
    });
  }

  /*
    Karten einer Liste umsortieren (Wunsch J, 26.12.2026). Vorbilder: Nielsen Norman Group, "Drag-and-Drop" (2020),
    und die Gestaltungsregeln von react-beautiful-dnd (Atlassian). Daraus kommen diese Regeln:
    1. Aufnehmen: Die Karte hebt sich sofort sichtbar ab (größer, leicht schräg, Schatten, kurze Vibration).
    2. Ziehen: Sie folgt genau dem Finger. Die anderen Karten rücken schon beim Ziehen zur Seite, nichts springt.
    3. Ablegen: Sie gleitet in die Lücke und leuchtet kurz blau, damit man sieht, wo sie gelandet ist.
    Man muss die Karte kurz gedrückt halten, am Griff noch kürzer. Wer sofort wischt, scrollt (Wunsch J, 26.12.2026).
  */
  function sortierbar(liste, geaendert) {
    var HALTEN = 200;      // Millisekunden gedrückt halten, bis die Karte aufgenommen wird
    var HALTEN_GRIFF = 100; // dasselbe am Griff mit den Punkten
    var RAND = 72;         // so nah am oberen oder unteren Rand (in Pixeln) scrollt die Seite mit
    var karte = null;      // Karte, die gerade gezogen wird
    var warten = null;     // Zeitgeber beim Gedrückthalten
    var finger, start;     // Finger jetzt und beim Aufsetzen
    var ersterPlatz, ersterScroll;

    function beginn(e) {
      var zeile = e.target.closest("li");
      if (!zeile || karte || e.button > 0 || !e.isPrimary || liste.classList.contains("geloest")) return;
      finger = start = Hochformat.punkt(e.clientX, e.clientY);   // Lage im Inhalt, siehe js/hochformat.js
      document.addEventListener("pointermove", bewegen);
      document.addEventListener("pointerup", ende);
      document.addEventListener("pointercancel", ende);
      var amGriff = e.target.closest(".griff-ziehen");
      warten = setTimeout(function () { nimmAuf(zeile); }, amGriff ? HALTEN_GRIFF : HALTEN);
    }

    function nimmAuf(zeile) {
      warten = null;
      karte = zeile;
      ersterPlatz = karte.offsetTop;
      ersterScroll = App.inhalt.scrollTop;
      var r = Hochformat.rechteck(karte);
      karte.style.transformOrigin = start.x - r.left + "px " + (start.y - r.top) + "px";   // kippt um den Finger
      karte.classList.remove("landet");
      karte.classList.add("getragen");
      Feedback.aufnehmen();
      setze();
      requestAnimationFrame(scrolleAmRand);
    }

    function bewegen(e) {
      finger = Hochformat.punkt(e.clientX, e.clientY);
      if (karte) { setze(); return; }
      // Bewegt sich der Finger, bevor die Karte aufgenommen ist, möchte man scrollen
      if (Math.hypot(finger.x - start.x, finger.y - start.y) > 8) ende();
    }

    /* Karte unter den Finger setzen und Nachbarn tauschen lassen */
    function setze() {
      var oben = ersterPlatz + finger.y - start.y + App.inhalt.scrollTop - ersterScroll;   // hier soll die Karte sein
      var unten = oben + karte.offsetHeight;
      var mitte = function (el) { return el.offsetTop + el.offsetHeight / 2; };
      var davor, danach;
      // Der Nachbar macht Platz, sobald der Rand der Karte über seine Mitte kommt
      while ((davor = karte.previousElementSibling) && oben < mitte(davor)) tausche(davor, karte.nextElementSibling);
      while ((danach = karte.nextElementSibling) && unten > mitte(danach)) tausche(danach, karte);
      var x = Math.max(-24, Math.min(24, finger.x - start.x));   // zur Seite nur bis zum Bildschirmrand
      karte.style.translate = x + "px " + (oben - karte.offsetTop) + "px";
    }
    function tausche(nachbar, vor) {
      gleite([nachbar], function () { liste.insertBefore(nachbar, vor); });
      Feedback.vorbei();
      geaendert();
    }

    /* Läuft, solange die Karte in der Hand ist: Am Rand scrollt die Seite mit, je näher, desto schneller */
    function scrolleAmRand() {
      if (!karte || !karte.isConnected) return;
      var r = Hochformat.rechteck(App.inhalt);
      var tempo = Math.max(0, finger.y - (r.bottom - RAND)) - Math.max(0, r.top + RAND - finger.y);
      if (tempo) {
        App.inhalt.scrollTop += Math.max(-10, Math.min(10, tempo / 6));
        setze();
      }
      requestAnimationFrame(scrolleAmRand);
    }

    function ende() {
      clearTimeout(warten);
      document.removeEventListener("pointermove", bewegen);
      document.removeEventListener("pointerup", ende);
      document.removeEventListener("pointercancel", ende);
      if (!karte) return;
      var k = karte;
      karte = null;
      k.classList.remove("getragen");
      k.classList.add("landet");
      k.style.translate = "";                       // gleitet in die Lücke, siehe .landet in css/app.css
      Feedback.aufnehmen();
      setTimeout(function () { k.classList.remove("landet"); }, 700);
      // Nach dem Ziehen folgt noch ein "click". Der soll die Karte nicht auswählen.
      var stopp = function (e) { e.stopPropagation(); e.preventDefault(); };
      document.addEventListener("click", stopp, { capture: true, once: true });
      setTimeout(function () { document.removeEventListener("click", stopp, true); }, 50);
    }

    liste.addEventListener("pointerdown", beginn);
    // Mit einer Karte in der Hand soll die Seite nicht scrollen und kein Menü aufgehen
    liste.addEventListener("touchmove", function (e) { if (karte) e.preventDefault(); }, { passive: false });
    liste.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  }

  /* Elemente gleiten weich an ihren neuen Platz, wenn aendern() die Reihenfolge ändert */
  function gleite(elemente, aendern) {
    var vorher = elemente.map(function (el) { return Hochformat.rechteck(el).top; });
    aendern();
    if (!elemente[0].animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    elemente.forEach(function (el, i) {
      el.getAnimations().forEach(function (a) { if (a.id === "gleiten") a.cancel(); });
      var weg = vorher[i] - Hochformat.rechteck(el).top;
      if (weg) el.animate([{ translate: "0 " + weg + "px" }, { translate: "0 0" }], { id: "gleiten", duration: 180, easing: "ease-out" });
    });
  }

  /* Übungen, die ohne Foto nicht gehen: Platzhalter und kurzer Hinweis */
  function wartetAufFoto(name) {
    return bild(name) + '<p class="klein">Diese Übung funktioniert, sobald das Bild eingefügt ist.</p>';
  }

  /* ---------- 1. Bildauswahl ---------- */

  FORMATE["Bildauswahl"] = function (feld, u) {
    var nr = 0;
    function zeichne() {
      var f = u.fragen[nr];
      feld.innerHTML = '<p class="zaehler">Frage ' + (nr + 1) + " von " + u.fragen.length + "</p><p><b>" + f.frage + "</b></p>" +
        '<div class="bildwahl">' + f.bilder.map(function (b, i) {
          return '<button data-bild="' + b + '" aria-label="Bild ' + (i + 1) + ": " + BILDER[b].text + '">' + bild(b) + '<span class="marke"></span></button>';
        }).join("") + "</div>" + MELDUNG + KNOPF;
      feld.querySelectorAll("[data-bild]").forEach(function (knopf) {
        knopf.addEventListener("click", function () { antwort(knopf, f); });
      });
    }
    function antwort(knopf, f) {
      var richtig = knopf.dataset.bild === f.richtig;
      entferneFalsch(feld);
      knopf.classList.add(richtig ? "ist-richtig" : "ist-falsch");
      knopf.querySelector(".marke").innerHTML = richtig ? ICON.richtig : ICON.falsch;
      knopf.disabled = true;
      if (!richtig) { ermutige(feld); return; }
      feld.querySelectorAll("[data-bild]").forEach(function (k) { k.disabled = true; });
      melde(feld, true, "Richtig. " + f.erklaerung);
      if (nr === u.fragen.length - 1) { geschafft(feld); return; }
      zeigeKnopf(feld, "Nächste Frage", function () { nr++; zeichne(); });
    }
    zeichne();
  };

  /* ---------- Fragen zum Bild: ein Bild, eine Frage, drei Antworten ---------- */

  FORMATE["Fragen zum Bild"] = function (feld, u) {
    var nr = 0;
    function zeichne() {
      var f = u.fragen[nr];
      feld.innerHTML = (u.aufgabe ? '<p class="zaehler">Frage ' + (nr + 1) + " von " + u.fragen.length + "</p>" : "") +
        '<div class="fragebild">' + bild(f.bild) + "</div>" +
        (f.frage ? "<p><b>" + f.frage + "</b></p>" : "") + '<div class="antworten">' + f.antworten.map(function (a) {
          return '<button class="knopf sekundaer">' + a + '<span class="marke"></span></button>';
        }).join("") + "</div>" + MELDUNG + KNOPF;
      feld.querySelectorAll(".antworten button").forEach(function (knopf, i) {
        knopf.addEventListener("click", function () { antwort(knopf, f.antworten[i] === f.richtig, f); });
      });
    }
    function antwort(knopf, richtig, f) {
      entferneFalsch(feld);
      knopf.classList.add(richtig ? "ist-richtig" : "ist-falsch");
      knopf.querySelector(".marke").innerHTML = richtig ? ICON.richtig : ICON.falsch;
      knopf.disabled = true;
      if (!richtig) { ermutige(feld); return; }
      feld.querySelectorAll(".antworten button").forEach(function (k) { k.disabled = true; });
      melde(feld, true, "Richtig. " + f.erklaerung);
      if (nr === u.fragen.length - 1) { geschafft(feld); return; }
      zeigeKnopf(feld, "Nächste Frage", function () { nr++; zeichne(); });
    }
    zeichne();
  };

  /* ---------- 2. Hotspot im Bild ---------- */

  /*
    Ein Bild, nacheinander werden mehrere Teile gesucht (Ablauf: Wunsch J, 27.12.2026):
    1. Bild antippen: Ein blauer Kreis erscheint, "Bestätigen" wird zum Hauptknopf.
    2. Bestätigen: Liegt der Kreis nah genug am Teil, wird er grün, und es geht weiter. Sonst wird er rot, und man probiert es noch einmal.
    Mit der Tastatur: Pfeiltasten bewegen den Kreis.
  */
  FORMATE["Hotspot im Bild"] = function (feld, u) {
    var NAH_GENUG = 9;   // erlaubter Abstand zum Teil, in Prozent der Bildbreite
    var fragen = gemischt(u.fragen), nr = 0;
    var x = null, y = null;   // Mitte des Kreises in Prozent des Bildes, null = noch kein Kreis

    if (!u.stellen) { feld.innerHTML = wartetAufFoto(u.bild) + KNOPF; geschafft(feld); return; }

    feld.innerHTML = '<p class="zaehler"></p><p class="gesucht" aria-live="polite"></p>' +
      '<div class="tippbild" tabindex="0" role="group" aria-label="Bild. Mit den Pfeiltasten bewegst du den Kreis.">' +
      (hatBild(u.bild) ? bild(u.bild) : testbild()) + '<span class="kreis" hidden></span></div>' + MELDUNG + KNOPF;
    var tippbild = feld.querySelector(".tippbild");
    var kreis = feld.querySelector(".kreis");

    /* Ohne Foto: leere Fläche mit den Namen der Teile, damit sich die Übung schon ausprobieren lässt */
    function testbild() {
      var namen = "";
      Object.keys(u.stellen).forEach(function (teil) {
        u.stellen[teil].forEach(function (s) {
          namen += '<span style="left:' + s[0] + "%;top:" + s[1] + '%">' + u.teile[teil].replace(/^\S+ /, "") + "</span>";
        });
      });
      return '<div class="testbild">' + namen + "</div>";
    }

    function zeigeFrage() {
      x = y = null;
      kreis.hidden = true;
      tippbild.classList.remove("geloest");
      feld.querySelector(".zaehler").textContent = fragen.length > 1 ? "Teil " + (nr + 1) + " von " + fragen.length : "";
      feld.querySelector(".gesucht").innerHTML = "<b>Wo ist " + u.teile[fragen[nr].teil] + "?</b>";
      leereMeldung(feld);
      zeigeBestaetigen();
    }

    /* Blass und nicht antippbar, solange kein Kreis im Bild liegt */
    function zeigeBestaetigen() {
      var platz = feld.querySelector(".uebung-knopf");
      platz.innerHTML = '<button class="knopf ' + (x === null ? 'sekundaer" disabled' : 'primaer"') + ">Bestätigen</button>";
      platz.firstChild.addEventListener("click", pruefe);
    }

    function setzeKreis(neuX, neuY) {
      if (tippbild.classList.contains("geloest")) return;
      x = Math.min(100, Math.max(0, neuX));
      y = Math.min(100, Math.max(0, neuY));
      kreis.hidden = false;
      kreis.className = "kreis";
      kreis.innerHTML = "";
      kreis.style.left = x + "%";
      kreis.style.top = y + "%";
      leereMeldung(feld);
      zeigeBestaetigen();
      zeigeGanz(feld.querySelector(".uebung-knopf"));   // rückt nur nach, wenn der Knopf noch verdeckt ist
    }

    /* Ein Teil kann mehrere Stellen haben, z. B. die obere und die untere Rolle */
    function liegtRichtig() {
      var hoehe = tippbild.clientHeight / tippbild.clientWidth;   // damit der Abstand nach oben und zur Seite gleich zählt
      return u.stellen[fragen[nr].teil].some(function (s) {
        return Math.hypot(x - s[0], (y - s[1]) * hoehe) <= NAH_GENUG;
      });
    }

    function pruefe() {
      var richtig = liegtRichtig();
      kreis.className = "kreis " + (richtig ? "richtig" : "falsch");
      kreis.innerHTML = richtig ? ICON.richtig : ICON.falsch;
      if (!richtig) {
        x = y = null;   // erst wieder neu tippen, dann bestätigen
        zeigeBestaetigen();
        ermutige(feld);
        return;
      }
      tippbild.classList.add("geloest");
      melde(feld, true, "Richtig. " + fragen[nr].erklaerung);
      if (nr === fragen.length - 1) { geschafft(feld); return; }
      zeigeKnopf(feld, "Weiter", function () {
        nr++;
        zeigeFrage();
        zeigeGanz(feld.querySelector(".gesucht"));
      });
    }

    tippbild.addEventListener("click", function (e) {
      var r = Hochformat.rechteck(tippbild), p = Hochformat.punkt(e.clientX, e.clientY);   // auch quer gehalten richtig
      setzeKreis((p.x - r.left) / r.width * 100, (p.y - r.top) / r.height * 100);
    });
    tippbild.addEventListener("keydown", function (e) {
      var schritt = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] }[e.key];
      if (!schritt) return;
      e.preventDefault();
      if (kreis.hidden) setzeKreis(50, 50);
      else setzeKreis(parseFloat(kreis.style.left) + schritt[0], parseFloat(kreis.style.top) + schritt[1]);
    });

    zeigeFrage();
  };

  /* ---------- 3. Reihenfolge bilden ---------- */

  FORMATE["Reihenfolge bilden"] = function (feld, u) {
    feld.innerHTML = '<ol class="reihenfolge">' + gemischt(u.schritte).map(function (s) {
      return '<li data-nr="' + u.schritte.indexOf(s) + '"><button class="schritt">' + s + '</button><span class="griff-ziehen" aria-hidden="true">' + ICON.ziehen + "</span></li>";
    }).join("") + "</ol>" + MELDUNG + KNOPF;
    var liste = feld.querySelector("ol");
    var gewaehlt = null;   // zuerst angetippter Schritt

    /* Sobald sich etwas ändert, verschwinden die alten Markierungen */
    function geaendert() {
      liste.querySelectorAll("li").forEach(function (z) { z.classList.remove("ist-richtig", "ist-falsch"); });
      leereMeldung(feld);
    }

    // Weg 1: Karte mit dem Finger aufnehmen und an ihren Platz ziehen
    sortierbar(liste, geaendert);

    // Weg 2: zwei Schritte antippen, sie tauschen die Plätze (geht auch mit der Tastatur)
    liste.addEventListener("click", function (e) {
      var knopf = e.target.closest(".schritt");
      if (!knopf || liste.classList.contains("geloest")) return;
      var zeile = knopf.parentNode;
      if (!gewaehlt) { gewaehlt = zeile; zeile.classList.add("gewaehlt"); knopf.setAttribute("aria-pressed", "true"); return; }
      gewaehlt.classList.remove("gewaehlt");
      gewaehlt.querySelector(".schritt").removeAttribute("aria-pressed");
      if (gewaehlt !== zeile) {
        var erste = gewaehlt;
        gleite(Array.prototype.slice.call(liste.children), function () {
          var platz = document.createElement("li");
          liste.replaceChild(platz, erste);
          liste.replaceChild(erste, zeile);
          liste.replaceChild(zeile, platz);
        });
        knopf.focus({ preventScroll: true });
        geaendert();
      }
      gewaehlt = null;
    });

    zeigeKnopfOhneScrollen("Prüfen", function () {
      if (gewaehlt) { gewaehlt.classList.remove("gewaehlt"); gewaehlt = null; }
      var zeilen = Array.prototype.slice.call(liste.children);
      var falsch = zeilen.filter(function (z, i) {
        var stimmt = Number(z.dataset.nr) === i;
        z.classList.toggle("ist-richtig", stimmt);
        z.classList.toggle("ist-falsch", !stimmt);
        return !stimmt;
      }).length;
      if (falsch) {
        var schonRichtig = zeilen.length - falsch;
        if (schonRichtig) melde(feld, false, "Die Reihenfolge stimmt noch nicht. Schon richtig: " + schonRichtig + " von " + zeilen.length + ". Bleib dran!");
        else ermutige(feld);
        return;
      }
      liste.classList.add("geloest");
      melde(feld, true, "Richtig. " + u.erklaerung);
      geschafft(feld);
    });
    function zeigeKnopfOhneScrollen(text, beimKlick) {
      var platz = feld.querySelector(".uebung-knopf");
      platz.innerHTML = '<button class="knopf sekundaer">' + text + "</button>";
      platz.firstChild.addEventListener("click", beimKlick);
    }
  };

  /* ---------- 4. Zuordnung ---------- */

  FORMATE["Zuordnung"] = function (feld, u) {
    feld.classList.add("ohne-scrollen");   // beim Antippen bleibt die Seite stehen
    var JE_RUNDE = 4;      // mehr Paare passen nicht auf einen Blick auf das Handy
    var paare = gemischt(u.paare).slice(0, u.anzahl);   // "anzahl": nur so viele Paare, jedes Mal andere
    var runden = Math.ceil(paare.length / JE_RUNDE);
    var runde = 0;

    function zeichne() {
      var jetzt = paare.slice(runde * JE_RUNDE, (runde + 1) * JE_RUNDE);
      var gefunden = 0, begriff = null, erklaerung = null;   // gerade angetippte Knöpfe
      var spalte = function (klasse, liste, i) {
        return '<div class="spalte">' + liste.map(function (p) {
          return '<button class="' + klasse + '" data-paar="' + jetzt.indexOf(p) + '">' + p[i] + "</button>";
        }).join("") + "</div>";
      };
      feld.innerHTML = (runden > 1 ? '<p class="zaehler">Runde ' + (runde + 1) + " von " + runden + "</p>" : "") +
        '<div class="zuordnung">' + spalte("begriff", jetzt, 0) + spalte("erklaerung", gemischt(jetzt), 1) + "</div>" + MELDUNG + KNOPF;

      function pruefe(b, e) {
        [b, e].forEach(function (k) { k.setAttribute("aria-pressed", "false"); });
        begriff = erklaerung = null;
        if (b.dataset.paar !== e.dataset.paar) {
          [b, e].forEach(function (k) {
            k.classList.add("ist-falsch");
            setTimeout(function () { k.classList.remove("ist-falsch"); }, 900);
          });
          ermutige(feld);
          return;
        }
        gefunden++;
        [b, e].forEach(function (k) {
          k.disabled = true;
          k.classList.add("ist-richtig");
          k.insertAdjacentHTML("afterbegin", '<span class="paar-nr">' + gefunden + "</span>");  // gleiche Zahl = gehört zusammen
        });
        if (gefunden < jetzt.length) { melde(feld, true, "Richtig."); return; }
        var letzte = runde === runden - 1;
        melde(feld, true, letzte ? "Richtig. Du hast alle Begriffe zugeordnet." : "Richtig. Diese Runde ist geschafft.");
        if (letzte) { geschafft(feld); return; }
        zeigeKnopf(feld, "Nächste Runde", function () { runde++; zeichne(); });
      }

      feld.querySelectorAll(".begriff, .erklaerung").forEach(function (knopf) {
        knopf.addEventListener("click", function () {
          var istBegriff = knopf.classList.contains("begriff");
          var vorher = istBegriff ? begriff : erklaerung;
          if (vorher) vorher.setAttribute("aria-pressed", "false");
          knopf.setAttribute("aria-pressed", "true");
          if (istBegriff) begriff = knopf; else erklaerung = knopf;
          if (begriff && erklaerung) pruefe(begriff, erklaerung);
        });
      });
      feld.querySelectorAll(".begriff").forEach(function (knopf) {
        ziehbar(knopf, ".erklaerung:not(:disabled)", function (ziel) { pruefe(knopf, ziel); });
      });
    }
    zeichne();
  };

  /* ---------- 5. Lernkarten ---------- */

  FORMATE["Lernkarten"] = function (feld, u) {
    var stapel = gemischt(u.karten);
    var gewusst = 0;

    function zeichne() {
      var k = stapel[0];
      feld.innerHTML = '<p class="zaehler">' + gewusst + " von " + u.karten.length + " gewusst</p>" +
        '<button class="lernkarte" aria-label="Karte umdrehen"><span class="innen">' +
          // Ohne Foto steht vorn das Merkmal, sonst wäre der Name schon verraten
          '<span class="vorn">' + (hatBild(k.bild) ? bild(k.bild) : '<span class="merkmal">' + k.merkmal + "</span>") + '<span class="tipp">' + ICON.antippen + 'Zum Umdrehen antippen</span></span>' +
          '<span class="hinten" aria-hidden="true"><b>' + k.name + "</b>" + (hatBild(k.bild) ? "<span>" + k.merkmal + "</span>" : bild(k.bild)) + "</span>" +
        "</span></button>" +
        '<div class="karten-knoepfe" hidden><button class="knopf sekundaer" data-gewusst="nein">Noch mal zeigen</button>' +
        '<button class="knopf primaer" data-gewusst="ja">Gewusst</button></div>' + MELDUNG + KNOPF;
      var karte = feld.querySelector(".lernkarte");
      karte.addEventListener("click", function () {
        var offen = karte.classList.toggle("umgedreht");
        feld.querySelector(".hinten").setAttribute("aria-hidden", !offen);
        karte.setAttribute("aria-label", offen ? k.name + ". " + k.merkmal : "Karte umdrehen");
        feld.querySelector(".karten-knoepfe").hidden = false;
        zeigeGanz(feld.querySelector(".karten-knoepfe"));
      });
      feld.querySelectorAll("[data-gewusst]").forEach(function (knopf) {
        knopf.addEventListener("click", function () {
          var karteWeg = stapel.shift();
          if (knopf.dataset.gewusst === "ja") { gewusst++; Feedback.richtig(); }
          else stapel.push(karteWeg);            // kommt am Ende des Stapels noch einmal dran
          if (stapel.length) zeichne(); else fertig();
        });
      });
    }
    function fertig() {
      feld.innerHTML = MELDUNG + KNOPF;
      melde(feld, null, "Geschafft. Du kennst alle " + u.karten.length + " Bögen.");
      geschafft(feld);
    }
    zeichne();
  };

  /* ---------- 6. Bild beschriften ---------- */

  FORMATE["Bild beschriften"] = function (feld, u) {
    if (!hatBild(u.bild)) { feld.innerHTML = wartetAufFoto(u.bild); geschafft(feld); return; }   // ohne Foto gibt es nichts zu lösen
    feld.innerHTML = '<div class="beschriften">' + bild(u.bild) + "</div>" + '<div class="woerter">' + gemischt(u.stellen).map(function (s) {
        return '<button class="wort" data-name="' + s.name + '">' + s.name + "</button>";
      }).join("") + "</div>" + MELDUNG + KNOPF;
    feld.querySelector(".beschriften").insertAdjacentHTML("beforeend", u.stellen.map(function (s, i) {
      return '<button class="stelle" data-name="' + s.name + '" aria-label="Stelle ' + (i + 1) + '" style="left:' + s.x + "%;top:" + s.y + '%"><span>?</span></button>';
    }).join(""));
    var gewaehlt = null, fertig = 0;

    function waehle(wort) {
      if (gewaehlt) gewaehlt.setAttribute("aria-pressed", "false");
      gewaehlt = wort;
      if (wort) wort.setAttribute("aria-pressed", "true");
    }
    function setze(wort, stelle) {
      waehle(null);
      if (wort.dataset.name !== stelle.dataset.name) {
        stelle.classList.add("ist-falsch");
        setTimeout(function () { stelle.classList.remove("ist-falsch"); }, 900);
        ermutige(feld);
        return;
      }
      fertig++;
      var nr = fertig;     // gleiche Zahl im Bild und am Wort
      stelle.classList.add("ist-richtig");
      stelle.disabled = wort.disabled = true;
      stelle.setAttribute("aria-label", wort.dataset.name);
      stelle.firstChild.textContent = nr;
      wort.classList.add("ist-richtig");
      wort.insertAdjacentHTML("afterbegin", '<span class="paar-nr">' + nr + "</span>");
      if (fertig < u.stellen.length) { melde(feld, true, "Richtig, das ist: " + wort.dataset.name + "."); return; }
      melde(feld, true, "Richtig. Du kennst jetzt alle " + fertig + " Teile.");
      geschafft(feld);
    }
    feld.querySelectorAll(".wort").forEach(function (wort) {
      wort.addEventListener("click", function () { waehle(gewaehlt === wort ? null : wort); });
      ziehbar(wort, ".stelle:not(:disabled)", function (stelle) { setze(wort, stelle); });
    });
    feld.querySelectorAll(".stelle").forEach(function (stelle) {
      stelle.addEventListener("click", function () {
        if (gewaehlt) setze(gewaehlt, stelle);
        else melde(feld, null, "Tippe zuerst unten auf einen Begriff.");
      });
    });
  };

  return { starte: starte, FORMATE: FORMATE, melde: melde, ermutige: ermutige, zeigeKnopf: zeigeKnopf, geschafft: geschafft, MELDUNG: MELDUNG, KNOPF: KNOPF };
})();
