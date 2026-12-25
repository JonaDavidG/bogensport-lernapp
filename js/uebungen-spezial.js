/*
  Übungen, die nur in einer Lektion vorkommen
  -------------------------------------------
  7. Video steuern     Lektion Schießablauf
  8. Simulation        Lektion Zielen (Sehnenschatten)
  9. Checkliste        Lektion Auswahl Bogen und Werkzeug "Checkliste Bogenkauf"
  Die übrigen Formate und die gemeinsamen Bausteine stehen in js/uebungen.js.
*/

/* ---------- 7. Video steuern ---------- */

/*
  Steht in den Daten ein Film (film: "medien/….mp4"), wird er abgespielt.
  Sonst läuft eine gezeichnete Animation mit denselben Kapiteln und Knöpfen.
*/
Uebungen.FORMATE["Video steuern"] = function (feld, u) {
  feld.innerHTML = '<div class="film">' + (u.film ? '<video src="' + u.film + '" playsinline preload="metadata"></video>' : '<div class="animation"></div>') + "</div>" +
    '<p class="kapitel" aria-live="polite"></p>' +
    '<input class="regler" type="range" min="0" max="' + u.dauer + '" step="0.1" value="0" aria-label="Stelle im Video">' +
    '<div class="film-knoepfe">' +
      '<button class="symbolknopf" data-sprung="-1" aria-label="Voriger Schritt">' + ICON.links + "</button>" +
      '<button class="symbolknopf abspielen" aria-label="Abspielen">' + ICON.abspielen + "</button>" +
      '<button class="symbolknopf" data-sprung="1" aria-label="Nächster Schritt">' + ICON.rechts + "</button>" +
      '<button class="zeitlupe" aria-pressed="false">Zeitlupe</button></div>';

  var video = feld.querySelector("video");
  var regler = feld.querySelector(".regler");
  var abspielen = feld.querySelector(".abspielen");
  var zeit = 0, laeuft = false, langsam = false, letztesBild = 0;

  function kapitelNr() {
    var nr = 0;
    u.kapitel.forEach(function (k, i) { if (zeit >= k.start) nr = i; });
    return nr;
  }

  function zeichne() {
    var nr = kapitelNr();
    var text = "<b>Schritt " + (nr + 1) + " von " + u.kapitel.length + ":</b> " + u.kapitel[nr].name;
    var kapitel = feld.querySelector(".kapitel");
    if (kapitel.dataset.nr !== String(nr)) { kapitel.dataset.nr = nr; kapitel.innerHTML = text; }
    regler.value = zeit;
    regler.style.setProperty("--anteil", zeit / u.dauer * 100 + "%");
    regler.setAttribute("aria-valuetext", "Schritt " + (nr + 1) + ", " + u.kapitel[nr].name);
    if (video) return;
    // Animation: Die Haltung bleibt kurz stehen, in der letzten Sekunde des Kapitels folgt die Bewegung zur nächsten
    var ende = nr < u.kapitel.length - 1 ? u.kapitel[nr + 1].start : u.dauer;
    var bewegung = Math.max(0, zeit - (ende - 1));
    feld.querySelector(".animation").innerHTML = ZEICHNUNG.schussablauf(nr + (nr < u.kapitel.length - 1 ? bewegung : 0));
  }

  function setzeZeit(neu) {
    zeit = Math.min(u.dauer, Math.max(0, neu));
    if (video) video.currentTime = zeit;
    zeichne();
  }

  function schalte(an) {
    if (an && zeit >= u.dauer) setzeZeit(0);
    laeuft = an;
    abspielen.innerHTML = an ? ICON.pause : ICON.abspielen;
    abspielen.setAttribute("aria-label", an ? "Anhalten" : "Abspielen");
    if (video) { if (an) video.play(); else video.pause(); }
    letztesBild = performance.now();
    if (an) requestAnimationFrame(naechstesBild);
  }

  /* Läuft bei jedem Bild, solange abgespielt wird und die Übung noch zu sehen ist */
  function naechstesBild(jetzt) {
    if (!laeuft || !feld.isConnected) return;
    zeit = video ? video.currentTime : zeit + Math.max(0, jetzt - letztesBild) / 1000 * (langsam ? 0.3 : 1);
    letztesBild = jetzt;
    if (zeit >= u.dauer) { zeit = u.dauer; zeichne(); schalte(false); return; }
    zeichne();
    requestAnimationFrame(naechstesBild);
  }

  if (video) video.addEventListener("loadedmetadata", function () { u.dauer = video.duration; regler.max = u.dauer; zeichne(); });
  abspielen.addEventListener("click", function () { schalte(!laeuft); });
  regler.addEventListener("input", function () { schalte(false); setzeZeit(Number(regler.value)); });
  feld.querySelectorAll("[data-sprung]").forEach(function (knopf) {
    knopf.addEventListener("click", function () {
      var ziel = kapitelNr() + Number(knopf.dataset.sprung);
      setzeZeit(u.kapitel[Math.min(u.kapitel.length - 1, Math.max(0, ziel))].start);
    });
  });
  feld.querySelector(".zeitlupe").addEventListener("click", function (e) {
    langsam = !langsam;
    e.currentTarget.setAttribute("aria-pressed", langsam);
    if (video) video.playbackRate = langsam ? 0.3 : 1;
  });
  zeichne();
};

