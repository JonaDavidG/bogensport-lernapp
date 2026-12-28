/*
  Ansicht: Installationsanleitung (Wunsch J, 28.12.2026)
  ------------------------------------------------------
  Zeigt beim ersten Öffnen im Browser, wie man die Webseite als App auf den Startbildschirm legt.
  In der installierten App, auf der CD (file://) und in der Vorschau erscheint sie nicht von selbst.
  Danach findet man sie in den Einstellungen.

  Jeder Browser macht es etwas anders:
  - iPhone: geht nur von Hand über "Teilen". Safari und die anderen Browser haben den Knopf an verschiedenen Stellen.
  - Android: Chrome und verwandte Browser melden sich mit "beforeinstallprompt". Dann reicht ein Knopf in der App.
    Ohne diese Meldung zeigen wir den Weg über das Menü.
  - Browser in anderen Apps (z. B. Instagram) können nicht installieren: zuerst im richtigen Browser öffnen.
  Quellen: support.apple.com/de-de/guide/iphone/iphea86e5236/ios, web.dev/learn/pwa/installation (28.12.2026)
*/
var AnsichtInstallieren = (function () {

  var installieren = null;   // Meldung von Chrome, mit der wir das Installationsfenster öffnen können
  var fertig = false;        // gerade installiert
  var gewaehlt = "iphone";   // am Computer: welche Anleitung man sich ansieht

  /* Schritte je Browser. Die Namen der Menüpunkte unterscheiden sich je nach Version ein wenig. */
  var WEGE = {
    iphoneSafari: [
      "Tippe unten neben der Adresse auf " + ICON.menue + " oder " + ICON.punkte + " und dann auf „Teilen“. Siehst du dort schon " + ICON.teilen + ", tippe direkt darauf.",
      "Suche in der Liste den Eintrag " + ICON.plus + " mit dem Wort „Home-Bildschirm“. Fehlt er, tippe auf den runden Knopf mit dem Pfeil nach unten oder scrolle weiter.",
      "Lass „Als Web-App öffnen“ eingeschaltet und tippe auf „Hinzufügen“."
    ],
    iphoneAndere: [
      "Tippe in der Adressleiste auf " + ICON.teilen + ". Findest du es nicht, öffne diese Seite in Safari.",
      "Suche in der Liste den Eintrag " + ICON.plus + " mit dem Wort „Home-Bildschirm“.",
      "Tippe auf „Hinzufügen“."
    ],
    android: [
      "Tippe neben der Adresse auf " + ICON.punkteHoch + ".",
      "Wähle „Zum Startbildschirm hinzufügen“ oder „Installieren“.",
      "Bestätige mit „Installieren“ oder „Hinzufügen“."
    ],
    samsung: [
      "Tippe unten rechts auf " + ICON.menue + ".",
      "Wähle „Seite hinzufügen zu“ und dann „Startbildschirm“.",
      "Bestätige mit „Hinzufügen“."
    ],
    inAndererApp: [
      "Tippe oben rechts auf " + ICON.punkte + " oder " + ICON.punkteHoch + ".",
      "Wähle „Im Browser öffnen“.",
      "Dort zeigen wir dir, wie es weitergeht."
    ]
  };

  /* Welches Gerät und welcher Browser? Der Browser verrät es in seiner Kennung (userAgent). */
  function erkenne() {
    var k = navigator.userAgent;
    var iphone = /iPhone|iPad|iPod/.test(k) || (/Macintosh/.test(k) && navigator.maxTouchPoints > 1); // iPads geben sich als Mac aus
    var android = /Android/.test(k);
    if (!iphone && !android) return "computer";
    if (/Instagram|FBAN|FBAV|; wv\)/.test(k)) return "inAndererApp";
    if (iphone) return /CriOS|FxiOS|EdgiOS|GSA|OPT\//.test(k) ? "iphoneAndere" : "iphoneSafari";
    return /SamsungBrowser/.test(k) ? "samsung" : "android";
  }

  /* Läuft die Seite schon als App vom Startbildschirm? */
  function istInstalliert() {
    return navigator.standalone === true || window.matchMedia("(display-mode: standalone)").matches;
  }

  /* Von selbst nur online, im eigenen Browserfenster und bis jemand "Im Browser weitermachen" tippt */
  function beimStartNoetig() {
    return /^http/.test(location.protocol) && window.top === window && !istInstalliert() && !Speicher.einstellung("anleitungGesehen");
  }

  function zeige() {
    var browser = erkenne();
    var ausEinstellungen = App.zurueckZiel() === "#einstellungen";

    if (ausEinstellungen) App.setzeKopf(true);
    else { App.kopf.className = "kopf"; App.kopf.innerHTML = '<span class="platz"></span>'; }
    App.inhalt.className = "grosser-text installieren";
    App.inhalt.innerHTML =
      '<img class="app-symbol" src="symbole/symbol-180.png" alt="">' +
      (fertig ? App.titel("Geschafft!") + "<p>Schließe den Browser. Öffne die App ab jetzt über dieses Symbol auf deinem Startbildschirm.</p>"
        : App.titel("Hol dir die App auf dein Handy") + anleitung(browser));

    var weiter = ausEinstellungen || fertig ? "" : '<button class="knopf sekundaer" id="im-browser">Im Browser weitermachen</button>';
    var knopf = installieren && !fertig ? '<button class="knopf primaer" id="jetzt-installieren">App installieren</button>' : "";
    App.setzeFuss(knopf || weiter ? '<div class="abschluss-knoepfe">' + knopf + weiter + "</div>" : "");

    if (knopf) document.getElementById("jetzt-installieren").addEventListener("click", function () {
      installieren.prompt();     // öffnet das Fenster von Chrome, geht nur einmal
      installieren = null;
      zeige();
    });
    if (weiter) document.getElementById("im-browser").addEventListener("click", function () {
      Speicher.setzeEinstellung("anleitungGesehen", true);
      App.ersetze("#lernpfad");
    });
    App.inhalt.querySelectorAll("[data-geraet]").forEach(function (k) {
      k.addEventListener("click", function () { gewaehlt = k.dataset.geraet; zeige(); });
    });
  }

  function anleitung(browser) {
    if (installieren) return "<p>So öffnest du sie mit einem Tipp und siehst sie im ganzen Bildschirm.</p><p>Tippe unten auf „App installieren“.</p>";
    if (browser === "computer") return "<p>Die App ist für das Handy gemacht. Öffne diese Seite auf deinem Handy und folge den Schritten.</p>" +
      '<div class="geraetewahl">' + wahl("iphone", "iPhone") + wahl("android", "Android") + "</div>" +
      schritte(gewaehlt === "iphone" ? "iphoneSafari" : "android");
    return "<p>So öffnest du sie mit einem Tipp und siehst sie im ganzen Bildschirm.</p>" + schritte(browser) +
      (browser === "inAndererApp" ? "" : "<p>Öffne die App danach über das neue Symbol auf deinem Startbildschirm.</p>");
  }

  function wahl(name, text) {
    var an = gewaehlt === name;
    return '<button class="knopf ' + (an ? "primaer" : "sekundaer") + '" data-geraet="' + name + '" aria-pressed="' + an + '">' + text + "</button>";
  }

  function schritte(weg) {
    return '<ol class="aufzaehlung">' + WEGE[weg].map(function (s) { return "<li>" + s + "</li>"; }).join("") + "</ol>";
  }

  function neuZeichnen() { if (App.aktuelleAnsicht === "installieren") zeige(); }

  // Chrome meldet sich erst, wenn man die Seite kurz benutzt hat. Dann ersetzt der Knopf die Schritte.
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); installieren = e; neuZeichnen(); });
  window.addEventListener("appinstalled", function () { installieren = null; fertig = true; neuZeichnen(); });

  return { zeige: zeige, istInstalliert: istInstalliert, beimStartNoetig: beimStartNoetig };
})();
