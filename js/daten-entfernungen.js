/*
  Inhalte: Entfernungen und Auflagen im Turnier
  ---------------------------------------------
  Übernommen aus der Miro-Tabelle "Entfernungen und Auflagen" (Stand 20.12.2026, 44 Zeilen).
  Quellen: DSB-Sportordnung (Stand 01.01.2027), DBSV-Wettkampfordnung 2026, DFBV-Sportordnung 09/2026.
*/

/* Bogenarten im Auswahlfeld */
var BOGENARTEN = {
  haeufig: ["Recurve", "Compound", "Blankbogen", "Langbogen", "Traditioneller Bogen"],
  weitere: ["Compound blank", "Jagdbogen", "Primitivbogen", "Kompositbogen", "Historischer Bogen", "Bowhunter", "Traditioneller Recurvebogen"]
};

var VERBAENDE = {
  DSB: "Deutscher Schützenbund",
  DBSV: "Deutscher Bogensportverband",
  DFBV: "Deutscher Feldbogensportverband"
};

/* Reihenfolge der Disziplinen im Ergebnis */
var DISZIPLINEN = ["Halle", "Im Freien", "Feldbogen", "3D"];

/* Gruppen und Texte, die in mehreren Zeilen vorkommen */
var RECURVE = ["Recurve"];
var COMPOUND = ["Compound"];
var BLANKBOGEN = ["Blankbogen"];
var DBSV_ALLE = ["Blankbogen", "Compound blank", "Jagdbogen", "Langbogen", "Primitivbogen", "Kompositbogen"];
var DBSV_TRADITIONELL = ["Langbogen", "Jagdbogen", "Primitivbogen", "Kompositbogen"];
var DBSV_BLANK = ["Blankbogen", "Compound blank"];
var DFBV_ALLE = ["Langbogen", "Traditioneller Recurvebogen", "Historischer Bogen", "Blankbogen", "Bowhunter"];
var AUFLAGE_FELD_DSB = "Feldauflage 20, 40, 60 oder 80 cm (kleine Auflage = kurze Entfernung)";
var AUFLAGE_FELD_DFBV = "Feldauflage 20, 35, 50 oder 65 cm (kleine Auflage = kurze Entfernung)";
var AUFLAGE_DREIFACH = "vertikale Dreifachauflage (40 cm); außerhalb von Meisterschaften auch 40 cm";
var AUFLAGE_3D = "3D-Tierfigur, 4 Größengruppen nach Größe der Trefferzone";

