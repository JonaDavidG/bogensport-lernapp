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
    return { fehler: "Dein Zuggewicht ist höher, als die Tabelle reicht (bis " + grenzen[grenzen.length - 1] + " lb)." };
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
  return unten + "–" + (unten + 5) + " lb";
}

// ---------- Oberfläche ----------

// Aktuelle Eingaben (Startwerte wie im Beispielrechner von Knöfel 2026).
const eingabe = { bogenart: "recurve", aufschrift: 30, auszug: 28 };

// Zahlen deutsch anzeigen: 26.5 -> "26,5"
function zahl(wert) {
  return String(Math.round(wert * 10) / 10).replace(".", ",");
}

function zeigeErgebnis() {
  const zug = echtesZuggewicht(eingabe.aufschrift, eingabe.auszug);
  const laenge = pfeillaenge(eingabe.auszug);
  const karbon = eastonKarbon(eingabe.bogenart, zug, laenge);

  document.getElementById("wert-aufschrift").textContent = eingabe.aufschrift;
  document.getElementById("wert-auszug").textContent = zahl(eingabe.auszug);
  document.getElementById("auszug-cm").textContent = zahl(eingabe.auszug * 2.54) + " cm";

  document.getElementById("erg-zug").textContent = zahl(zug) + " lb";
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

// Plus/Minus-Knöpfe: data-feld, data-schritt, data-min, data-max stehen im HTML.
document.querySelectorAll("[data-feld]").forEach(function (knopf) {
  knopf.addEventListener("click", function () {
    const feld = knopf.dataset.feld;
    const neu = eingabe[feld] + Number(knopf.dataset.schritt);
    eingabe[feld] = Math.min(Number(knopf.dataset.max), Math.max(Number(knopf.dataset.min), neu));
    zeigeErgebnis();
  });
});

// Bogenart-Auswahl (zwei Radio-Buttons).
document.querySelectorAll('input[name="bogenart"]').forEach(function (radio) {
  radio.addEventListener("change", function () {
    eingabe.bogenart = radio.value;
    zeigeErgebnis();
  });
});

zeigeErgebnis();
