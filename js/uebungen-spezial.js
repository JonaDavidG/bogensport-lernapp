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
  Höchstens sechs Fragen, danach entsteht die persönliche Liste zum Abhaken (Wunsch J, 27.12.2026).
  Frage 5 (blank oder mit Visier) kommt nur bei Recurve und Compound. Frage 6 schlägt das passende Zubehör vor.
  Alles bleibt im Browser gespeichert, damit die Liste im Laden noch da ist.
*/
var KAUFFRAGEN = [
  { id: "hand", frage: "Mit welcher Hand ziehst du die Sehne?", antworten: [["rechts", "Rechts"], ["links", "Links"], ["unklar", "Weiß ich nicht"]] },
  { id: "person", frage: "Für wen ist der Bogen?", antworten: [["15", "Frau, eher wenig Kraft"], ["20", "Frau, normale Kraft"],
    ["20-mann", "Mann, eher wenig Kraft"], ["30", "Mann, normale Kraft"], ["jugend", "Jugendliche Person"]] },   // Zahl = Richtwert in lbs
  { id: "auszug", frage: "Kennst du deine Auszugslänge?", zahl: "Zoll", min: 15, max: 35, schaetzen: true, antworten: [["unklar", "Nein, kenne ich nicht"]] },
  { id: "bogen", frage: "Weißt du schon, welche Bogenart?", antworten: [["Recurvebogen", "Recurve"], ["Langbogen", "Langbogen"], ["Compoundbogen", "Compound"], ["unklar", "Weiß ich nicht"]] },
  { id: "art", frage: "Wie willst du schießen?", nurBei: ["Recurvebogen", "Compoundbogen"],
    antworten: [["blank", "Blank, ohne Visier"], ["visier", "Mit Visier und Anbauteilen"], ["unklar", "Weiß ich nicht"]] },
  { id: "zubehoer", frage: "Welches Zubehör brauchst du?", zubehoer: true }
];

/*
  Zubehör für Frage 6: [Name, wozu, wichtig, fuer]
    wichtig  true = schon angehakt
    fuer     für welche Bögen, ohne Angabe für alle. Die Namen macht bogenTyp() aus den Fragen 4 und 5.
  Quellen: Forsch & Alles S. 27, 31, 54-62, 116-117, 133; World Archery Coaching Manual S. 263-265 und Glossar S. 25-31;
  DSB-Sportordnung Teil 6 S. 7-9 und 15. Tasche, Bogenständer, Pfeilröhre und die Auswahl der wichtigen Teile: Vorschlag, ohne Quelle.
*/
var RECURVE = ["recurve-blank", "recurve-visier"], COMPOUND = ["compound-blank", "compound-visier"];
var MIT_VISIER = ["recurve-visier", "compound-visier"];
var ZUBEHOER = [
  { gruppe: "Zum Schießen", teile: [
    ["Pfeile", "passend zu Bogen und Auszugslänge", true],
    ["Tab oder Schießhandschuh", "schützt die Finger der Zughand", true, ["langbogen", "einstieg", "compound-blank"].concat(RECURVE)],
    ["Release", "löst die Sehne für dich", true, ["compound-visier"]],
    ["Armschutz", "schützt den Bogenarm vor der Sehne", true],
    ["Köcher", "hält deine Pfeile", true],
    ["Brustschutz", "hält lockere Kleidung von der Sehne weg", false],
    ["Bogenschlinge oder Fingerschlinge", "fängt den Bogen nach dem Schuss auf", false, RECURVE.concat(COMPOUND)]
  ] },
  { gruppe: "Für den Bogen", teile: [
    ["Pfeilauflage", "darauf liegt der Pfeil", true, ["einstieg"].concat(RECURVE, COMPOUND)],
    ["Visier", "zum Zielen", true, ["recurve-visier"]],
    ["Visier mit Scope", "Zielhilfe mit Lupe und Wasserwaage", true, ["compound-visier"]],
    ["Peep", "kleines Loch in der Sehne zum Durchschauen", true, ["compound-visier"]],
    ["D-Loop", "Schlaufe an der Sehne für das Release", true, ["compound-visier"]],
    ["Stabilisator", "hält den Bogen beim Zielen ruhig", false, MIT_VISIER],
    ["Button", "seitliche Anlage zum Einstellen des Pfeilflugs", false, RECURVE],
    ["Klicker", "klickt, wenn du weit genug gezogen hast", false, ["recurve-visier"]],
    ["Geräuschdämpfer", "macht die Sehne leiser", false, ["langbogen", "recurve-blank"]]
  ] },
  { gruppe: "Aufbauen und pflegen", teile: [
    ["Spannschnur", "zum sicheren Aufspannen", true, ["langbogen", "einstieg"].concat(RECURVE)],
    ["Sehnenchecker", "misst Standhöhe und Nockpunkt", true],
    ["Sehnenwachs", "schützt die Fäden der Sehne", true],
    ["Ersatzsehne", "falls eine Sehne kaputtgeht", false, ["langbogen", "einstieg"].concat(RECURVE)],
    ["Multitool oder Inbusschlüssel", "zum Einstellen und Festschrauben", false],
    ["Ersatzteile für Pfeile", "Spitzen, Nocken, Federn und Kleber", false]
  ] },
  { gruppe: "Für Training und Transport", teile: [
    ["Bogentasche oder Bogenkoffer", "schützt den Bogen unterwegs", true],
    ["Pfeilröhre", "schützt die Pfeile unterwegs", false],
    ["Bogenständer", "zum Ablegen zwischen den Passen", false],
    ["Pfeilzieher", "für Pfeile, die fest stecken", false],
    ["Pfeilsucher", "Haken für Pfeile im Gras oder Laub", false],
    ["Fernglas", "um Treffer auf große Entfernung zu sehen", false],
    ["Zielscheibe und Pfeilfangnetz", "nur, wenn du einen eigenen Platz hast", false],
    ["Übungsband", "zum Üben ohne Bogen", false],
    ["Feste Schuhe, Regenschutz, Zeckenspray", "für draußen im Gelände", false]
  ] }
];