/* ---------- 8. Simulation: Sehnenschatten ---------- */

/*
  Blick durch den Bogen im vollen Auszug (Rechtshand): Visierring vor der Scheibe, rechts das Mittelteil.
  Neigt man den Kopf nach rechts, wandert die nahe Sehne scheinbar nach links und umgekehrt.
  Vereinfachte Darstellung, die Werte sind nicht gemessen.
*/
Uebungen.FORMATE["Simulation"] = function (feld, u) {
  var STELLE = 186;        // x der gestrichelten Linie = Kopf gerade
  var JE_GRAD = 4;         // so weit wandert der Strich je Grad Kopfneigung
  var schuss = 1;
  feld.innerHTML = '<p class="zaehler"></p><div class="sehnenbild"><svg class="zeichnung" viewBox="0 0 320 230" role="img" aria-label="Blick durch den Bogen auf die Scheibe">' +
      '<rect class="z-himmel" width="320" height="230"/><rect class="z-wiese" y="150" width="320" height="80"/>' + ringscheibe(140, 112, 34) +
      '<path class="z-metall" stroke-width="34" d="M222 -10V70Q226 110 222 150V240"/>' +
      '<path d="M140 98V82M140 126V142M126 112H110M154 112H205" stroke="#2B2B2B" stroke-width="3"/><circle cx="140" cy="112" r="14" fill="none" stroke="#2B2B2B" stroke-width="4"/>' +
      '<circle cx="140" cy="112" r="2.5" fill="#2B2B2B"/>' +
      '<g class="sehnenschatten"><rect x="-9" width="18" height="230" fill="url(#unscharf)"/></g>' +
      '<path d="M' + STELLE + ' 0V230" stroke="#1C1C1C" stroke-width="2" stroke-dasharray="7 7"/>' +
      '<defs><linearGradient id="unscharf"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' +
      // kleiner Kopf von hinten
      '<g transform="translate(46 190)"><circle r="38" fill="#fff" stroke="#8a857b"/><path d="M-24 28Q-20 14 0 14T24 28" fill="#1F5FA8"/>' +
      '<g class="kopf-neigung"><path d="M0 14V4" stroke="#E0AC82" stroke-width="8"/><ellipse cy="-9" rx="12" ry="15" fill="#7A5230"/><path d="M-13 -8V-5M13 -8V-5" stroke="#E0AC82" stroke-width="5"/></g></g>' +
    "</svg></div>" +
    '<label class="regler-name">Kopf neigen<input class="regler" type="range" min="-12" max="12" step="0.5"></label>' +
    '<div class="regler-enden" aria-hidden="true"><span>links</span><span>rechts</span></div>' + Uebungen.MELDUNG + Uebungen.KNOPF;
  var regler = feld.querySelector(".regler");

  function zeichne() {
    var grad = Number(regler.value);
    feld.querySelector(".sehnenschatten").setAttribute("transform", "translate(" + (STELLE - grad * JE_GRAD) + " 0)");
    feld.querySelector(".kopf-neigung").setAttribute("transform", "rotate(" + grad * 2 + " 0 14)");   // doppelt gezeichnet, damit man es gut sieht
    regler.style.setProperty("--anteil", (grad + 12) / 24 * 100 + "%");
    regler.setAttribute("aria-valuetext", grad === 0 ? "gerade" : Math.abs(grad) + " Grad nach " + (grad < 0 ? "links" : "rechts"));
  }
  function neuerSchuss() {
    feld.querySelector(".zaehler").textContent = "Schuss " + schuss + " von " + u.schuesse;
    regler.value = (Math.random() < .5 ? -1 : 1) * (5 + Math.floor(Math.random() * 6));   // Kopf steht jedes Mal anders schief
    regler.disabled = false;
    zeichne();
    var platz = feld.querySelector(".uebung-knopf");
    platz.innerHTML = '<button class="knopf sekundaer">Schuss lösen</button>';
    platz.firstChild.addEventListener("click", loese);
  }
  function loese() {
    var grad = Number(regler.value);
    if (Math.abs(grad) > 1) {
      Uebungen.melde(feld, false, "Der Strich steht zu weit " + (grad > 0 ? "links" : "rechts") + ". Neige den Kopf noch etwas nach " + (grad > 0 ? "links" : "rechts") + ".");
      return;
    }
    regler.disabled = true;
    if (schuss < u.schuesse) {
      Uebungen.melde(feld, true, "Gut, der Strich steht an der richtigen Stelle.");
      Uebungen.zeigeKnopf(feld, "Nächster Schuss", function () { schuss++; feld.querySelector(".meldung").className = "meldung"; feld.querySelector(".meldung").innerHTML = ""; neuerSchuss(); });
    } else {
      Uebungen.melde(feld, true, "Geschafft. " + u.erklaerung);
      Uebungen.zeigeKnopf(feld, "Nochmal üben", function () { Uebungen.FORMATE["Simulation"](feld, u); });
    }
  }
  regler.addEventListener("input", zeichne);
  neuerSchuss();
};

