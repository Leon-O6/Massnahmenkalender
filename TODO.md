# TODO – Massnahmenkalender

Ich kannte dieses Repo nicht und habe es einmal komplett durchgesehen. Hier ist eine
Zusammenfassung, was die App macht, und eine Liste an Dingen, die mir aufgefallen sind.

## Was ist das für ein Projekt?

Eine Electron-Desktop-App (Windows) zur Planung von Ausbildungs-/Umschulungsmaßnahmen
("Maßnahmenkalender"): Man malt Kalendertage in Kategorien ein (FtU, FpU, BLP, MFZ …),
die App rechnet Unterrichtseinheiten (UE) gegen Soll-Werte und deutsche Feiertage
(je Bundesland) und kann daraus Excel-Dateien, Word-"Kalendarien" und "Klassenbuch"-
Dokumente exportieren (XLSX/DOCX werden direkt als XML/ZIP im Browser gebaut, ohne
Server). Der komplette Code (HTML/CSS/JS, ca. 1700 Zeilen + eingebettete Word/Excel-
Vorlagen als Base64) steckt in einer einzigen `index.html` (~1,3 MB), `main.js` ist nur
der dünne Electron-Wrapper drumherum. Ein GitHub-Actions-Workflow baut daraus bei jedem
Push auf `main` automatisch eine Windows-.exe.

## Gefundene Probleme / Bugs

- [ ] **`numMonths` beim Laden einer JSON-Datei nicht validiert** (`index.html`,
  `loadJsonFile`, ca. Zeile 699): Beim manuellen Eintippen wird der Wert auf 1–36
  begrenzt, beim Laden einer gespeicherten Datei (`data.numMonths||12`) nicht. Eine
  manipulierte oder fehlerhafte JSON-Datei mit z. B. `numMonths: 9999` könnte die
  Kalender-Darstellung sehr langsam machen oder zum Hängen bringen.
- [ ] **App hängt für den Export von JSZip an einem CDN** (`index.html` Zeile 218:
  `<script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js">`).
  Das ist eine Desktop-App, die auch offline laufen soll – ohne Internetverbindung
  (oder wenn cdnjs.cloudflare.com blockiert/down ist) funktionieren Excel-, Kalendarium-
  und Klassenbuch-Export nicht. Besser: `jszip.min.js` lokal ins Repo legen und ohne
  externe URL einbinden.
- [ ] **Kein globales Error-Handling.** Es gibt kein `window.onerror` /
  `unhandledrejection`-Handling; nur an einzelnen Stellen `try/catch` (5× im ganzen
  Code) und `alert(...)` (13×). Bei einem unerwarteten Fehler (z. B. beim Laden einer
  kaputten JSON-Datei außerhalb des einen abgesicherten `catch`-Blocks) sieht der
  Nutzer im schlimmsten Fall nur eine leere/eingefrorene Oberfläche ohne Hinweis.

## Repo-Hygiene

- [ ] **Kein `.gitignore`.** Wenn lokal `npm install` ausgeführt wird, landet
  `node_modules/` sonst leicht versehentlich im nächsten Commit. Sollte mindestens
  `node_modules/`, `dist/`, `.DS_Store` ausschließen.
- [ ] **Keine `package-lock.json`.** Der CI-Workflow macht `npm install` (nicht
  `npm ci`), d. h. die Build-Abhängigkeiten (Electron, electron-builder) sind nicht
  auf exakte Versionen gepinnt – Builds sind dadurch nicht zu 100 % reproduzierbar.
- [ ] **Keine Lizenzangabe** (weder `LICENSE`-Datei noch `license`-Feld in
  `package.json`). Falls die App/der Quellcode weitergegeben werden soll, wäre eine
  Lizenz sinnvoll (oder bewusst "private" markieren).
- [ ] **`package.json` ohne `author`/`repository`/`description`-Details** und ohne
  App-Icon (`build.win` in `package.json` hat kein `icon`). Ohne eigenes Icon nutzt
  die gebaute .exe das Standard-Electron-Icon.
- [ ] **README ist minimal** (nur Titel, 1 Zeile). Für ein Projekt, das man
  weitergeben will, wären ein paar Sätze hilfreich: was die App macht, wie man sie
  baut/startet (`npm install`, `npm start`), wo man die fertige .exe aus den
  GitHub-Actions-Artefakten herunterlädt.

## Sonstiges, das mir aufgefallen ist

- [ ] **Fest einprogrammierte Feedback-Adresse** `martin.hummel@arvaport.de` in
  `sendFeedback()` (`index.html` Zeile 1353) – jede Rückmeldung über den
  "Feedback senden"-Button in der App geht per `mailto:` an diese Adresse. Falls das
  nicht (mehr) die richtige Kontaktadresse ist, sollte sie angepasst werden.
- [ ] **Keine Tests, keine Lint-Konfiguration.** Bei ~1500 Zeilen Business-Logik in
  einer einzigen `<script>`-Datei (Excel-/Word-XML-Erzeugung, Feiertagsberechnung,
  Kalenderlogik) gibt es keinerlei automatisierte Tests. Fehler fallen aktuell nur
  durch manuelles Ausprobieren auf.
- [ ] **GitHub-Actions-Workflow baut nur bei Push auf `main`,** nicht bei Pull
  Requests (`.github/workflows/build.yml`). Falls künftig mit Branches/PRs gearbeitet
  wird, würde ein Build-Check auch auf PRs helfen, kaputte Änderungen früh zu
  erkennen.
- [ ] **Alles in einer 1700-Zeilen-Datei.** Funktional ok für ein Ein-Personen-Tool,
  aber falls das Projekt wächst, wäre eine Aufteilung (z. B. eigene Dateien für
  Feiertagslogik, Excel-Export, Word-Export, Kalender-Rendering) langfristig
  wartungsfreundlicher.

## Positiv aufgefallen

- Die Feiertagsberechnung (Ostern-Algorithmus, bundeslandspezifische Feiertage) sieht
  sauber und vollständig implementiert aus.
- Escaping von Nutzereingaben (`esc()`) wird bei der XML/HTML-Ausgabe konsequent
  verwendet – keine offensichtlichen XSS-Lücken gefunden.
- Electron-Fenster wird ohne unsichere `webPreferences` (kein `nodeIntegration`)
  erstellt, d. h. es werden die sicheren Electron-Standardeinstellungen genutzt.