/* Fragen 4 und 5 → Name für das Feld "fuer". Wer es noch nicht weiß, startet mit der einfachen Ausstattung. */
function bogenTyp(a) {
  if (a.bogen === "Langbogen") return "langbogen";
  if (a.bogen === "Recurvebogen") return a.art === "visier" ? "recurve-visier" : "recurve-blank";
  if (a.bogen === "Compoundbogen") return a.art === "blank" ? "compound-blank" : "compound-visier";   // Compound wird meist mit Visier geschossen
  return "einstieg";   // Take-Down-Recurve als Übungsbogen
}

/* Alle Gruppen, aber nur mit den Teilen, die zu diesem Bogen passen */
function passendesZubehoer(typ) {
  return ZUBEHOER.map(function (g) {
    return { gruppe: g.gruppe, teile: g.teile.filter(function (t) { return !t[3] || t[3].indexOf(typ) >= 0; }) };
  }).filter(function (g) { return g.teile.length > 0; });
}

/* Antworten → Gruppen der Checkliste, jeweils mit ihren Punkten */
function kaufliste(a, zubehoer) {
  var bogen = [];
  bogen.push(a.bogen === "unklar" ? "Take-Down-Recurve als Übungsbogen" : a.bogen + (a.art === "visier" ? " mit Visier" : a.art === "blank" ? ", blank geschossen" : ""));
  if (a.art === "unklar" && a.bogen !== "Langbogen" && a.bogen !== "unklar") bogen.push("Beraten lassen: blank oder mit Visier schießen?");
  bogen.push({ rechts: "Rechtshandbogen", links: "Linkshandbogen", unklar: "Im Laden Hand und Auge testen lassen" }[a.hand]);
  // Beim Compoundbogen keine Zahl: Die Rollen nehmen einen Teil der Kraft ab, Richtwerte dafür nennen unsere Quellen nicht
  if (a.bogen === "Compoundbogen") bogen.push("Zuggewicht im Laden bestimmen lassen, lieber schwächer");
  else if (a.person === "jugend") bogen.push("Zuggewicht im Laden nach Alter und Kraft bestimmen lassen, lieber schwächer");
  else bogen.push("Zuggewicht bis ca. " + parseInt(a.person, 10) + "&nbsp;lbs, lieber schwächer");
  if (a.auszug === "unklar") bogen.push("Auszugslänge im Laden mit einem Messpfeil messen lassen");
  else if (a.auszug.indexOf("geschätzt") === 0) {
    bogen.push("Auszugslänge: etwa " + a.auszug.split(" ")[1] + "&nbsp;Zoll (geschätzt)");
    bogen.push("Auszugslänge im Fachgeschäft noch einmal kontrollieren lassen");
  } else bogen.push("Auszugslänge: " + a.auszug.replace(".", ",") + "&nbsp;Zoll");

  var liste = [{ gruppe: "Dein Bogen", punkte: bogen },
    { gruppe: "Im Laden ausprobieren", punkte: ["Bogen in der Hand halten und probeschießen", "Liegt der Griff gut in der Hand?", "Kann ich ihn ohne Mühe ziehen?"] }];
  passendesZubehoer(bogenTyp(a)).forEach(function (g) {
    var punkte = g.teile.map(function (t) { return t[0]; }).filter(function (name) { return zubehoer.indexOf(name) >= 0; });
    if (punkte.length) liste.push({ gruppe: g.gruppe, punkte: punkte });
  });
  return liste;
}

