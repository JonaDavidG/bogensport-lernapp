/*
  Spinewert-Rechner – Rechenlogik
  ===============================
  Ablauf:
  1. Echtes Zuggewicht: Die Aufschrift auf dem Wurfarm gilt bei 28 Zoll Auszug.
     Pro Zoll Unterschied kommt 1/20 der Aufschrift dazu oder weg
     (Methode Vorderegger, zit. n. Knöfel 2026).
  2. Pfeillänge = Auszugslänge + 1 Zoll, auf ganze Zoll aufgerundet
     (World Archery 2015, S. 66; Forsch & Alles 2025, S. 45).
  3. Karbon: Spine-Bereich aus der Easton-Tabelle (Zeile = Zuggewicht,
     Spalte = Pfeillänge). Spitze 100 grain = Grundwert der Tabelle,
     deshalb keine Korrektur.
  4. Aluminium: über die Vergleichstabelle bei Forsch & Alles (S. 49).
  5. Holz: Der Spine entspricht dem Zuggewicht (Forsch & Alles, S. 48).

  Bewusst weggelassen (damit der Rechner einfach bleibt): Korrekturen für
  Spitzengewicht, Wurfarmmaterial, Bogengeschwindigkeit, Sehne.
*/

// ---------- Rechnen ----------

// Schritt 1: Aufschrift auf das echte Zuggewicht bei deinem Auszug umrechnen.
function echtesZuggewicht(aufschrift, auszug) {
  return aufschrift + (auszug - 28) * aufschrift / 20;
}

// Schritt 2: Pfeillänge = Auszug + 1 Zoll, aufgerundet auf ganze Zoll.
function pfeillaenge(auszug) {
  return Math.ceil(auszug + 1);
}

// Schritt 3: Zeile und Spalte in der Easton-Tabelle suchen.
function eastonKarbon(bogenart, zuggewicht, laenge) {
  const grenzen = EASTON_ZEILEN[bogenart];
  const lb = Math.round(zuggewicht);

  // Zeile: erste Zeile, deren Obergrenze das Zuggewicht nicht überschreitet.
  let zeile = grenzen.findIndex(function (grenze) { return lb <= grenze; });
  if (zeile === -1) {
    return { fehler: "Dein Zuggewicht ist höher, als die Tabelle reicht (bis " + grenzen[grenzen.length - 1] + " lbs)." };
  }

  // Spalte: Die Tabelle geht von 21 bis 34 Zoll.
  const spalte = EASTON_LAENGEN.indexOf(laenge);
  if (spalte === -1) {
    return { fehler: "Die Tabelle gilt für Pfeile von 21 bis 34 Zoll. Lass dich im Fachgeschäft beraten." };
  }

  // "1250-1050" in zwei Zahlen zerlegen. Einzelwert "2000" gilt für beide.
  const teile = EASTON_KARBON[zeile][spalte].split("-").map(Number);
  const weich = teile[0];
  const steif = teile.length > 1 ? teile[1] : teile[0];

  // Easton: Bei Recurve eher die weichere Seite des Bereichs wählen.
  // Bei Compound nehmen wir die Mitte des Bereichs, auf 50 gerundet.
  let empfehlung = weich;
  if (bogenart === "compound") {
    empfehlung = Math.round((weich + steif) / 2 / 50) * 50;
  }
  return { weich: weich, steif: steif, empfehlung: empfehlung };
}

// Schritt 4: Karbonwert in der Tabelle von Forsch & Alles nachschlagen.
function aluminiumWert(karbon) {
  const erste = VERGLEICH_FA[0];
  const letzte = VERGLEICH_FA[VERGLEICH_FA.length - 1];
  // Außerhalb der Tabelle (400 bis 1300) gibt es keinen genauen Vergleich.
  if (karbon > letzte.karbon + 50) return letzte.alu.replace("ca. ", "") + " oder weicher";
  if (karbon < erste.karbon - 50) return erste.alu + " oder steifer";
  // Sonst die nächstgelegene Zeile nehmen.
  let beste = erste;
  VERGLEICH_FA.forEach(function (zeile) {
    if (Math.abs(zeile.karbon - karbon) < Math.abs(beste.karbon - karbon)) beste = zeile;
  });
  return beste.alu;
}

// Schritt 5: Holz-Spine = Zuggewicht, in üblichen 5-lb-Gruppen.
function holzGruppe(zuggewicht) {
  const unten = Math.floor(Math.round(zuggewicht) / 5) * 5;
  return unten + "–" + (unten + 5) + " lbs";
}

// ---------- Oberfläche ----------

// Aktuelle Eingaben (Startwerte wie im Beispielrechner von Knöfel 2026).
const eingabe = { bogenart: "recurve", aufschrift: 30, auszug: 28 };

// Zahlen deutsch anzeigen: 26.5 -> "26,5"
function zahl(wert) {
  return String(Math.round(wert * 10) / 10).replace(".", ",");
}

// Eingabe lesen: Komma oder Punkt erlaubt. Gibt NaN zurück, wenn leer.
function leseZahl(feld) {
  return parseFloat(String(feld.value).replace(",", "."));
}

const feldAufschrift = document.getElementById("aufschrift");
const feldAuszug = document.getElementById("auszug");
let einheit = "zoll";  // Anzeige-Einheit der Auszugslänge; gerechnet wird immer in Zoll

// Grenzen in Zoll (gelten auch umgerechnet für cm)
const AUSZUG_MIN = 18, AUSZUG_MAX = 33;
const ZUG_MIN = 10, ZUG_MAX = 80;

function zeigeFehler(id, text) {
  const el = document.getElementById(id);
  el.textContent = text;
  el.hidden = !text;
}

