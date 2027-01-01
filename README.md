# bogensport-lernapp
Lernanwendung für Einsteiger im Bogensport, welche im Rahmen meiner Digital Media Bachelorarbeit etwickelt wurde. 

## App starten

- **Ohne Internet / von der CD:** `index.html` per Doppelklick im Browser öffnen. Es wird kein Server gebraucht.
- **Online:** über GitHub Pages (Adresse siehe Repository-Einstellungen > Pages).
- Am besten auf dem Smartphone oder im Browser mit schmaler Fensterbreite (ca. 390 px) ansehen.

## Aufbau

| Ordner / Datei | Inhalt |
|---|---|
| `index.html` | Rahmen der App, lädt alle Skripte |
| `css/app.css` | Gestaltung (Farben, Schrift, Abstände) |
| `js/daten-lektionen.js` | **Inhalte**: Wissensbereiche und Lektionen mit ihren Abschnitten |
| `js/daten-glossar.js` | Glossar |
| `js/daten-entfernungen.js` | Tabelle Entfernungen und Auflagen je Verband, Bogenart und Alter |
| `js/uebungen.js`, `js/uebungen-spezial.js` | die 9 Übungsformate |
| `js/bilder.js` | Liste aller Bilder: hier eigene Fotos eintragen, bis dahin steht ein Platzhalter |
| `js/speicher.js` | Lernstand und Einstellungen im Browser (localStorage) |
| `js/suche.js` | Fehlertolerante Suche im Glossar |
| `js/zielscheibe.js` | Fortschritts-Zielscheibe |
| `js/feedback.js` | Ton und Vibration bei Übungen |
| `js/ansicht-*.js` | je eine Ansicht: Lernpfad, Fortschritt, Tools, Entfernungen, Glossar, Lektion (mit Sperrseite), Einstellungen, Installationsanleitung, Onboarding |
| `js/wischen.js` | Wischen vom Bildschirmrand: Tabs wechseln, aus Lektionen hinaus |
| `js/festhalten.js` | verhindert, dass sich die Seite über ihr Ende hinaus ziehen lässt |
| `js/hochformat.js` | Hält man ein Handy quer, dreht sich der Inhalt zurück: Die App bleibt im Hochformat stehen |
| `js/app.js` | Steuerung: welche Ansicht gezeigt wird |
| `js/icons.js` | Icons |
| `app.webmanifest`, `symbole/` | Name und Symbol der installierten App (noch Platzhalter) |
| `werkzeuge/` | eigenständige Werkzeuge (z. B. Spinewert-Rechner) |
| `schrift/` | Schrift Atkinson Hyperlegible Next |

Reines HTML, CSS und JavaScript, ohne Framework und ohne Build-Schritt.
Der Lernstand bleibt nur auf dem Gerät; es gibt keine Anmeldung und keinen Server.

## Lizenzen

Fremde Bausteine (Icons, Schrift) und ihre Lizenzen stehen in [LIZENZEN.md](LIZENZEN.md).