Uebungen.FORMATE["Checkliste"] = function (feld) {
  var stand = Speicher.einstellung("checkliste") || {};
  if (!stand.fertig) stand = { antworten: {}, zubehoer: [], haken: [] };   // auch Listen aus der ersten Fassung beginnen neu
  var nr = 0;
  if (stand.fertig) zeigeListe(); else zeigeFrage();

  function sichere() { Speicher.setzeEinstellung("checkliste", stand); }

  /* Frage 5 entfällt bei Langbogen und "Weiß ich nicht" */
  function fragen() {
    return KAUFFRAGEN.filter(function (f) { return !f.nurBei || !stand.antworten.bogen || f.nurBei.indexOf(stand.antworten.bogen) >= 0; });
  }

  function zeigeFrage() {
    var f = fragen()[nr];
    var bisher = stand.antworten[f.id];
    var bisherZahl = Number(bisher) ? bisher.replace(".", ",") : "";
    feld.innerHTML = '<p class="zaehler">Frage ' + (nr + 1) + " von " + fragen().length + "</p><p><b>" + f.frage + "</b></p>" +
      (f.zahl ? '<div class="zahlfeld"><input type="text" inputmode="decimal" id="kaufzahl" aria-label="' + f.frage + " Angabe in " + f.zahl + '" value="' + bisherZahl + '"><span>' + f.zahl + '</span><button class="knopf primaer">Weiter</button></div>' +
        '<p class="fehler" role="alert" hidden>Gib eine Zahl von ' + f.min + " bis " + f.max + " ein.</p>" : "") +
      (f.zubehoer ? zubehoerHtml() : "") +
      '<div class="antworten">' +
        (f.schaetzen ? '<button class="knopf sekundaer schaetzen" aria-expanded="false">Auszugslänge schätzen</button><div class="schaetzfeld" hidden></div>' : "") +
        (f.antworten || []).map(function (a) {
          return '<button class="knopf sekundaer" data-antwort="' + a[0] + '" aria-pressed="' + (bisher === a[0]) + '">' + a[1] + "</button>";
        }).join("") + "</div>" + (nr ? '<button class="textknopf">' + ICON.links + "Vorige Frage</button>" : "");

    feld.querySelectorAll("[data-antwort]").forEach(function (k) {
      k.addEventListener("click", function () { antworte(k.dataset.antwort); });
    });
    if (nr) feld.querySelector(".textknopf").addEventListener("click", function () { nr--; zeigeFrage(); });
    if (f.zahl) starteZahl(f);
    if (f.schaetzen) starteSchaetzen();
    if (f.zubehoer) feld.querySelector(".fertig").addEventListener("click", function () {
      stand.zubehoer = [];
      feld.querySelectorAll("[data-teil]:checked").forEach(function (k) { stand.zubehoer.push(k.dataset.teil); });
      stand.fertig = true;
      stand.haken = [];
      sichere();
      Feedback.richtig();
      zeigeListe();
      feld.scrollIntoView({ block: "start" });   // die Frage war lang, die Liste soll oben beginnen
    });
  }

  function starteZahl(f) {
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

  /* Das Mini-Tool aus Abschnitt 4 klappt unter dem Knopf auf. Geschätzte Werte werden gemerkt als "geschätzt 27". */
  function starteSchaetzen() {
    var knopf = feld.querySelector(".schaetzen");
    var platz = feld.querySelector(".schaetzfeld");
    knopf.addEventListener("click", function () {
      platz.hidden = !platz.hidden;
      knopf.setAttribute("aria-expanded", !platz.hidden);
      if (platz.innerHTML) return;
      platz.innerHTML = '<div class="uebung-feld minitool"></div><button class="knopf primaer">Wert übernehmen</button>';
      Uebungen.starte(platz.firstChild, { art: "Auszugslänge schätzen" });
      platz.lastChild.addEventListener("click", function () { antworte("geschätzt " + schaetzeAuszug(platz.querySelector(".regler").value)); });
    });
  }

  function zubehoerHtml() {
    return "<p>Das Wichtigste ist schon angehakt.</p>" + passendesZubehoer(bogenTyp(stand.antworten)).map(function (g) {
      return '<p class="kaufgruppe">' + g.gruppe + '</p><ul class="kaufliste auswahl">' + g.teile.map(function (t) {
        return '<li><label><input type="checkbox" data-teil="' + t[0] + '"' + (t[2] ? " checked" : "") + "><span>" + t[0] + '<span class="wozu">' + t[1] + "</span></span></label></li>";
      }).join("") + "</ul>";
    }).join("") + '<button class="knopf primaer fertig">Checkliste erstellen</button>';
  }

  function antworte(wert) {
    var id = fragen()[nr].id;
    stand.antworten[id] = wert;
    if (id === "bogen") delete stand.antworten.art;   // Frage 5 gehört zur neuen Bogenart
    nr++;
    zeigeFrage();
  }

  function zeigeListe() {
    feld.innerHTML = "<p><b>Deine Checkliste für den Laden</b></p>" + kaufliste(stand.antworten, stand.zubehoer).map(function (g) {
      return '<p class="kaufgruppe">' + g.gruppe + '</p><ul class="kaufliste">' + g.punkte.map(function (punkt) {
        return '<li><label><input type="checkbox" value="' + punkt + '"><span>' + punkt + "</span></label></li>";
      }).join("") + "</ul>";
    }).join("") + '<p class="klein">Die Liste bleibt auf deinem Gerät gespeichert. Du findest sie auch im Tab Tools.</p>' +
      '<button class="knopf sekundaer">Fragen neu beantworten</button>';
    feld.querySelectorAll("input").forEach(function (k) {
      k.checked = stand.haken.indexOf(k.value) >= 0;
      k.addEventListener("change", function () {
        stand.haken = stand.haken.filter(function (h) { return h !== k.value; });
        if (k.checked) stand.haken.push(k.value);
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

/* Körpergröße oder Armspannweite in cm → Auszugslänge in ganzen Zoll (1 Zoll = 2,54 cm) */
function schaetzeAuszug(cm) { return Math.round(cm / 2.5 / 2.54); }

Uebungen.FORMATE["Auszugslänge schätzen"] = function (feld) {
  feld.innerHTML = '<label class="regler-name">Deine Körpergröße: <span class="groesse"></span>' +
      '<input class="regler" type="range" min="110" max="210" step="1" value="170"></label>' +
    '<div class="schaetzung" aria-live="polite"><p>Auszugslänge: etwa <b class="auszug"></b></p>' +
    '<p>Recurvebogen: ab etwa <b class="bogenlaenge"></b> Länge</p></div>' +
    '<p class="klein">Kennst du deine Armspannweite, stell sie statt der Körpergröße ein. Das ist genauer.</p>';
  var regler = feld.querySelector(".regler");

  function rechne() {
    var cm = Number(regler.value);
    var zoll = schaetzeAuszug(cm);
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