/* ---------- 9. Checkliste Bogenkauf ---------- */

/*
  Sechs Fragen, danach entsteht die persönliche Liste zum Abhaken.
  Antworten und Häkchen bleiben im Browser gespeichert, damit die Liste im Laden noch da ist.
*/
var KAUFFRAGEN = [
  { id: "hand", frage: "Mit welcher Hand ziehst du die Sehne?", antworten: [["rechts", "Rechts"], ["links", "Links"], ["unklar", "Weiß ich nicht"]] },
  { id: "person", frage: "Für wen ist der Bogen?", antworten: [["15", "Frau, eher wenig Kraft"], ["20", "Frau, normale Kraft"],
    ["20-mann", "Mann, eher wenig Kraft"], ["30", "Mann, normale Kraft"], ["jugend", "Jugendliche Person"]] },   // Zahl = Richtwert in lbs
  { id: "auszug", frage: "Kennst du deine Auszugslänge?", zahl: "Zoll", min: 15, max: 35, antworten: [["unklar", "Nein, kenne ich nicht"]] },
  { id: "bogen", frage: "Weißt du schon, welche Bogenart?", antworten: [["Recurvebogen", "Recurve"], ["Langbogen", "Langbogen"], ["Compoundbogen", "Compound"], ["unklar", "Weiß ich nicht"]] },
  { id: "miete", frage: "Willst du erst einmal mieten?", antworten: [["ja", "Ja"], ["nein", "Nein"]] },
  { id: "geld", frage: "Wie viel willst du ausgeben?", schieber: true }
];

/* Antworten → Punkte der Checkliste */
function kaufliste(a) {
  var liste = [];
  liste.push({ rechts: "Rechtshandbogen", links: "Linkshandbogen", unklar: "Im Laden Hand und Auge testen lassen" }[a.hand]);
  if (a.person === "jugend") liste.push("Zuggewicht im Laden nach Alter und Kraft bestimmen lassen, lieber schwächer");
  else liste.push("Zuggewicht bis ca. " + parseInt(a.person, 10) + " lbs, lieber schwächer");
  liste.push(a.auszug === "unklar" ? "Auszug im Laden mit Messpfeil messen lassen" : "Auszugslänge: " + a.auszug.replace(".", ",") + " Zoll");
  liste.push(a.bogen === "unklar" ? "Take-Down-Recurve als Übungsbogen" : a.bogen);
  if (a.miete === "ja") liste.push("Nach Mietbogen fragen, Anrechnung beim Kauf klären");
  liste.push("Höchstens " + a.geld + " Euro ausgeben");
  return liste.concat(["Bogen in der Hand halten und probeschießen", "Liegt der Griff gut in der Hand?", "Kann ich ihn ohne Mühe ziehen?", "Passende Pfeile gleich mitkaufen"]);
}