// Liest beide Felder und prüft sie. Gibt true zurück, wenn beide Werte gültig sind.
function eingabenPruefen() {
  const zug = leseZahl(feldAufschrift);
  let ok = true;
  if (isNaN(zug) || zug < ZUG_MIN || zug > ZUG_MAX) {
    zeigeFehler("fehler-aufschrift", "Bitte gib eine Zahl zwischen " + ZUG_MIN + " und " + ZUG_MAX + " ein.");
    ok = false;
  } else {
    zeigeFehler("fehler-aufschrift", "");
    eingabe.aufschrift = zug;
  }

  const wert = leseZahl(feldAuszug);
  const zoll = einheit === "cm" ? wert / 2.54 : wert;
  if (isNaN(zoll) || zoll < AUSZUG_MIN || zoll > AUSZUG_MAX) {
    const grenzen = einheit === "cm"
      ? zahl(AUSZUG_MIN * 2.54) + " und " + zahl(AUSZUG_MAX * 2.54) + " cm"
      : AUSZUG_MIN + " und " + AUSZUG_MAX + " Zoll";
    zeigeFehler("fehler-auszug", "Bitte gib einen Wert zwischen " + grenzen + " ein.");
    ok = false;
  } else {
    zeigeFehler("fehler-auszug", "");
    eingabe.auszug = zoll;
  }

  // Umrechnung in die andere Einheit unter dem Feld anzeigen
  document.getElementById("auszug-umgerechnet").textContent = isNaN(zoll) ? "" :
    (einheit === "cm" ? "entspricht " + zahl(zoll) + " Zoll" : "entspricht " + zahl(zoll * 2.54) + " cm");

  return ok;
}

// Eingabe geändert: Das alte Ergebnis passt nicht mehr und klappt zu.
function eingabeGeaendert() {
  eingabenPruefen();
  document.getElementById("ergebnis").hidden = true;
}

// Knopf "Berechnen": Ergebnis aufklappen und in den sichtbaren Bereich holen.
function berechnen() {
  if (!eingabenPruefen()) {
    // Zum ersten ungültigen Feld springen
    const zugFalsch = !document.getElementById("fehler-aufschrift").hidden;
    (zugFalsch ? feldAufschrift : feldAuszug).focus();
    return;
  }
  zeigeErgebnis();
  const ergebnis = document.getElementById("ergebnis");
  ergebnis.hidden = false;
  ergebnis.focus({ preventScroll: true });
  const ruhig = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  ergebnis.scrollIntoView({ behavior: ruhig ? "auto" : "smooth", block: "start" });
}

function zeigeErgebnis() {
  const zug = echtesZuggewicht(eingabe.aufschrift, eingabe.auszug);
  const laenge = pfeillaenge(eingabe.auszug);
  const karbon = eastonKarbon(eingabe.bogenart, zug, laenge);

  document.getElementById("erg-laenge").textContent = laenge + " Zoll";
  document.getElementById("erg-laenge-cm").textContent = "(" + zahl(laenge * 2.54) + " cm)";

  const fehler = document.getElementById("erg-fehler");
  const spine = document.getElementById("erg-spine");
  if (karbon.fehler) {
    fehler.textContent = karbon.fehler;
    fehler.hidden = false;
    spine.hidden = true;
    return;
  }
  fehler.hidden = true;
  spine.hidden = false;

  document.getElementById("erg-karbon").textContent = karbon.empfehlung;
  document.getElementById("erg-karbon-bereich").textContent =
    karbon.weich === karbon.steif
      ? "Tabellenwert " + karbon.weich
      : "Bereich " + karbon.weich + " bis " + karbon.steif;
  document.getElementById("erg-alu").textContent = aluminiumWert(karbon.empfehlung);
  document.getElementById("erg-holz").textContent = holzGruppe(zug);
}

document.getElementById("berechnen").addEventListener("click", berechnen);
[feldAufschrift, feldAuszug].forEach(function (feld) {
  feld.addEventListener("input", eingabeGeaendert);
  feld.addEventListener("keydown", function (e) { if (e.key === "Enter") berechnen(); });
});

// Info-Icons: Erklärung zur Frage auf- und zuklappen
document.querySelectorAll(".info-knopf").forEach(function (knopf) {
  knopf.addEventListener("click", function () {
    const text = document.getElementById(knopf.getAttribute("aria-controls"));
    text.hidden = !text.hidden;
    knopf.setAttribute("aria-expanded", String(!text.hidden));
  });
});

// Einheit wechseln: Der Wert im Feld wird automatisch umgerechnet.
document.querySelectorAll('input[name="einheit"]').forEach(function (radio) {
  radio.addEventListener("change", function () {
    const wert = leseZahl(feldAuszug);
    einheit = radio.value;
    if (!isNaN(wert)) {
      const neu = einheit === "cm" ? wert * 2.54 : wert / 2.54;
      feldAuszug.value = Math.round(neu * 10) / 10;
    }
    // Schrittweite passend zur Einheit
    feldAuszug.step = einheit === "cm" ? "1" : "0.5";
    feldAuszug.min = einheit === "cm" ? String(Math.round(AUSZUG_MIN * 2.54)) : String(AUSZUG_MIN);
    feldAuszug.max = einheit === "cm" ? String(Math.round(AUSZUG_MAX * 2.54)) : String(AUSZUG_MAX);
    eingabeGeaendert();
  });
});

// Bogenart-Auswahl (zwei Radio-Buttons).
document.querySelectorAll('input[name="bogenart"]').forEach(function (radio) {
  radio.addEventListener("change", function () {
    eingabe.bogenart = radio.value;
    eingabeGeaendert();
  });
});

eingabenPruefen();
