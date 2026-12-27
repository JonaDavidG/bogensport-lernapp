/*
  Übungen, die nur in einer Lektion vorkommen
  -------------------------------------------
  7. Video steuern     Lektion Schießablauf
  8. Simulation        Lektion Zielen (Visier und Sehnenschatten)
  9. Checkliste        Lektion Auswahl Bogen und Werkzeug "Checkliste Bogenkauf"
  Dazu das Mini-Tool   Lektion Auswahl Bogen: Auszugslänge schätzen
  Die übrigen Formate und die gemeinsamen Bausteine stehen in js/uebungen.js.
*/

/* ---------- 7. Video steuern ---------- */

/*
  Keine Übung, sondern eine reine Interaktion: Es gibt nichts zu lösen (Feld "interaktion" in js/daten-lektionen.js).
  Steht in den Daten ein Film (film: "medien/….mp4"), wird er abgespielt.
  Sonst steht dort ein Platzhalter, und man blättert mit den Pfeilen durch die Schritte.
*/
Uebungen.FORMATE["Video steuern"] = function (feld, u) {
  feld.innerHTML = '<div class="' + (u.film ? "" : "ohne-film") + '"><div class="film">' + (u.film ? '<video src="' + u.film + '" playsinline preload="metadata"></video>' : '<span class="platzhalter">Video: Der ganze Schießablauf aus mehreren Perspektiven</span>') + "</div>" +
    '<p class="kapitel" aria-live="polite"></p>' +
    '<input class="regler" type="range" min="0" max="' + u.dauer + '" step="0.1" value="0" aria-label="Stelle im Video">' +
    '<div class="film-knoepfe">' +
      '<button class="symbolknopf" data-sprung="-1" aria-label="Voriger Schritt">' + ICON.links + "</button>" +
      '<button class="symbolknopf abspielen" aria-label="Abspielen">' + ICON.abspielen + "</button>" +
      '<button class="symbolknopf" data-sprung="1" aria-label="Nächster Schritt">' + ICON.rechts + "</button>" +
      '<button class="zeitlupe" aria-pressed="false">Zeitlupe</button></div>' +
      (u.film ? "" : '<p class="klein">Das Video folgt noch. Mit den Pfeilen siehst du die ' + u.kapitel.length + " Schritte.</p>") + "</div>";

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

/* ---------- 8. Simulation: Visier und Sehnenschatten ---------- */

/*
  Blick durch einen Rechtshandbogen im vollen Auszug. Drei Regler (Wunsch J, 27.12.2026):
    "x"     Visier links/rechts      "y"  Visier hoch/tief (senkrecht, rechts neben dem Bild)
    "sehne" Sehnenschatten links/rechts
  Die Zielscheibe bleibt fest in der Mitte. Visier und Griffstück gehören zum Bogen und bewegen sich zusammen.
  Alle Werte sind Abstände von der richtigen Stelle, in Prozent der Bildbreite. 0 ist genau richtig.
  Steht der Sehnenschatten zu weit rechts, landet der Pfeil links und umgekehrt (World Archery Coaching Manual S. 183).
  Wie weit er abweicht, ist nicht gemessen, sondern vereinfacht.
*/
Uebungen.FORMATE["Simulation"] = function (feld, u) {
  var GENAU = 2.5;          // so weit darf jeder Regler daneben liegen
  var ABWEICHUNG = 0.8;     // so stark verschiebt der Sehnenschatten den Treffer
  var schuss = 1;

  function reglerHtml(name, beschriftung) {
    return '<input class="regler' + (name === "y" ? " senkrecht" : "") + '" data-name="' + name + '" type="range" min="-20" max="20" step="0.5" aria-label="' + beschriftung + '">';
  }
  feld.innerHTML = '<p class="zaehler"></p>' +
    '<div class="visierbild"><div class="blick">' +
      '<svg class="scheibe-fern" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="#1F5FA8"/><circle cx="50" cy="50" r="40" fill="#C62828"/><circle cx="50" cy="50" r="20" fill="#F5C518"/></svg>' +
      '<div class="bogen" aria-hidden="true"><span class="griffstueck">Griffstück</span><span class="visierarm"></span><span class="visierring"></span><span class="sehne"></span></div>' +
      '<div class="einschlaege" aria-hidden="true"></div></div>' +
      '<div class="hoehe"><span aria-hidden="true">Visier</span>' + reglerHtml("y", "Visier hoch und tief") + "</div></div>" +
    '<p class="regler-name" aria-hidden="true">Visier</p>' + reglerHtml("x", "Visier links und rechts") +
    '<p class="regler-name" aria-hidden="true">Sehnenschatten</p>' + reglerHtml("sehne", "Sehnenschatten links und rechts") +
    '<p class="klein">So sieht es mit einem Rechtshandbogen aus.</p>' + Uebungen.MELDUNG + Uebungen.KNOPF;

  var bogen = feld.querySelector(".bogen");
  var einschlaege = feld.querySelector(".einschlaege");
  var regler = feld.querySelectorAll(".regler");

  function wert(name) { return Number(feld.querySelector('[data-name="' + name + '"]').value); }

  /* Bild und Regler zeigen den aktuellen Stand */
  function zeichne() {
    bogen.style.transform = "translate(" + wert("x") + "%, " + -wert("y") + "%)";   // hoch ist im Browser minus
    feld.querySelector(".sehne").style.left = 70 + wert("sehne") + "%";              // 70 % = Kante des Griffstücks, siehe css/app.css
    regler.forEach(function (r) {
      var zahl = Number(r.value);
      var richtung = r.dataset.name === "y" ? ["tief", "hoch"] : ["links", "rechts"];
      r.style.setProperty("--anteil", (zahl - r.min) / (r.max - r.min) * 100 + "%");
      r.setAttribute("aria-valuetext", Math.abs(zahl) <= GENAU ? "an der richtigen Stelle" : Math.abs(zahl) + " zu weit " + richtung[zahl < 0 ? 0 : 1]);
    });
  }

  /* Vor jedem Schuss stehen alle drei Regler zufällig daneben */
  function neuerSchuss() {
    feld.querySelector(".zaehler").textContent = "Schuss " + schuss + " von " + u.schuesse;
    regler.forEach(function (r) {
      var versatz = Math.floor(Math.random() * 17) - 8;   // die richtige Stelle liegt nicht immer in der Mitte des Reglers
      r.min = -20 + versatz;
      r.max = 20 + versatz;
      r.value = (Math.random() < .5 ? -1 : 1) * (6 + Math.floor(Math.random() * 7));
      r.disabled = false;
    });
    bogen.classList.remove("geloest");
    leereMeldung();
    zeichne();
    var platz = feld.querySelector(".uebung-knopf");
    platz.innerHTML = '<button class="knopf sekundaer">Schuss lösen</button>';
    platz.firstChild.addEventListener("click", loese);
  }

  function leereMeldung() {
    var m = feld.querySelector(".meldung");
    m.className = "meldung";
    m.innerHTML = "";
  }

  /* Ein falscher Treffer verschwindet, sobald man weiterprobiert. Die richtigen bleiben auf der Scheibe stehen. */
  function entferneFehlschuss() {
    var fehlschuss = einschlaege.querySelector(".daneben");
    if (!fehlschuss) return;
    fehlschuss.remove();
    bogen.classList.remove("geloest");
    leereMeldung();
  }

  function loese() {
    entferneFehlschuss();
    var x = Math.max(-46, Math.min(46, wert("x") - wert("sehne") * ABWEICHUNG));   // Treffer bleibt im Bild
    var visierGut = Math.abs(wert("x")) <= GENAU && Math.abs(wert("y")) <= GENAU;
    var sehneGut = Math.abs(wert("sehne")) <= GENAU;
    var gut = visierGut && sehneGut;
    einschlaege.insertAdjacentHTML("beforeend", '<span class="einschlag' + (gut ? "" : " daneben") + '" style="left:' + (50 + x) + "%;top:" + (50 - wert("y")) + '%"></span>');
    bogen.classList.add("geloest");   // Bogen wird blass, damit man den Treffer sieht
    if (!gut) { Uebungen.ermutige(feld); return; }

    regler.forEach(function (r) { r.disabled = true; });
    if (schuss < u.schuesse) {
      Uebungen.melde(feld, true, "Richtig. Dein Pfeil steckt in der Mitte.");
      Uebungen.zeigeKnopf(feld, "Nächster Schuss", function () { schuss++; neuerSchuss(); });
    } else {
      Uebungen.melde(feld, true, "Geschafft. " + u.erklaerung);
      Uebungen.geschafft(feld);
    }
  }

  regler.forEach(function (r) {
    r.addEventListener("input", function () { entferneFehlschuss(); zeichne(); });
  });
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
    Uebungen.geschafft(feld);
  }
};

