# Projektanweisungen

Die ergänzenden Implementierungsregeln in `agent.md` lesen.

## Spielekern

**Spiele gelten für beide Apps.** mathTrainer und der Vokabeltrainer (`../vocuabulator`) teilen sich alle Spiele über `../arcade-core`.
Jede Spieländerung und jedes neue Spiel gehört in `../arcade-core/src` und muss in **beiden** Apps eingespielt, getestet und
versioniert werden. Vor dem Arbeiten `../arcade-core/AGENTS.md` lesen (Checkliste); Aufgabe erst abschließen, wenn beide Apps grün sind.

Alle 20 Spiele liegen in `arcade/` (`runtime.js`, `records.js`, `arcade-extra.js`, `frog-punch.js`, `chicken-shooter.js`, `kiosk.js`, `kiosk-art.js`, `arcade.css`). Diese Dateien sind erzeugte Kopien von `Agentic/arcade-core/src` (gemeinsam mit Vocabulator): nur dort bearbeiten, dann `python3 ../arcade-core/sync.py .` ausführen (`--check` prüft nur), alle `tests/*.test.js` laufen lassen und die Version in `index.html` und `sw.js` erhöhen (je uncommittetem Release nur einmal gegenüber HEAD; keine `?v=`-Adressen für Spieldateien). `tests/arcade-sync.test.js` schlägt bei handbearbeiteten Kopien fehl. Eigene Regeln (fünf Minuten für Bricks/2048/Merge/Hafen, ein Versuch dort, keine Zeitverlängerung) stehen im Host-Objekt `arcadeHost` in `app.js`; `tests/arcade-rules.test.js` sichert sie. Der Kern liegt in einem öffentlichen Repository: keine privaten Daten, Namen, Adressen oder lokalen Pfade. Schneefahrt-Verfolger: nur Berührung kostet einen Versuch, Tempo höchstens 140 % des Grundtempos (`tests/arcade-snow.test.js`). Die Angaben zu `arcade-extra.js`, `app.js` und Spielen in `agent.md` gelten sinngemäß für `arcade/`.

<!-- project-documentation -->
## Lernstoff Klasse 4

`grade4.js` (Aufgaben), `lessons.js` (Merksätze, Bilder), `adaptive.js` (Lernweg, adaptive Auswahl, reine Logik) und `journey.js` (Gipfelweg, Wanderfreund) laden zwischen `curriculum.js` und `app.js`. Neues Kapitel: Generator, Erklärung in `lessons.js`, Etappe in `adaptive.js`, Schaltfläche in `index.html`, Bereich in `PLAN_GROUPS`; neue Modi in `SESSION_MODES` nur anhängen. Farben der Rechenarten überall gleich. Bei Sachaufgaben darf nur ein angebotener Rechenweg stimmen. Höhe am Gipfelweg nie senken, das Tier macht keine Vorwürfe. Aufgaben „Welche Einheit passt?“ bleiben auf Wunsch entfernt. `tests/learning-path.test.js` sichert diese Regeln.

## Dokumentation bei Änderungen

Bei jeder Projektanpassung den Skill `project-documentation` verwenden. Hauptquelle: die `SKILL.md` des Skills im lokal eingerichteten Skill-Marketplace (Pfad steht in der lokalen Umgebung, nicht hier).
README.md anhand der geänderten Implementierung inhaltlich pflegen, belegte Version und
letztes Projekt-/README-Änderungsdatum im Header nachführen und `../manuals/mathTrainer-Dokumentation.html`
im selben Arbeitsschritt neu erzeugen. Technische Einheiten mit Ablauf, Datenmodell,
Schnittstellen und Fehlerverhalten erklären; vorhandene private Daten nicht veröffentlichen.
Zugehörige Medien ausschließlich unter `../manuals/mathTrainer-assets/` ablegen; andere Dokumentationen nicht überschreiben. HTML nicht von Hand bearbeiten. Doku-Abhängigkeit: `scripts/requirements-docs.txt`.
Aus dem Projektordner mit einer Umgebung, in der diese Abhängigkeit installiert ist:
`python3 scripts/build_docs.py` und `python3 scripts/build_docs.py --check` ausführen.
Der Check erkennt veraltete HTML-/Quellstände, ersetzt keinen Inhaltsreview.
Lokale Doku-Erzeugung erlaubt keine automatische Veröffentlichung oder Pi-Bereitstellung.
<!-- /project-documentation -->

## Agent skills

### Issue tracker

Issues und Specs liegen lokal als Markdown unter `.scratch/<feature>/`. Siehe `docs/agents/issue-tracker.md`.

### Triage labels

Standard-Labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. Siehe `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` und `docs/adr/` im Wurzelverzeichnis. Siehe `docs/agents/domain.md`.