/* Je Zeile: Verband, Disziplin, Bogenarten, Alter von, Alter bis, Klasse, Entfernung, Auflage, Pfeile */
var ENTFERNUNGEN = [
  ["DSB", "Halle", RECURVE, 0, 10, "Recurve, unter 11 Jahre", "10 m", "80 cm", 30],
  ["DSB", "Halle", RECURVE, 11, 12, "Recurve, 11–12 Jahre", "18 m", "80 cm", 60],
  ["DSB", "Halle", RECURVE, 13, 14, "Recurve, 13–14 Jahre", "18 m", "60 cm", 60],
  ["DSB", "Halle", COMPOUND, 13, 14, "Compound, 13–14 Jahre", "18 m", "60 cm Spot (Ringe 6–10, X zählt 10)", 60],
  ["DSB", "Halle", BLANKBOGEN, 13, 14, "Blankbogen, 13–14 Jahre", "18 m", "60 cm", 60],
  ["DSB", "Halle", RECURVE, 15, 17, "Recurve, 15–17 Jahre", "18 m", "40 cm oder Las-Vegas-Dreifachauflage", 60],
  ["DSB", "Halle", BLANKBOGEN, 15, 99, "Blankbogen, ab 15 Jahre", "18 m", "40 cm", 60],
  ["DSB", "Halle", RECURVE, 66, 99, "Recurve, ab 66 Jahre", "18 m", "40 cm oder Las-Vegas-Dreifachauflage", 60],
  ["DSB", "Halle", RECURVE, 18, 65, "Recurve, 18–65 Jahre", "18 m", AUFLAGE_DREIFACH, 60],
  ["DSB", "Halle", COMPOUND, 15, 99, "Compound, ab 15 Jahre", "18 m", AUFLAGE_DREIFACH, 60],
  ["DSB", "Im Freien", RECURVE, 0, 10, "Recurve, unter 11 Jahre", "15 m", "80 cm", 36],
  ["DSB", "Im Freien", RECURVE, 11, 12, "Recurve, 11–12 Jahre", "25 m", "80 cm", 72],
  ["DSB", "Im Freien", RECURVE, 13, 14, "Recurve, 13–14 Jahre", "40 m", "122 cm", 72],
  ["DSB", "Im Freien", COMPOUND, 13, 14, "Compound, 13–14 Jahre", "40 m", "80 cm Spots", 72],
  ["DSB", "Im Freien", BLANKBOGEN, 13, 14, "Blankbogen, 13–14 Jahre", "30 m", "122 cm", 72],
  ["DSB", "Im Freien", RECURVE, 15, 17, "Recurve, 15–17 Jahre", "60 m", "122 cm", 72],
  ["DSB", "Im Freien", BLANKBOGEN, 15, 99, "Blankbogen, ab 15 Jahre", "50 m", "122 cm", 72],
  ["DSB", "Im Freien", COMPOUND, 15, 99, "Compound, ab 15 Jahre", "50 m", "80 cm 6-Ring-Auflage", 72],
  ["DSB", "Im Freien", RECURVE, 18, 49, "Recurve, 18–49 Jahre", "70 m", "122 cm", 72],
  ["DSB", "Im Freien", RECURVE, 50, 65, "Recurve, 50–65 Jahre", "60 m", "122 cm", 72],
  ["DSB", "Im Freien", RECURVE, 66, 99, "Recurve, ab 66 Jahre", "50 m", "122 cm", 72],
  ["DSB", "Feldbogen", RECURVE, 13, 14, "Gelber Pflock", "unbekannt 5–35 m, bekannt 5–40 m", AUFLAGE_FELD_DSB, 72],
  ["DSB", "Feldbogen", RECURVE, 15, 17, "Blauer Pflock", "unbekannt 5–45 m, bekannt 5–50 m", AUFLAGE_FELD_DSB, 72],
  ["DSB", "Feldbogen", RECURVE, 18, 99, "Roter Pflock", "unbekannt 10–55 m, bekannt 10–60 m", AUFLAGE_FELD_DSB, 72],
  ["DSB", "Feldbogen", BLANKBOGEN, 15, 17, "Gelber Pflock", "unbekannt 5–35 m, bekannt 5–40 m", AUFLAGE_FELD_DSB, 72],
  ["DSB", "Feldbogen", COMPOUND, 15, 17, "Blauer Pflock", "unbekannt 5–45 m, bekannt 5–50 m", AUFLAGE_FELD_DSB, 72],
  ["DSB", "Feldbogen", BLANKBOGEN, 18, 99, "Blauer Pflock", "unbekannt 5–45 m, bekannt 5–50 m", AUFLAGE_FELD_DSB, 72],
  ["DSB", "Feldbogen", COMPOUND, 18, 99, "Roter Pflock", "unbekannt 10–55 m, bekannt 10–60 m", AUFLAGE_FELD_DSB, 72],
  ["DSB", "3D", ["Blankbogen", "Langbogen", "Traditioneller Bogen"], 0, 99, "Blauer Pflock, alle Altersstufen", "5–30 m, unbekannt", AUFLAGE_3D, 48],
  ["DSB", "3D", ["Recurve", "Compound"], 0, 99, "Roter Pflock, alle Altersstufen", "5–45 m, unbekannt", AUFLAGE_3D, 48],
  ["DBSV", "Halle", DBSV_ALLE, 0, 12, "Bögen ohne Visier, bis 12 Jahre", "18 m oder 25 m", "18 m: 80 cm, 25 m: 122 cm", 60],
  ["DBSV", "Halle", DBSV_TRADITIONELL, 13, 15, "13–15 Jahre", "18 m oder 25 m", "18 m: 80 cm, 25 m: 122 cm", 60],
  ["DBSV", "Halle", DBSV_BLANK, 13, 15, "13–15 Jahre", "18 m oder 25 m", "18 m: 60 cm, 25 m: 80 cm", 60],
  ["DBSV", "Halle", DBSV_TRADITIONELL, 16, 99, "ab 16 Jahre", "18 m oder 25 m", "18 m: 60 cm, 25 m: 80 cm", 60],
  ["DBSV", "Halle", DBSV_BLANK, 16, 99, "ab 16 Jahre", "18 m oder 25 m", "18 m: 40 cm, 25 m: 60 cm", 60],
  ["DBSV", "Im Freien", DBSV_ALLE, 0, 12, "720er-Runde, bis 12 Jahre", "20 m", "122 cm", 72],
  ["DBSV", "Im Freien", DBSV_ALLE, 13, 15, "720er-Runde, 13–15 Jahre", "30 m", "122 cm", 72],
  ["DBSV", "Im Freien", ["Primitivbogen", "Kompositbogen"], 16, 99, "720er-Runde, ab 16 Jahre", "30 m", "122 cm", 72],
  ["DBSV", "Im Freien", ["Blankbogen", "Compound blank", "Jagdbogen", "Langbogen"], 16, 99, "720er-Runde, ab 16 Jahre", "40 m", "122 cm", 72],
  ["DFBV", "Halle", DFBV_ALLE, 0, 12, "alle Stilarten, bis 12 Jahre", "9,15 m (10 Yards)", "40 cm (wahlweise 5er-Spot-Auflage)", 60],
  ["DFBV", "Halle", DFBV_ALLE, 13, 99, "alle Stilarten, ab 13 Jahre", "18,30 m (20 Yards)", "40 cm (wahlweise 5er-Spot-Auflage)", 60],
  ["DFBV", "Feldbogen", DFBV_ALLE, 0, 12, "Schwarzer Pflock", "bekannt, 20 Fuß bis 30 Yards (ca. 6–27 m)", AUFLAGE_FELD_DFBV, 56],
  ["DFBV", "Feldbogen", DFBV_ALLE, 13, 16, "Blauer Pflock", "bekannt, 20 Fuß bis 50 Yards (ca. 6–46 m)", AUFLAGE_FELD_DFBV, 56],
  ["DFBV", "Feldbogen", DFBV_ALLE, 17, 99, "Weißer Pflock", "bekannt, 20 Fuß bis 80 Yards (ca. 6–73 m)", AUFLAGE_FELD_DFBV, 56]
];