/* ---------- Mini-Tool: Auszugslänge schätzen ---------- */

/*
  Faustformel: Auszugslänge = Armspannweite : 2,5 (Einsmann 2024, outdoorlife.com, dort nur "rough starting point").
  Statt der Spannweite genügt die Körpergröße: Bei Erwachsenen sind beide fast gleich (Supare et al. 2015, Verhältnis 0,98 bis 0,99).
  Bogenlänge zur Auszugslänge: World Archery Coaching Manual S. 256 (Recurvebogen).
*/
var BOGENLAENGEN = [   // [Auszugslänge bis … Zoll, Länge des Bogens in Zoll]
  [18, 48], [20.5, 52], [23.5, 62], [25.5, 64], [27.5, 66], [29.5, 68], [31, 70], [Infinity, 72]
];

Uebungen.FORMATE["Auszugslänge schätzen"] = function (feld) {
  feld.innerHTML = '<label class="regler-name">Deine Körpergröße: <span class="groesse"></span>' +
      '<input class="regler" type="range" min="110" max="210" step="1" value="170"></label>' +
    '<div class="schaetzung" aria-live="polite"><p>Auszugslänge: etwa <b class="auszug"></b></p>' +
    '<p>Recurvebogen: ab etwa <b class="bogenlaenge"></b> Länge</p></div>' +
    '<p class="klein">Kennst du deine Armspannweite, stell sie statt der Körpergröße ein. Das ist genauer.</p>';
  var regler = feld.querySelector(".regler");

  function rechne() {
    var cm = Number(regler.value);
    var zoll = Math.round(cm / 2.5 / 2.54);   // 1 Zoll = 2,54 cm
    var bogen = BOGENLAENGEN.find(function (zeile) { return zoll <= zeile[0]; })[1];
    feld.querySelector(".groesse").innerHTML = cm + "&nbsp;cm";
    feld.querySelector(".auszug").innerHTML = zoll + "&nbsp;Zoll (" + Math.round(cm / 2.5) + "&nbsp;cm)";
    feld.querySelector(".bogenlaenge").innerHTML = bogen + "&nbsp;Zoll";
    regler.style.setProperty("--anteil", (cm - 110) + "%");   // Regler geht von 110 bis 210
    regler.setAttribute("aria-valuetext", cm + " Zentimeter");
  }
  regler.addEventListener("input", rechne);
  rechne();
};