Uebungen.FORMATE["Checkliste"] = function (feld) {
  var stand = Speicher.einstellung("checkliste") || { antworten: {}, haken: [] };
  var nr = 0;
  if (stand.antworten.geld) zeigeListe(); else zeigeFrage();

  function sichere() { Speicher.setzeEinstellung("checkliste", stand); }

  function zeigeFrage() {
    var f = KAUFFRAGEN[nr];
    var bisher = stand.antworten[f.id];
    var html = '<p class="zaehler">Frage ' + (nr + 1) + " von " + KAUFFRAGEN.length + "</p><p><b>" + f.frage + "</b></p>";
    if (f.zahl) html += '<div class="zahlfeld"><input type="text" inputmode="decimal" id="kaufzahl" aria-label="' + f.frage + " Angabe in " + f.zahl + '" value="' + (bisher && bisher !== "unklar" ? bisher.replace(".", ",") : "") + '"><span>' + f.zahl + '</span><button class="knopf primaer">Weiter</button></div>' +
      '<p class="fehler" role="alert" hidden>Gib eine Zahl von ' + f.min + " bis " + f.max + " ein.</p>";
    if (f.schieber) html += '<p class="geldwert"></p><input class="regler" type="range" min="50" max="800" step="50" value="' + (bisher || 300) + '" aria-label="' + f.frage + '"><p class="geldhinweis" role="status"></p>' +
      '<button class="knopf primaer">Checkliste zeigen</button>';
    html += '<div class="antworten">' + (f.antworten || []).map(function (a) {
      return '<button class="knopf sekundaer" data-antwort="' + a[0] + '" aria-pressed="' + (bisher === a[0]) + '">' + a[1] + "</button>";
    }).join("") + "</div>" + (nr ? '<button class="textknopf">' + ICON.links + "Vorige Frage</button>" : "");
    feld.innerHTML = html;

    feld.querySelectorAll("[data-antwort]").forEach(function (k) {
      k.addEventListener("click", function () { antworte(k.dataset.antwort); });
    });
    if (nr) feld.querySelector(".textknopf").addEventListener("click", function () { nr--; zeigeFrage(); });

    if (f.zahl) {
      var eingabe = document.getElementById("kaufzahl");
      var pruefe = function () {
        var wert = Number(eingabe.value.trim().replace(",", "."));
        var gut = wert >= f.min && wert <= f.max;
        feld.querySelector(".fehler").hidden = gut;
        if (gut) antworte(String(wert)); else eingabe.focus();
      };
      feld.querySelector(".zahlfeld button").addEventListener("click", pruefe);
      eingabe.addEventListener("keydown", function (e) { if (e.key === "Enter") pruefe(); });
    }
    if (f.schieber) {
      var regler = feld.querySelector(".regler");
      var zeige = function () {
        feld.querySelector(".geldwert").textContent = regler.value + " Euro";
        feld.querySelector(".geldhinweis").textContent = regler.value < 200 ? "Ordentliche Bögen gibt es ab etwa 200 Euro. Frag auch nach einem Mietbogen." : "Damit bekommst du einen ordentlichen ersten Bogen.";
        regler.style.setProperty("--anteil", (regler.value - 50) / 750 * 100 + "%");
      };
      regler.addEventListener("input", zeige);
      zeige();
      feld.querySelector(".knopf.primaer").addEventListener("click", function () { antworte(regler.value); });
    }
  }

  function antworte(wert) {
    stand.antworten[KAUFFRAGEN[nr].id] = wert;
    if (nr < KAUFFRAGEN.length - 1) { nr++; zeigeFrage(); return; }
    stand.haken = [];
    sichere();
    Feedback.richtig();
    zeigeListe();
  }

  function zeigeListe() {
    var liste = kaufliste(stand.antworten);
    feld.innerHTML = '<p><b>Deine Checkliste für den Laden</b></p><ul class="kaufliste">' + liste.map(function (punkt, i) {
      return '<li><label><input type="checkbox" data-punkt="' + i + '"' + (stand.haken.indexOf(i) >= 0 ? " checked" : "") + "><span>" + punkt + "</span></label></li>";
    }).join("") + '</ul><p class="klein">Die Liste bleibt auf deinem Gerät gespeichert. Du findest sie auch im Tab Tools.</p>' +
      '<button class="knopf sekundaer">Fragen neu beantworten</button>';
    feld.querySelectorAll("[data-punkt]").forEach(function (k) {
      k.addEventListener("change", function () {
        var i = Number(k.dataset.punkt);
        stand.haken = stand.haken.filter(function (h) { return h !== i; });
        if (k.checked) stand.haken.push(i);
        sichere();
      });
    });
    feld.querySelector(".knopf").addEventListener("click", function () { nr = 0; zeigeFrage(); });
  }
};
