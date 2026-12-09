# Projektanweisungen

Die ergänzenden Implementierungsregeln in `agent.md` lesen. Dort ist der Satz, es gebe keine automatisierten Tests, überholt; vorhandene Tests stehen in README.md.

## Spielekern

**Spiele gelten für beide Apps.** mathTrainer und der Vokabeltrainer (`../vocuabulator`) teilen sich alle Spiele über `../arcade-core`.
Jede Spieländerung und jedes neue Spiel gehört in `../arcade-core/src` und muss in **beiden** Apps eingespielt, getestet und
versioniert werden. Vor dem Arbeiten `../arcade-core/AGENTS.md` lesen (Checkliste); Aufgabe erst abschließen, wenn beide Apps grün sind.

Alle 19 Spiele liegen in `arcade/` (`runtime.js`, `records.js`, `arcade-extra.js`, `frog-punch.js`, `chicken-shooter.js`). Diese Dateien sind erzeugte Kopien von `Agentic/arcade-core/src` (gemeinsam mit Vocabulator): nur dort bearbeiten, dann `python3 ../arcade-core/sync.py .` ausführen (`--check` prüft nur), alle `tests/*.test.js` laufen lassen und die Version in `index.html` und `sw.js` erhöhen (je uncommittetem Release nur einmal gegenüber HEAD; keine `?v=`-Adressen für Spieldateien). `tests/arcade-sync.test.js` schlägt bei handbearbeiteten Kopien fehl. Eigene Regeln (fünf Minuten für Bricks/2048/Merge/Hafen, ein Versuch dort, keine Zeitverlängerung) stehen im Host-Objekt `arcadeHost` in `app.js`; `tests/arcade-rules.test.js` sichert sie. Der Kern liegt in einem öffentlichen Repository: keine privaten Daten, Namen, Adressen oder lokalen Pfade. Schneefahrt-Verfolger: nur Berührung kostet einen Versuch, Tempo höchstens 140 % des Grundtempos (`tests/arcade-snow.test.js`). Die Angaben zu `arcade-extra.js`, `app.js` und Spielen in `agent.md` gelten sinngemäß für `arcade/`.

<!-- project-documentation -->
## Dokumentation bei Änderungen

Bei jeder Projektanpassung den Skill `project-documentation` verwenden. Hauptquelle:
`/Users/heik/Library/Mobile Documents/com~apple~CloudDocs/Skill-Marketplace/plugins/project-documentation/skills/project-documentation/SKILL.md`.
README.md anhand der geänderten Implementierung inhaltlich pflegen, belegte Version und
letztes Projekt-/README-Änderungsdatum im Header nachführen und `/Users/heik/Dev/repos/manuals/mathTrainer-Dokumentation.html`
im selben Arbeitsschritt neu erzeugen. Technische Einheiten mit Ablauf, Datenmodell,
Schnittstellen und Fehlerverhalten erklären; vorhandene private Daten nicht veröffentlichen.
Zugehörige Medien ausschließlich unter `/Users/heik/Dev/repos/manuals/mathTrainer-assets/` ablegen; andere Dokumentationen nicht überschreiben. HTML nicht von Hand bearbeiten. Doku-Abhängigkeit: `scripts/requirements-docs.txt`.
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
