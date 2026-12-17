# mathTrainer – 1×1 Trainer (mathServer)

| Projektinformationen | Stand |
| --- | --- |
| Projektablage | Ordner `mathServer` neben `arcade-core` und den übrigen Projekten |
| Version | Version 104 (2026-12-17): Hai angeln ist schwerer (4 statt 3 Tipps je Sekunde); getippter Text landet nicht mehr im Widerrufen-Speicher von iPadOS, damit beim Schütteln möglichst kein Dialog erscheint. Version 102 (2026-12-16): Fehlender Stoff der 4. Klasse (Geometrie, Daten, Zufall, Kombinieren, Kopfrechnen, Muster), Sachaufgaben je Themengebiet mit Wahl des Rechenwegs, Erklärungen mit Merksätzen, „Schlau üben“, Lernweg, Gipfelweg mit Wanderfreund. Version 101: Eine Aufgabe steigt höchstens einmal pro Tag, Backup-Hinweis auf der Startseite, eindeutige Überschlagsaufgaben; Preis und Ergebnis der Leckerbude zählen sofort, ein offenes Ergebnis bleibt beim Schließen der App erhalten. Version 100: Spiele für iPhone-Größen überarbeitet: Spielfelder füllen den hohen Bildschirm, einheitliche dunkle Spielansicht, größere Anzeigen und Tasten, Pause beim Wechsel der App, Fortsetzen durch Antippen. Vorgänger Version 99 (2026-12-16): Leckerbude: „Schwer“ dauert 40 s, wird bis Sekunde 20 schneller (dann 1 s je Tier), Ziel 24 Gäste; die Wunschblase des zweiten Tiers ist immer sichtbar. Davor: Taschen-Flipper in gekippter Ansicht mit mehr Tiefe; in der Leckerbude stehen die Tiere an, mit Gedankenblase und freiem Stufenwechsel nach jedem Versuch; Schilder „NEU“ und „UPDATE“ in der Spielauswahl; Vorgänger Version 97 (2026-12-15): neues Spiel „Tierische Leckerbude“ mit dem eigenen Avatar; ein fehlerfreier Versuch auf „Schwer“ bringt einmal am Tag 3 Spiele; Vorgänger Version 96 (2026-12-14): Im Zahlenstrahl-Block zählt jeder Ballon als eine Aufgabe (ein Punkt oben); Vorgänger Version 95: Am Rundenende lässt sich die nächste Stufe (Abstand, Tabelle) von Hand starten; die Feinjustier-Knöpfe „ein Strich“ im Zahlenstrahl erscheinen nur noch für einen bewusst angetippten Ballon, über den Ballon-Schaltflächen; Fünfer-Strich etwas länger; Vorgänger Version 94: Der Abstand und die Nachbar-Tabelle schalten sich im Zahlenstrahl-Block erst nach genügend richtigen Antworten frei; Zahlenstrahl ohne Hinweis zur Schrittweite; Vorgänger Version 93: Neuer Übungsblock „Nachbarzahlen am Zahlenstrahl“ mit Luftballons (finden und setzen, Nachbar-Tausender, -Zehntausender, -Hunderttausender); Hai lässt sich angeln (+2000 oder −1000), Hai dreht einmal um, Haken hängt eingeholt kürzer (längerer Weg zum Boot), die ganz großen Fische schwimmen schneller; Gerümpel kostet 500 Punkte; der Hai schwimmt am Haken sofort los und lässt sich erst ab 3 Tipps je Sekunde einholen; „Tippen!!!!“ steht durchsichtiger links oben im Wasser. PWA-Cache `1x1-trainer-v96`. Vorgänger Version 92 (2026-12-13): Superfisch leuchtend ohne Blase und 20 % schneller, Hai sucht auf und ab nach Beute, weniger Fische, Krabbe 30 % schneller, mehr Gerümpel; Flipper füllt den ganzen Bildschirm, Orbit-Express mit engeren oberen Flippern und freierer Schussbahn. Vorgänger Version 91 (2026-12-10): Navigationsleiste berücksichtigt wieder den unteren Safe-Bereich des iPhones (`viewport-fit=cover`), und der Schatzgreifer füllt hohe Bildschirme: Über dem Wasser wächst der Himmel (mit Schnee und Sternen), darunter der Sand; Vorgänger Version 90: Schatzgreifer mit Wunschfisch – oben rechts erscheint ein Fisch, der kurz danach einmal schnell und leuchtend durchs Wasser schwimmt (oben in 3, unten in 6 Sekunden) und 1000 Punkte bringt; Vorgänger Version 89 mit waagerechter Stellenwerttafel und Bricks-Holztisch. keine separate semantische App-Version |
| Letzte Quellcodeänderung | 2026-12-17 |
| Letzte Projekt-/README-Änderung | 2026-12-17 |
| HTML-Anleitung | [mathTrainer-Dokumentation.html](../manuals/mathTrainer-Dokumentation.html) |

## TL;DR – so funktioniert mathTrainer

mathTrainer übt Multiplikation, Division, römische Zahlen und weitere Rechenwege. Ein Lernplan pro Kind legt fest, welche Themen angeboten werden; anpassbare Vorschläge für Klasse 4 und 5 erleichtern die Auswahl. Aufgaben werden nach bisheriger Sicherheit wiederholt; richtige Antworten verdienen Spiele. Mehrere Profile haben eigene Lernstände, Avatare, Statistiken und Rekorde. Die App läuft vollständig im Browser als statische PWA: HTML, CSS und JavaScript ohne Backend, Datenbankdienst oder JavaScript-Buildsystem.

Eine kleine Web-App zum Üben von Multiplikation und optional Division mit Spaced Repetition:
Aufgaben, bei denen dein Kind schnell und richtig antwortet, kommen seltener
dran. Falsche oder langsame Antworten kommen öfter wieder – so wird gezielt
das geübt, was noch nicht sitzt.

Alles läuft direkt im Browser, Fortschritt wird lokal gespeichert
(`localStorage`). Es ist kein Backend und keine Datenbank nötig. Die App ist
eine PWA mit Service Worker: Einmal geladen, funktioniert sie auch offline
bzw. wenn der Server gerade nicht erreichbar ist.

Unter **Leeres Blatt** steht kariertes Endlospapier für den Apple Pencil bereit. Blätter werden getrennt pro Profil in IndexedDB archiviert und lassen sich als bearbeitbare JSON-Datei sichern und wieder importieren.

Die App kommt ohne Werbung, Benutzerkonto, Tracker oder Telemetrie aus. Sie
überträgt selbst keine Lernstände oder Profildaten an einen Server.

Die Oberfläche liegt in `index.html`, das Styling in `styles.css` und die
Anwendungslogik in `app.js`, die Spiele im gemeinsamen Spielekern unter `arcade/` (siehe „Gemeinsamer Spielekern“). `blank-paper.js` enthält die Zeichenfläche und das Blattarchiv. `flappy.html`, `tower.html`,
`gravity.html`, `brick.html`, `snake.html`, `snow.html`, `runner.html`,
`doodle.html`, `tiles.html`, `maze.html`, `asteroid.html`, `frog.html` und `chicken.html` sind
kleine Direktstarter, die dieselben integrierten Spiele ohne Lernbelohnung
öffnen. Dadurch gibt es keine doppelte Spiellogik.

## Anleitung – erste Runde, Elternbereich und Sicherung

1. Im Projektordner `python3 -m http.server 8080` starten und `http://localhost:8080/index.html` öffnen. Die App braucht für normalen Betrieb einen Webserver; `file://` prüft die PWA nicht vollständig.
2. Namen und Avatar wählen, danach auf der Startseite Lernmodus oder gemischte 1×1-Runde starten. Die zusätzlichen Modi erklären ihre Rechenwege; die Lernantworten verwenden Auswahl, Eingabe oder den eingestellten adaptiven Modus.
3. Nach falschen Antworten bleibt die Lösung stehen, bis „Weiter“ gedrückt wird; Scrollen oder Berühren überspringt nichts. Nach richtigen Antworten geht es von selbst oder mit „Weiter“ voran. Beantwortete Aufgaben und Belohnungen werden lokal gespeichert. Abbrechen verwirft nicht den bereits verdienten Fortschritt.
4. Über „Admin“ den Elternbereich öffnen. Der initiale Code `6969` lässt sich dort ändern. Unter „Themen“ zuerst den Lernplan für das aktive Kind wählen: „Klasse 4 Bayern“, Klasse 5, alle oder einzelne Themen. Rundengröße, römischen Zahlenbereich und Belohnungsintervall anpassen und speichern. Weitere Zahlenreihen-/Eingabeoptionen sind eingeklappt. Name und Avatar bleiben frei bearbeitbar; der Wechsel zu einem anderen Kind braucht die Eltern-PIN.
5. Im Statistikbereich Tages-/Wochenwerte und Lernstände prüfen. Vor Browserwechsel oder Löschen lokaler Daten im Elternbereich eine JSON-Sicherung exportieren. Import ersetzt den geprüften lokalen Bestand; vorherige Sicherung behalten.
6. Verdiente Spiele in „Spiele“ auswählen. Erst die erste Spielaktion verbraucht ein Kontingent. Pause und ausgeblendete Ansichten verbrauchen keine aktive Spielzeit.

Normale Spiele laufen bis zu drei aktive Minuten pro Kontingent; **Bricks, 2048, Kugel-Merge und Blockhafen bis zu fünf Minuten**. Diese Ausnahme ist in `gameDurationMs()` implementiert. Beim Zeitende endet der Durchlauf; mit weiterem Kontingent kann ein neues Belohnungsspiel gestartet werden. Drei verbrauchte Versuche beenden früher; **2048 bietet nur einen Versuch pro Kontingent** und endet bei einem vollständig belegten Feld ohne mögliche Verschmelzung. **Chicken Shooter bietet eine Runde mit 90 aktiven Sekunden pro Kontingent**. **Frog Punch hat stattdessen drei vollständige Runden à 40 Sekunden pro Kontingent**; verpasste Frösche kosten keine Versuche. Demo-Starter wie `snow.html` öffnen dieselbe Spielimplementierung ohne Lernbelohnung.

## Leeres Blatt – schreiben, weiterarbeiten und sichern

1. Unter **Lernen → Leeres Blatt** das Archiv öffnen. Das zuletzt bearbeitete Blatt steht oben. Das angezeigte Datum mit Uhrzeit antippen, um weiterzuschreiben, oder **Neues Blatt** wählen.
2. Mit dem Apple Pencil oder der Maus schreiben. Füller und Bleistift reagieren auf den vom Gerät gemeldeten Stiftdruck. Der halbtransparente Textmarker hebt Stellen hervor, der Radierer löscht Tinte unter seiner Spitze. Für jedes Werkzeug stehen drei Strichstärken zur Wahl. Der Farbwähler öffnet die Farbauswahl des Browsers. **Rückgängig** und **Wiederholen** arbeiten innerhalb des aktuell geöffneten Blatts.
3. Mit einem Finger oder per Mausrad bzw. Trackpad verschieben. Das Raster umfasst zwei DIN-A4-Breiten nebeneinander, entsprechend je 794 CSS-Pixeln im Referenzmaßstab. Eine senkrechte Linie markiert den Übergang. Das Papier wächst beim Scrollen nach unten automatisch, innerhalb der technischen Scrollgrenze des Browsers. Auf einem großen Bildschirm können beide Breiten gleichzeitig sichtbar sein.
4. Während du schreibst, erscheinen Striche sofort. Das Blatt speichert abgeschlossene Striche nach einer kurzen Pause automatisch. Über **Blätter** kannst du zur Auswahl zurückkehren, sobald die letzten Änderungen gesichert sind. Bei normalen Speichervorgängen bleibt die Statuszeile ruhig.
5. **Blatt sichern** exportiert das offene Blatt. **Archiv sichern** exportiert alle Blätter des aktiven Profils. Auf dem iPad kann die JSON-Datei über den Download-Ordner in der Dateien-App abgelegt werden. **Sicherung importieren** fügt die Blätter mit ihren ursprünglichen Bearbeitungsdaten als eigenständige Kopien zum gerade aktiven Profil hinzu.
6. Wenn der Browser nicht speichern kann, bleibt das Blatt zum Datei-Export im Editor. **Blätter** versucht erneut zu speichern. Über **Ohne Speichern zurück** lassen sich die ungespeicherten Änderungen nach Bestätigung verwerfen.

Die Sicherung für Lernstände im Elternbereich und die Blattsicherungen werden separat exportiert. Browserverlauf, Website-Daten, Profil und App-Installationskontext bestimmen, welche lokalen Daten erreichbar sind. Für den Transfer auf ein anderes Gerät, zu einer anderen App-Adresse oder zwischen Safari und der Home-Bildschirm-App dient die JSON-Datei.

## Fokusrahmen und Bildschirmzoom

Text-, Zahlen- und Auswahlfelder zeigen einen klaren Fokusrahmen innerhalb des Feldrands. Der Rahmen ragt nicht mehr als äußerer Glow in benachbarte oder scrollbare Bereiche und wird dort links/rechts nicht abgeschnitten. Die bisherigen besonderen Außenrahmen für Lernfelder sind durch eine gemeinsame CSS-Regel ersetzt: drei Pixel Outline mit negativem Abstand, ohne äußeren Schatten. Andere Tastatur-Fokusmarkierungen, etwa an Buttons und Checkboxen, bleiben erhalten.

Native Eingabe- und Auswahlfelder bekommen eine Basisschriftgröße von mindestens 16 Pixeln, auch wenn eine umgebende Beschriftung kleiner ist. Die größeren Schriftgrößen der Lernformulare bleiben bestehen. Das vermeidet den üblichen automatischen Fokuszoom bei zu kleiner Feldschrift auf iOS. Der Seitenzoom ist auf ausdrücklichen Nutzerwunsch deaktiviert: Der Viewport begrenzt die Skalierung auf 1 und Touch-Gesten erlauben kein Pinch-Zoom. Die bestehende Tastatur-/Visual-Viewport-Behandlung bleibt aktiv. Der vollständig sichtbare Innenrahmen wurde an einem fokussierten Lernfeld in Desktop-Safari visuell geprüft; eine physische iPhone-Prüfung der nativen Eingabe steht aus.

## Sichere Bildschirmränder auf iPhone und iPad

Safari und die Home-Bildschirm-App verwenden `viewport-fit=cover` mit einer regulären Statusleiste; nur mit `cover` meldet iOS die Safe-Area-Abstände (mit `contain` wären sie 0 und die untere Navigationsleiste säße direkt auf dem Home-Indikator). Die App berücksichtigt die gemeldeten Abstände an allen vier Seiten. Die Navigation nutzt in Safari und der installierten App dieselbe Rasterzeile mit dem vollständigen unteren Abstand. Blattarchiv und Editor lassen oben und unten je acht zusätzliche Pixel frei. Spielleisten, Dialoge und die übrige App-Hülle verwenden ihre eigenen Safe-Area-Abstände innerhalb des Viewports.

## Startseite – Themen finden

Oben steht der Wanderfreund mit der erreichten Höhe, darunter **Schlau üben** und **Deine 1×1-Runde**. Danach schlägt **Vorschläge für dich** bis zu drei freigegebene Themen vor: zuerst höchstens zwei, bei denen von den letzten Antworten (ab drei) weniger als 80 % richtig waren, dann noch nie oder am längsten nicht geübte. Unter **Alle Themen** lässt sich zwischen **Lernweg** (Voreinstellung, acht Etappen, siehe „Schlau üben, Lernweg und Gipfelweg“) und **Themen** umschalten. Die Themenansicht hat dieselben Bereiche wie der Elternbereich:

| Bereich | Übungen |
| --- | --- |
| Einmaleins & Kopfrechnen | Einzelne Zahlenreihen, Rechnen mit 100ern, Division mit Rest, Kopfrechnen plus und minus |
| Zahlen & Überschlag | Zahlen bis 10.000 und bis 1 Million, Überschlag und Kontrolle, Rechenbegriffe |
| Schriftlich rechnen | Addieren, Subtrahieren, Multiplizieren, Dividieren, Division in Teilschritten |
| Halbschriftlich rechnen | Multiplizieren und Dividieren |
| Größen & Zeit | Größen umwandeln, Zeit und Zeitspannen |
| Geometrie | Formen und Körper, Symmetrie und Muster, Umfang und Flächeninhalt, Würfelgebäude, Maßstab und Pläne |
| Daten & Zufall | Tabellen/Diagramme/Fahrpläne, Zufall, Kombinieren |
| Sachaufgaben | Rechenweg-Detektiv, plus und minus, mal und geteilt, Geld, Zeit, Größen, Geometrie, Daten, knifflige Aufgaben, alles gemischt |
| Knobeln | Muster und Platzhalter, Zahlenrätsel |
| Zusatz für Neugierige | Punkt vor Strich, Klammern verstehen und setzen, römische Zahlen, Quadrate & Wurzeln, Teiler und Rest verstehen |

Nicht freigegebene Themen, leere Bereiche und Vorschläge dazu erscheinen nicht. **Leeres Blatt** steht unter der Themenliste.

Technik: `suggestedTopics()` und `renderSuggestions()` in `app.js` lesen `topicLog` im Profil (je Modus `last`, `right`, `wrong`). `logTopic()` schreibt nach jeder Antwort außer in gemischtem 1×1, Zahlenreihen und Test; ab zwölf Einträgen werden die Zähler halbiert, damit ein Thema sich erholen kann. Ältere Profile beginnen leer; die Sicherung enthält die Daten.

## Quadrate & Wurzeln

Auf der Startseite unter **Zusatz für Neugierige → Quadrate & Wurzeln** starten. Der Modus mischt Quadrataufgaben mit Quadratwurzeln; jede Runde ab zwei Aufgaben enthält beide Arten. Unter **Admin → Themen** das Thema im Lernplan aktivieren, falls ein bestehender Plan es noch nicht enthält. Vorhandene explizite Lernpläne werden nicht erweitert. Neue Profile und der Vorschlag für Klasse 4 enthalten den Modus standardmäßig; ein individuell gewählter Plan bleibt maßgeblich.

Die Einstellungen **Zahlenbereich** und **Zahlen in den Aufgaben** bestimmen die Grundzahlen von 1 bis 20. Bei Auswahl 7 bis 20 entstehen `7 · 7` bis `20 · 20` und `√49` bis `√400`. Für die Wurzel ist die gewählte Zahl **das Ergebnis**: Aus der Grundzahl Z wird die Aufgabe √(Z²), beispielsweise `√49 = 7`. Das Wurzelzeichen hat einen durchgehenden Strich über dem gesamten Radikanden. Abgewählte Zahlen werden ausgelassen. Die schrittweise Freischaltung der normalen Einmaleinsreihen und der Divisionsschalter begrenzen diesen eigenen Modus nicht. Lückenaufgaben sind hier ausgeschaltet.

Antwortauswahl, Zifferntastatur und adaptive Eingabe folgen dem eingestellten Antwortmodus. Nach der Antwort erklärt die App das Quadrat beziehungsweise die Umkehrung über `Z · Z`. Fehler werden wie in normalen Lernrunden erneut eingeplant. Jede richtige Endantwort zählt einmal für Tagesstatistik und Spielbelohnungen. „Noch einmal“ wiederholt denselben Modus, Abbrechen erhält bereits gespeicherte Antworten.

Technisch integriert `app.js` den Sitzungsmodus `squares` in Lernplan, Startseite, Warteschlange und Abschluss. `practiceSkillsInRange()` bildet aus `configuredTables()` zwei Lernschlüssel je Zahl: `sq:square:Z` und `sq:root:Z`. Die 40 möglichen Lernstände liegen getrennt von den normalen Malaufgaben in `profile.squareSkills`; Box, Fälligkeit und Antwortzeiten folgen den gemeinsamen Lernregeln. `specialQuestion()` liefert Rechnung, ganzzahlige Lösung, vier unterschiedliche Auswahlantworten und Erklärung. `renderMathText()` erzeugt Wurzelzeichen und Radikanden mit sicheren DOM-Knoten; `.square-root` und `.root-radicand` in `styles.css` halten sie mit Überstrich zusammen, auch in Eingabe und Rückmeldung. Ein zugänglicher Name nennt die Quadratwurzel und die Zahl.

`normalizeProfile()` ergänzt fehlende oder ungültige Lernstände beim Laden alter Profile und Backups. Historienoperationen heißen `square` und `squareRoot`; `correctAnswersForProfile()` zählt beide für Belohnungen. Die bestehende Profilsicherung enthält diese Daten ohne Änderung des Speicherkeys oder Backupformats. Ein gesperrter Modus erzeugt keine Aufgaben. `tests/learning-modes.test.js` prüft Zahlenfilter einschließlich 7–20, Mischung beider Arten, Zahlen bis 400, DOM-Überstrich, Antwortmodi, Wiederholung, Fehler, Lernplan und JSON-Rundreise. PWA-Cache und sichtbare UI-Kennung stehen auf 67.

## Kapitel-Übungen und Aufgabengeneratoren

**Früherer Test-Modus entfällt:** Den Test mit Kapitelauswahl und Auswertung gibt es nicht mehr. Seine Übungsthemen bleiben als normale Lernrunden: Halbschriftlich multiplizieren, Zahlen bis 10.000, Sachaufgaben, Teiler und Rest verstehen (mit Division durch Zehnerzahlen) und Rechenbegriffe (mit Operandenrollen). Lernstände, Statistik und verdiente Spiele aus dem Test bleiben erhalten; alte Testberichte (`examReports`) bleiben ungenutzt in den Profildaten. Ein gespeicherter, unfertiger Testdurchlauf wird beim Laden verworfen.

Die Aufgabenart „Welche Einheit passt?“ ist auf Nutzerwunsch ausgeschlossen. Sie erscheint auch nicht aus gespeicherten Aufgabenlisten; bereits verdiente Belohnungen bleiben erhalten.

`curriculum.js` wird vor `app.js` geladen und stellt `window.TestCurriculum` bereit: `chapters`, `baseChapters`, `keys()`, `allKeys()`, `question(chapter,type)` und `word(number)`. Der Generator liefert einen deutschen `prompt`, beschriftete `fields` mit kanonischem Antwortwert und optionalen Auswahlwerten, `explanation` und optionale Grafikdaten. Aufgaben entstehen aus zufälligen Werten ohne Codeauswertung oder Netzwerk. Zahlen werden über die native Tastatur eingetragen, Textantworten über ein Auswahlfeld; mehrteilige Multiplikationen verlangen Teilprodukte und Summe.

Übungsstände liegen unter `profile.curriculumSkills['k:<chapter>:<type>']` (`correctCount`, `wrongCount`, `box`, `dueDate`, Antwortzeiten). `practiceSkill()` verbindet die Schlüssel mit `applyAnswerResult()`, `correctAnswersForProfile()` summiert sie für die Belohnungsmeilensteine, und die Tageshistorie führt `curriculum_<chapter>`. `chapterKeys()` fasst für die Elternübersicht je Kapitel auch Fachbegriffe (`t:`) und halbschriftliche Division (`sd:`) zusammen. Leere Felder gelten nicht als falsche Lösung; `sessionRevision` und `answering` schützen vor alten Formularen und doppeltem Absenden.

## Lernplan pro Kind – einfache Auswahl statt Ausweichen auf leichte Aufgaben

Der Elternbereich hat vier Reiter: **Themen** (Lernplan, öffnet zuerst), **Üben** (Rundengröße, Belohnung, Antwortart, Ton, Einmaleins, römischer Zahlenbereich, Akzentfarbe), **Übersicht** (letzte 7 Tage, geübte Lehrplanthemen mit dem schwächsten zuerst, aufklappbar das Einmaleins im Detail) und **Profile** (Profile, PIN mit eigenem Speichern-Knopf, Sicherung, Zurücksetzen). Speichern bestätigt mit „Gespeichert“ und baut die heutige Runde nur neu, wenn sich etwas an der Runde selbst geändert hat; ein erledigter Tag bleibt erledigt. Wer mit ungespeicherten Änderungen schließt oder ein Profil anlegt beziehungsweise löscht, wird vorher gefragt. Jedes Profil hat seinen eigenen Lernplan. Für die beiden Kinder jeweils ein Profil anlegen, das gewünschte Kind aktivieren und seinen Plan speichern. Namen und Avatar weiterhin über das Profil-Symbol gestalten. Zum Wechsel auf ein anderes Profil die Eltern-PIN eingeben; falsche PIN oder Abbruch ändern das aktive Kind nicht. Damit ist auch der Wechsel in das leichtere Geschwisterprofil über die normale Oberfläche geschützt.

1. Unter **Admin → Themen** einen Ausgangspunkt antippen: **Klasse 4 Bayern**, **Klasse 5** oder **Alle Themen**. Der passende Knopf ist hervorgehoben, darunter steht die Zahl der aktiven Themen.
2. Bei Bedarf einen Bereich aufklappen und einzelne Themen an-/abwählen oder mit „Alle wählen/abwählen“ den ganzen Bereich schalten; jeder Bereich zeigt „x von y“. Die drei halbschriftlichen Stufen haben eigene Häkchen. Mindestens ein Thema muss ausgewählt bleiben.
3. Für römische Zahlen unter **Üben** einen Bereich zwischen 1 und 3999 festlegen, etwa 1–100, 1–1000 oder 100–3999. Beide Richtungen bleiben aktiv.
4. Aufgaben pro Runde und richtige Antworten pro Spiel einstellen. „Aufgaben pro Runde“ bestimmt die Rundengröße; weitere Runden sind möglich. Der interne Speichername `tasksPerDay` bleibt für alte Sicherungen erhalten.
5. **Änderungen speichern**. Erst jetzt wird der Plan aktiv; die laufende Aufgabenliste wird neu aufgebaut. Lernstände, Statistik und bereits verdiente Spiele bleiben erhalten.

| Vorschlag | Freigegebene Themen |
| --- | --- |
| Klasse 4 Bayern | Die Bereiche Einmaleins & Kopfrechnen, Zahlen & Überschlag, Schriftlich rechnen, Halbschriftlich rechnen, Größen & Zeit, Geometrie, Daten & Zufall, Sachaufgaben, Knobeln sowie Schlau üben. Nicht dabei (Bereich „Zusatz“): Punkt vor Strich, Klammern, römische Zahlen, Quadrate & Wurzeln, Teiler und Rest (mit Primzahlen und Quersumme) |
| Klasse 5 | Punkt vor Strich, Klammern verstehen/setzen, schriftliche Division, halbschriftliche Division mit selbst eingetragenen Anteilen/mit Rest, Division mit Rest, römische Zahlen; römischer Zahlenbereich 100–3999 |
| Alle Themen | Alle verfügbaren Themen; römischer Zahlenbereich 1–3999 |

**Klasse 4 Bayern** folgt den Lernbereichen des LehrplanPLUS. Zeichnen mit Geodreieck und Zirkel, echtes Messen und freies Begründen bleiben Aufgaben für Papier. Der Vorschlag Klasse 5 wählt nur aus vorhandenen Aufgabenfamilien. Die Vorschläge ändern außer Themen und römischem Zahlenbereich keine Detaileinstellungen.

Nur aktive Themen erscheinen auf der Startseite. Ist gemischtes 1×1 ausgeschaltet, verschwindet auch dessen Startbereich. Ausgeschaltete Themen lassen sich nicht über verbliebene Schaltflächen oder Wiederholungen starten. Der Zahlenreihen-Dialog und jede halbschriftliche Stufe beachten denselben Plan. Die weiterhin freigegebenen Aufgaben verdienen wie bisher Spiele; es gibt keine zweite Belohnungswährung und keine nachträgliche Aberkennung.

Der Reiter **Üben** enthält Zahlenbereich/aktive Reihen, neue Aufgaben, schrittweises Freischalten, Antwortmodus, normale Division, Lückenaufgaben, Sound und Akzentfarbe. Die alten Zahlenfilter betreffen weiterhin nur ihre jeweiligen Rechenfamilien; ein Klasse-5-Vorschlag macht aus einer bestehenden Aufgabe keine größere Aufgabe. Alte Profile ohne Plan behalten alle bisherigen Themen und erhalten zusätzlich römische Zahlen. Ein Import mit ausdrücklich leerer/ungültiger Themenliste fällt auf römische Zahlen zurück, damit eine spielbare Aufgabe bleibt und nicht ungewollt einfache Reihen geöffnet werden.

Die PIN ist eine lokale Bedienungssperre. Browserdaten lassen sich technisch verändern; ein gemeinsames Gerät erkennt nicht selbst, welches Kind davor sitzt. Eltern sollten das passende Profil aktivieren. Demo-Spielstarter funktionieren weiterhin ohne Lernkontingent; der Lernplan schränkt die reguläre Lern- und Belohnungsoberfläche ein und ist keine Gerätesperre.

## Römische Zahlen – beide Richtungen und Lösung nach Stellenwerten

Unter **Zusatz für Neugierige → Römische Zahlen** werden Zahlen aus dem eingestellten Bereich 1–3999 zufällig gewählt. Jede Runde ab zwei Aufgaben enthält beide Richtungen. Bei Rundengröße eins wird eine der Richtungen gewählt. Die Aufgabenstellung zeigt nur die umzuwandelnde Zahl mit `= ?`, beispielsweise `2026 = ?` oder `MMXXVI = ?`. Keine zusätzliche Richtungsangabe ist nötig: Die angebotenen Zeichen zeigen, welche Darstellung gefragt ist.

- Gesucht ist eine römische Zahl: kompakte Tasten **I, V, X, L, C, D, M**, Löschen und „Antwort prüfen“.
- Gesucht ist eine Zahl in Dezimalschreibweise: kompakte Tasten **0–9**, Löschen und „Antwort prüfen“.
- Alternativ im Eingabefeld mit der Tastatur schreiben. Kleinbuchstaben werden großgeschrieben, fremde Zeichen entfernt. Die Eingabe wird erst beim Prüfen gezählt; eine leere Eingabe zählt nicht. Führende Nullen bei Dezimalzahlen sind erlaubt.

**Cursor und Markierung:** Die app-eigenen Zeichen-/Zifferntasten fügen an der aktuellen Cursorposition ein. Markierter Text wird ersetzt. Die Löschtaste entfernt die Markierung oder das Zeichen direkt vor dem Cursor; am Textanfang bleibt die Eingabe unverändert. Das gilt in beiden Richtungen der römischen Zahlen und auch für den app-eigenen Ziffernblock bei Division mit Rest. Beispiel: Cursor zwischen `MM` und `VI`, dann `X` ergibt `MMXVI`. Die vorhandenen Eingabelimits bleiben bestehen; auch bei erreichter Maximallänge lässt sich eine Markierung ersetzen.

`editKeypadValue()` verwendet bei den zugehörigen Textfeldern `selectionStart`/`selectionEnd`, ändert nur den betroffenen Bereich und setzt den Cursor unmittelbar hinter die eingefügten Zeichen. Ein Pointerdown auf den Zeichentasten verhindert den Fokuswechsel zum Button, sodass die Auswahl beim Tippen erhalten bleibt. Die römische Eingabebereinigung schreibt unveränderte Werte nicht neu und übernimmt bei Großschreibung/Zeichenfilterung die entsprechend angepasste Auswahlposition. Die Tastatur setzt damit keine zusätzliche Prüfung oder Belohnung in Gang. Nach Abgabe/Abbruch bleiben die bisherigen Eingabesicherungen wirksam.

Die Umrechnung verwendet die übliche Schreibweise mit Subtraktionspaaren **IV, IX, XL, XC, CD, CM**. Beispielsweise ist für 4 `IV` richtig; `IIII` wird als falsche Antwort behandelt. Der Bereich endet bei 3999, damit keine Überstriche oder zusätzlichen Zeichen nötig sind. Für null gibt es hier keine römische Darstellung.

Die Rückmeldung zeigt den vollständigen Zusammenhang und die einzelnen **Stellenwerte**. Für 2026 beispielsweise:

| Stellenwert | Römisch |
| --- | --- |
| 2000 | MM |
| 20 | XX |
| 6 | VI |

In Gegenrichtung erscheint dieselbe Zerlegung als `MM = 2000; XX = 20; VI = 6`, anschließend `MMXXVI = 2026`. Nullstellen werden ausgelassen, etwa bei 2006 nur `2000 = MM; 6 = VI`. Die Lösung wird insbesondere nach Fehlern angezeigt; dann bleibt sie bis „Weiter“ sichtbar. Richtige Antworten zeigen die Zerlegung ebenfalls kurz. Falsche Aufgaben werden nach den bestehenden Regeln höchstens zweimal erneut eingereiht. Vollständige richtige Antworten zählen für Lernstand, Statistik und Belohnung.

## Technischer Deep-Dive – Lernplan und römische Zahlen

Die Oberfläche bleibt in `app.js`, `index.html` und `styles.css`; `curriculum.js` ergänzt lokale Aufgabengeneratoren. Keine externe Laufzeitabhängigkeit oder Schnittstelle. `SESSION_MODES` enthält 48 Modi; `PLAN_GROUPS` ordnet sie für den Elternbereich den Lernbereichen zu. `config.allowedModes` speichert eine validierte Liste dieser IDs pro Profil; `normalizedModes()` entfernt unbekannte Werte und Duplikate. Fehlt das Feld in alten Daten, werden alle Modi zugelassen. Eine explizit ungültige Liste erhält `['roman']`. `modeAllowed()` ist die gemeinsame Prüfung für Startseite, Übungsauswahl, Queue-Pool und Sitzungsstart; `onAnswer()` prüft ebenfalls den aktuellen Modus. `refreshDailySessionIfNeeded()` verwirft eine inzwischen gesperrte laufende Queue und erzeugt eine im ersten erlaubten Modus, auch beim Tageswechsel. Speichern und Abbrechen verwenden denselben erlaubten Standardmodus. Ausgeschaltete Lernstände bleiben gespeichert und zählen weiterhin zu historischen Belohnungssummen.

Die Lernplan-Häkchen und Vorschlagsknöpfe bearbeiten nur einen Entwurf. Der Speichern-Handler verlangt mindestens ein Thema, begrenzt `romanMin`/`romanMax` auf 1–3999 und baut die Runde neu auf. Bei vertauschtem Bereich wird die Obergrenze auf die Untergrenze angehoben. Wie bestehende Einstellungen gelten Änderungen erst nach Speichern. Der Profilwechsel über `openProfileOverlay()` öffnet `openPinPrompt(callback)`; nur erfolgreiche Prüfung führt den Wechsel aus, Schließen verwirft den Callback. Der normale Admin-Aufruf nutzt denselben Dialog ohne Callback.

`toRoman(number)` wandelt Ganzzahlen 1–3999 mittels absteigender Wert-/Zeichenpaare einschließlich Subtraktionspaaren um, ohne `eval`. `romanQuestion(direction)` zieht gleichverteilt aus dem konfigurierten Bereich und erstellt die Stellenwertzerlegung aus den von null verschiedenen Dezimalziffern. `renderRomanQuestion()` baut das Eingabeformular mit DOM-APIs auf; Zeichen und Länge sind begrenzt (maximal 15 römische Zeichen oder vier Dezimalziffern). Antworten werden kanonisch verglichen; mathematisch interpretierbare, aber unübliche römische Schreibweisen gelten nicht als richtig. Die normalen Auswahl-/Adaptiv-Einstellungen werden für diesen Modus bewusst durch die gewünschte Zeicheneingabe ersetzt.

Die zwei Richtungen verwenden getrennte Wiederholungsstände `profile.romanSkills.toRoman` und `.toArabic` mit IDs `roman:toRoman`/`roman:toArabic`. Es gibt keine Einzelaufzeichnung für jede Zahl. Beide Richtungen gehören ab zwei Aufgaben in jede neue Runde; wiederholte IDs erzeugen neue Zufallszahlen. `practiceSkill()`, `buildQueue()`, `applyAnswerResult()`, `correctAnswersForProfile()` und `onAnswer()` binden die Familie in bestehende Wiederholung, Serien, Belohnungen und Statistik ein. `history[date].byOperation.roman` enthält ihre Tageswerte. Normalisierung ergänzt fehlende Richtungsstände und Historienwerte, Sicherungen enthalten Plan, Zahlenbereich und Lernstände unter dem bestehenden Root-Key. Laufende Formulare sind mit `sessionRevision` und `answering` gegen doppelte oder nach Abbruch verspätete Abgabe geschützt.

Die erweiterten Integrationstests prüfen alle Umrechnungen 1–3999 mit unabhängiger Rückrechnung, Subtraktionsschreibweisen, beide Tastensätze, genaue Stellenwertlösungen, Retry-/Belohnungs-/Backupverhalten, Vorschlagsentwürfe/Speichern, leere Pläne, gesperrte Themen, Tageswechsel sowie richtige/falsche/abgebrochene Profil-PIN. Der DOM-Test ersetzt keine echte iPhone-Prüfung.

## Rückmeldungen und native iPhone-Tastatur

**Falsche Antwort:** Die Lösung bleibt ohne Zeitlimit stehen, darunter steht **Weiter**. Nur dieser Knopf führt zur nächsten Aufgabe; Scrollen und Berühren des Bildschirms ändern nichts.

**Richtige Antwort:** Die App wechselt nach kurzer Zeit weiter (normal 1,4 Sekunden, bei neu gemeisterten Aufgaben 2,4 Sekunden, mit Erklärung 4,5 Sekunden); **Weiter** kürzt das ab. Stimmt beim schriftlichen Rechnen das Ergebnis, aber eine Zwischenzeile nicht, wartet die Rückmeldung auf den Knopf.

`onAnswer()` setzt `awaitTap`, zeigt `#nextTaskBtn`, scrollt die Rückmeldung ins Bild und startet nur ohne Fehler und ohne Hinweis (`answerNote`) einen Timer. `nextTask()` und `endFeedback()` beenden die Rückmeldung. `answerFeedbackToken` und `sessionRevision` verhindern, dass ein alter Timer eine spätere Aufgabe überspringt.

### Halbschriftliche Division – Fertig, Rechenweg und Ergebnisstellen

Alle drei Stufen verwenden die native Zahlentastatur mit Eingabetaste und der angeforderten Beschriftung **„Fertig“**. Die Taste springt zuerst zum noch leeren, bearbeitbaren Feld des aktuellen Schritts. Beispiel: Nach Eingabe von `400` in `400 : 8 = …` fokussiert „Fertig“ das Teilergebnis für `50`, ohne die Aufgabe zu bewerten. Erst wenn beide Felder ausgefüllt sind, wird die Teilrechnung geprüft. Das gilt auch für Summe und Rest: Eine eingetragene Summe führt zuerst ins noch leere Restfeld; `0` gilt als ausgefüllter Rest.

Der Prüfknopf und die Enter-Taste auf Desktop-Tastaturen verwenden dieselbe Logik. Eine korrekte Teilrechnung fokussiert die nächste Eingabe. Leere Felder werden nicht als Fehler gewertet, fachlich falsche Zwischenangaben bleiben korrigierbar. Nach Bestätigung der Gesamtsumme einschließlich gegebenenfalls Rest ist die Aufgabe abgeschlossen und zählt genau einmal für Statistik und Belohnungen. **Es gibt keine abschließende Gegenrechnung oder Probe mehr.** Falsche Gesamtergebnisse verwenden weiterhin die normalen Fehler-/Wiederholungsregeln.

`renderSemiDivision()` nutzt `type="number"` mit `enterkeyhint="done"`, ohne `inputmode="numeric"` oder Ziffern-`pattern`. Diese bisherigen Hinweise würden auf iOS das reine Ziffernpad ohne Eingabetaste auswählen; die Unterscheidung ist in den [WebKit-Keyboardtests](https://github.com/WebKit/WebKit/blob/main/Tools/TestWebKitAPI/Tests/ios/KeyboardInputTestsIOS.mm) belegt. Beschriftung und Farbe bestimmt das Betriebssystem. Enter unterdrückt die implizite Browser-Abgabe und führt den gemeinsamen Formular-Handler aus. Gedrückthalten und laufende Texteingabe-Komposition lösen keine doppelte Prüfung aus. `form.noValidate` hält die fachliche JavaScript-Validierung maßgeblich. Ziffernfolgen sind auf drei Stellen begrenzt; Dezimal-, Exponential- und negative Schreibweisen werden bei der Prüfung abgewiesen. Kein `setSelectionRange()` auf Zahlenfeldern; Desktop-Zahlenschalter bleiben ausgeblendet. `sessionRevision`/`answering` schützen vor verspäteten und doppelten Abgaben.

### Rechnen untereinander und fortlaufende Ergebnisanzeige

Die ursprüngliche Division steht oben im Rechenweg, darunter folgen bestätigte Teilrechnungen in ausgerichteten Zeilen. Nach einer Trennlinie erscheint die nächste noch zu teilende Zahl deutlich hervorgehoben. Zusätzlich benennt die Eingabeseite den aktuellen Schritt, beispielsweise **„Schritt 2: 32 weiter aufteilen“**. Das bisherige alleinstehende „Noch aufzuteilen“ entfällt.

```text
432 : 8 = _ 5 _
400 : 8 = 50
---------------
 32 : 8 = ?       Jetzt weiterteilen
```

Oben sind von Anfang an drei Stellen für **Hunderter / Zehner / Einer** sichtbar: `_ _ _`. Nach `400 : 8 = 50` werden daraus `_ 5 _`; nach weiteren `32 : 8 = 4` steht dort `_ 5 4`. Die Anzeige ist als **„Bisher errechnet“** beschriftet und zeigt die Summe der bestätigten Teilergebnisse. Diese Summe ist vorläufig: Beim vorgeschriebenen Weg für `276 : 4` ergeben `200 : 4 = 50` und `60 : 4 = 15` nacheinander `_ 5 _` und `_ 6 5`. Bereits angezeigte Ziffern können sich durch das Addieren also noch ändern.

Während noch weiter geteilt wird, bleiben Nullstellen als Platzhalter leer. Sobald alle teilbaren Anteile verteilt sind, werden echte Nullziffern des Ergebnisses sichtbar: Bei `848 : 8` nach `800 : 8 = 100` zunächst `1 _ _`, nach `40 : 8 = 5` zunächst `1 _ 5` und nach `8 : 8 = 1` schließlich `1 0 6`. Führende Nullen werden nie ergänzt; bei 54 bleibt die Hunderterstelle leer. Bei Restaufgaben gilt der teilbare Anteil bereits als verteilt, sobald der verbleibende Betrag kleiner als der Divisor ist. Ein Rest erscheint dann als **„Rest: …“**, nicht als weitere Division; bei null wird keine unnötige `0 : … = ?`-Zeile erzeugt.

`equation()` erzeugt Zeilen mit denselben fünf CSS-Spalten für Dividend, Doppelpunkt, Divisor, Gleichheitszeichen und Ergebnis. `showRemaining()` aktualisiert die hervorgehobene Folgezeile und die drei Ergebnisstellen aus `quotients`, `remaining` und `phase`. Diese Darstellung ändert keine Aufgabenwerte und keine gespeicherten Lernstände. Der Ablauf hat nur die Phasen `parts` und `total`; die frühere `proof`-Phase und ihr Formularfeld sind entfernt. Auch bisherige Sicherungen mit normalen Semi-Lernständen bleiben verwendbar, da keine neuen Speicherkeys nötig sind.

### Große Stellenwertanteile mit Abkürzung

Die Teilbeträge bleiben an Stellenwerte gebunden: Erlaubt sind jeweils der **größte ohne Rest teilbare Hunderteranteil** und der **größte teilbare Zehneranteil**. Dadurch dürfen Hunderter mit passenden Zehnern zusammengefasst werden: Bei `843 : 3` sind sowohl `600 : 3` als auch direkt `840 : 3` erlaubt, weil 84 durch 3 teilbar ist. Erst wenn weder ein Hunderter- noch ein Zehneranteil möglich ist, folgt der Eineranteil. Der Divisor bleibt unverändert.

```text
843 : 3 = _ _ _
600 : 3 = 200
---------------
243 : 3 = ?
240 : 3 = 80
---------------
  3 : 3 = 1
Ergebnis: 281
```

Für `432 : 8` bleibt der Weg `400 : 8 = 50`, danach `32 : 8 = 4`: Von 32 lässt sich weder ein Hunderter- noch ein voller Zehneranteil durch 8 teilen. Bei `864 : 8` sind der Weg `800`, `40`, `24` und die Abkürzung `840`, `24` erlaubt. Beliebige kleinere Teilstücke bleiben ausgeschlossen: Bei `843 : 3` werden etwa 300, 30 und 3 als erster Teil abgewiesen, ebenso die vorzeitige Einer-Abkürzung 843. „Selbst aufteilen“ lässt zwischen den passenden großen Anteilen wählen; „Mit Hilfe“ gibt weiterhin den Hunderterweg vor. Bei „Mit Rest“ endet das Teilen, sobald weniger als der Divisor übrig ist.

`semiAllowedParts()` sucht für die Stellen 100 und 10 jeweils absteigend den größten genau teilbaren Betrag bis zum verbleibenden Dividenden und entfernt doppelte Werte. Nur wenn beide fehlen, wird der größte teilbare Eineranteil zugelassen. `semiSuggestedPart()` liefert den ersten, gröberen Vorschlag für die Hilfestufe. `checkSemiPart()` akzeptiert jeden dieser großen Anteile mit richtigem Teilquotienten. Ein abweichender Betrag erzeugt einen korrigierbaren Hinweis auf die erlaubten Anteile; er schreibt keinen endgültigen Lernfehler und verändert die Ergebnisstellen nicht. Einführung, Tipp, Schrittüberschrift und Eltern-Themenbezeichnung verwenden denselben Ablauf. Die gespeicherten Modus-IDs `semi`, `semiFree`, `semiRest` und die bisherigen Lernstände bleiben erhalten.

### iPad im Querformat – Rechenweg und Eingabe nebeneinander

Ab 760 Pixeln Breite im Querformat stehen links die Originalaufgabe mit Ergebnisstellen, die bestätigten Teilrechnungen und der nächste offene Teil untereinander. Rechts bleiben Schrittüberschrift, aktuelle Zahlenfelder und Prüf-/Tippknöpfe sichtbar. In der Ergebnisphase stehen Summe und Rest nebeneinander. Die Aufteilung gilt für alle drei Stufen bereits vor dem Öffnen der Tastatur.

Die Tabletansicht spart Außenabstände und leere Hinweise, behält aber mindestens **48 Pixel hohe Eingabefelder und Knöpfe**. Nur sehr lange Listen erledigter Teilrechnungen scrollen separat; Originalaufgabe und aktive Folgezeile bleiben außerhalb dieser Liste sichtbar. Die Liste bleibt benannt, fokussierbar und vollständig erhalten; ihre Höhe richtet sich nach `--app-height`, also dem sichtbaren Bereich oberhalb der Tastatur. Auf schmalen Geräten und im Hochformat stehen die Bereiche untereinander. Bei außergewöhnlich kleiner Höhe oder großer Schrift bleibt die ganze Ansicht scrollbar, statt Inhalte abzuschneiden oder Schrift zu verkleinern. Die Fertig-Taste ist unabhängig vom Layout nutzbar.

Zur Sichtprüfung `http://localhost:8080/tests/layout-preview.html?layout=tablet` öffnen: Die Rahmen mit **1024 × 400** und **1194 × 470** Pixeln bilden begrenzte sichtbare Bereiche nach, keine native iPad-Tastatur. In Safari wurde der neue Ablauf mit vorhandenen Testdaten geprüft: Eingabe eines Teildividenden, Enter-Wechsel ins leere Teilergebnis, aktualisierte Ergebnisstellen, hervorgehobene Folgezeile sowie Abschluss nach der Summe ohne Probe. Die Integrationstests sichern zusätzlich das Beispiel `432 : 8`, alle drei Stufen, fehlende Felder, Nullrest, vorgeschriebene Stellenwertfolgen mit wechselnden Teilsummen, echte Nullziffern und einmalige Belohnungen ab. Der physische iPad-/iPhone-Tastaturtest bleibt davon getrennt.

### Sichtbarer Aufgabenbereich über der Tastatur

Bei halbschriftlicher Division öffnet das Eingabefeld die native Zahlentastatur. Auf der installierten iPhone-App kann iOS den sichtbaren Bereich dabei nicht nur verkleinern, sondern auch nach oben oder unten verschieben. Zuvor übernahm die Lernansicht nur `visualViewport.height`; eine zusätzliche Verschiebung konnte oberhalb der Tastatur eine freie graue Fläche hinterlassen. Die Lernansicht berücksichtigt nun auch `visualViewport.offsetTop`.

Solange eine native Eingabe in `screen-question` aktiv ist und nicht gezoomt wird, setzt `updateViewport()` die Klasse `learning-input-viewport`, `--app-height` auf die sichtbare Höhe und `--app-top` auf deren oberen Versatz. CSS verankert die App-Hülle währenddessen per `position:fixed` an diesem sichtbaren Rechteck. `keepLearningInputVisible()` scrollt ausschließlich den Aufgabenbereich und nur so weit, dass das aktive Feld mit 12 Pixeln Rand sichtbar ist. Das gilt für alle drei halbschriftlichen Stufen ebenso wie für andere native Lernfelder. Dialoge behalten ihre separate Höhen-/Positionsbehandlung.

Bei Fokusverlust oder Verlassen der Lernansicht werden Position und Eingabehöhe zurückgenommen; installierte Apps nutzen dann weiterhin `100vh`, Browseransichten `100dvh`. Ein Bildschirmwechsel stößt die Aktualisierung ausdrücklich an, auch wenn das Fokusereignis später eintrifft. Der Seitenzoom ist durch die Viewport-Angabe und die Touch-Regeln deaktiviert. Ohne VisualViewport-API gelten die normalen CSS-Höhen. Identische gerundete Messwerte verursachen weiterhin keine wiederholten CSS-/Scroll-Schreibzugriffe.

Die Lernmodustests simulieren die installierte App mit sichtbarer Höhe und versetztem Tastaturbereich, prüfen alle halbschriftlichen Stufen, minimale Scrollkorrekturen, ruhige Eingabe, Zoom sowie Zurücksetzen beim Schließen/Verlassen. Zusätzliche Tests sichern manuelles/automatisches Weitergehen und veraltete Timer ab. Die Fehlerlösung wurde in Safari am Desktop geprüft; eine native iPhone-Tastatur lässt sich damit nicht nachweisen. Der ursprüngliche graue Bereich ist auf dem physischen iPhone noch nachzuprüfen. Änderungen sind lokal vorbereitet, nicht automatisch veröffentlicht.

## Technischer Deep-Dive – Sprache, Aufbau und Kommunikation

Die App besteht aus `index.html` (Ansichten/Formulare), `styles.css` (Layout), `icons.svg` (lokale Symbole), `app.js` (Lern-, Profil- und ursprüngliche Spiellogik) sowie `arcade-extra.js` (vier zusätzliche Spiele) und `frog-punch.js` (Frog-Punch-Zustand, Zeitsteuerung und Bestenlisten-Normalisierung). `manifest.json` enthält Installationsmetadaten, `sw.js` den Service Worker. Direkte Spiel-HTMLs starten den gemeinsamen Code im Demo-Modus, statt Spiellogik zu duplizieren.

```text
Statischer Webserver → HTML/CSS/JavaScript → Browser-DOM und Canvas
                                           ↕ localStorage (Profile/Fortschritt)
                                           ↕ Service Worker / Cache Storage (Appdateien)
```

Es gibt keine Anwendungs-REST-API, keine WebSockets und keine Gerätesynchronisierung. Der Browser lädt Dateien über HTTP(S), kann auf die System-Sprachfunktionen zugreifen und erzeugt Backupdateien lokal. iPhone, iPad und Desktop haben getrennte Stände, selbst wenn dasselbe Profil benannt wird. Ein Geräteabgleich wie beim Vocabulator ist hier nicht implementiert. Node dient nur den Tests, Python nur einem möglichen lokalen statischen Server.

Die JavaScript-Struktur verwendet überwiegend `var` und Funktionen, ergänzt um moderne Browser-APIs. DOM-Daten werden möglichst über `textContent` gesetzt. Neue Funktionen sollen ohne Paketmanager lauffähig bleiben. Ein großer Teil des Codes liegt bewusst in `app.js`; für einen Einstieg nach Funktionsnamen wie `normalizeProfile`, `buildQueue`, `onAnswer`, `gameDurationMs` oder nach den unten genannten Speicherpräfixen suchen.

## Technischer Deep-Dive – Aufgabenfamilien und Wiederholungsplanung

Multiplikationsfamilien werden kanonisch mit `a <= b` gespeichert, beispielsweise `3x8`; die Anzeige darf die Faktoren tauschen. Division referenziert dieselbe Familie mit `d:3x8`, hat aber einen eigenen Lernstand unter `fact.division`. Sie wird dauerhaft ab Multiplikationsstufe 4 freigegeben. Bei eingeschalteter Division und geeigneten Familien wird pro neu geplanter gemischter Runde mindestens ein Divisionsplatz reserviert.

Acht Stufen verwenden 1, 1, 2, 4, 7, 12, 20 und 32 Tage Wiederholungsabstand. Zwei richtige Abrufe in Folge sind für Aufstieg erforderlich, und eine Aufgabe steigt höchstens einmal pro Kalendertag (`leveledOn`). Schnelle richtige Antworten können zwei Stufen gewinnen, normale eine. Langsame gewinnen beim Abrufwissen (etwa Einmaleins, Hunderter, Quadrate) keine Stufe; Kapitelaufgaben (`curriculum_*`), schriftliche und halbschriftliche Division sowie Division mit Rest steigen auch bei langem Rechnen um eine Stufe; Fehler setzen die richtige Folge zurück und senken um zwei Stufen. Reaktionszeit hat hier also eine andere Bedeutung als im Vokabeltrainer. Anzeigen von Rechenwegen verwenden `·` und `:`, gespeicherte IDs behalten ASCII-`x`.

Neue-Aufgaben-Limit gilt pro Runde. `newFactsPerDay` bleibt nur als Kompatibilitätsspiegel von `newFactsPerRound` erhalten. Fokussierte Reihenrunden speichern `today.focusTable`; die gewählte Reihe kommt aus `enabledTables`, der zweite Faktor aber aus dem ganzen konfigurierten Zahlenbereich. Fällige Wiederholungen haben Vorrang, die übrigen Plätze werden mit verschiedenen Reihenmitgliedern gefüllt.

## Technischer Deep-Dive – zusätzliche Lernmodi und stabile IDs

| Modus | Datenbereich / Identität | Besondere Regel |
| --- | --- | --- |
| Römische Zahlen | `roman:toRoman`, `roman:toArabic`, `profile.romanSkills` | Beide Richtungen, Bereich pro Profil, freie Zeicheneingabe |
| Hunderter | `h:m:`, `h:d:`, `fact.hundreds` | Eigene Stände; Division unabhängig vom normalen Divisionsschalter |
| Rechenbegriffe | `t:`, `profile.termSkills` | Textantworten verwenden Auswahl |
| Zahlenrätsel | `r:`, `profile.riddleSkills` | Eigene Generatoren und Historie |
| Punkt vor Strich | `p:type`, `profile.precedenceSkills` | Elf aktive Muster, alte 14 Speicherkeys bleiben erhalten |
| Klammern verstehen/setzen | `k:understand*`, `k:place*`, `profile.bracketSkills` | Zwei Modi mit vier variierenden einfachen und vier verschachtelten Musterformen; Setzmodus hat keine Lernstufen-Sperre |
| Division mit Rest | `rd:3x7`, `fact.remainder` | Rest explizit eingeben, auch wenn er null ist |
| Schriftliche Division | `w:divisor:digits`, `profile.writtenSkills` | 16 Stände für Divisoren 2–9 und zwei-/dreistellige Ergebnisse |
| Halbschriftliche Division | `sd:mode:divisor`, `profile.semiSkills` | Drei Stufen × acht Divisoren, insgesamt 24 Stände |

`today.mode` erhält den Modus beim Wiederholen; der normale Startknopf beginnt eine neue gemischte Runde. Zusätzliche Lernstände müssen in Normalisierung, Belohnungssumme, Statistik und Backup enthalten bleiben. Historische Schlüssel dürfen nicht bloß wegen geänderter Generatoren gelöscht werden.

Punkt-vor-Strich-Aufgaben bestehen aus genau zwei Operationen, auch in Klammern, mit nichtnegativen ganzzahligen Ergebnissen bis 100. Die Auswertung verwendet kein `eval`. Vier eindeutige Auswahlantworten enthalten typische Fehlvorstellungen; ab zwei Fragen werden Klammer- und Nichtklammermuster gemischt. Alte Warteschlangenschlüssel erzeugen kompatible einfachere Aufgaben.

### Klammern verstehen und setzen

Der Klasse-5-Vorschlag enthält zwei Modi. **Klammern verstehen** übt gemischte Aufgaben mit Mal, Plus und Minus. Klammern stehen an wechselnden Stellen, zum Beispiel am Anfang, zwischen den Rechenzeichen oder in einer Rechnung mit verschachtelten Formen wie `2 · (3 · (4 + 1) − 2)`. Im ersten Modus wird das Ergebnis berechnet; die Erklärung führt von der innersten Klammer nach außen. Zahlen bleiben klein und Ergebnisse nichtnegative ganze Zahlen bis 100.

**Klammern setzen** ist ohne Lernstufen-Sperre verfügbar. Die linksbündige Rechnung enthält `=` und das Zielergebnis direkt in derselben Zeile. Wo der Bildschirm zu schmal ist, lässt sich die Zeile seitlich verschieben. Zwischen Zahlen und Rechenzeichen bleiben leere, antippbare Zwischenräume statt vorgefertigter Klammerknöpfe. Der Zwischenraum ganz links kann nur `(` setzen, der ganz rechts nur `)`; ein zweiter Tipp entfernt die Klammer direkt wieder. Ansonsten gilt: Ist links von einem Zwischenraum bereits eine Klammer offen, setzt der erste Tipp dort `)`; ein weiterer Tipp macht daraus `(`, der nächste entfernt die Klammer. Ohne offene Klammer links setzt der erste Tipp `(`; der nächste entfernt sie wieder (oder schließt sie, falls rechts davon noch eine andere Klammer offen ist). So lassen sich auch verschachtelte Gruppen bilden. Die Aufgaben variieren die Position der passenden Klammern. Die Oberfläche ist bewusst kompakt: Der Hinweis zum Tippen steht in der Aufgabenzeile, ein eigener Anleitungsabsatz entfällt. „Klammern prüfen“ steht direkt unter der Rechnung, „Zurücksetzen“ ist ein kleinerer Knopf mit 36 px Abstand darunter, damit er nicht versehentlich getroffen wird.

Die Eingabe wird mit einem kleinen rekursiven Auswerter für Plus, Minus, Mal und runde Klammern geprüft; es kommt kein `eval` zum Einsatz. Nicht zusammenpassende Klammern werden erklärt und nicht als falsche Antwort gezählt. Eine gültige Klammerung mit falschem Ergebnis zählt als Fehlversuch und wird wie andere Lernaufgaben später erneut gestellt. Beide Modi teilen `profile.bracketSkills`, die Historienoperation `brackets` und die vorhandene lokale Sicherung/Belohnungslogik; alte Profile erhalten sichere neue Standardwerte.

## Technischer Deep-Dive – schriftliche und halbschriftliche Division

Schriftliche Stellenwertdivision zerlegt den Quotienten nach Stellen und lässt Nullbeiträge aus. Bei `848 : 8 = 106` sind die Arbeitsschritte `800 : 8 = 100` und `48 : 8 = 6`; keine künstliche Zwischenzeile `0 : 8 = 0`. Drei H/T/U-Zellen pro Zahl erhalten ihre Stellenposition, Leerstellen gelten als null und werden nicht nachträglich rechtsbündig verschoben. Zeilen werden der Reihe nach geprüft, erst danach die Summe oben. Die komplette Aufgabe zählt einmal.

Halbschriftliche Modi `semi`, `semiFree` und `semiRest` erzeugen dreistellige Dividenden 100–999 und Divisoren 2–9. Alle verwenden große teilbare Hunderter- oder Zehneranteile; die gröbere Stufe darf durch Zusammenfassen übersprungen werden. Einer folgen erst, wenn keine größere Stufe mehr möglich ist. Der Divisor bleibt unverändert. Am Ende werden Summe und gegebenenfalls Rest bestätigt, ohne zusätzliche Multiplikationsprobe.

Zwischenfehler und Hinweise erlauben Korrektur; erst das bestätigte Gesamtergebnis einschließlich gegebenenfalls Rest löst eine gezählte Antwort aus. Gesamtergebnisfehler verwenden die üblichen Wiederholungen. Formularcallbacks werden mit Sitzungsrevision und Antwortsperre geschützt, damit alte Ereignisse nach Abbruch/Neustart keinen fremden Fortschritt buchen.

## Technischer Deep-Dive – Profile, Migration und Backup

Aktueller Wurzelschlüssel ist `km_1x1_trainer_v2`; `km_1x1_trainer_v1` dient als ältere Einzelprofil-Migrationsquelle. `normalizeProfile()` ergänzt sichere Vorgaben und erhält Fortschritt, Profile, Einstellungen, Serien, Sticker und Rekorde. Eine inkompatible Struktur braucht eine ausdrückliche Migration, keine stille Rücksetzung. Einstellungen können die aktive Aufgabenwarteschlange neu aufbauen.

Backups sind lokal erzeugte JSON-Dateien und werden vor Übernahme geprüft. Neue Lern- oder Rekordfelder brauchen Normalisierung und Import-/Exportunterstützung. `gamesPlayed` beginnt bei Migration mit null und `gamesTrackedSince`; historische Spielzahlen dürfen nicht aus Belohnungen geschätzt werden. Der Eltern-PIN ist eine lokale Bedienungssperre und keine Zugriffskontrolle gegen Personen mit Browser-/Dateizugriff.

**Ladefehler.** Lässt sich der gespeicherte Bestand nicht lesen (beschädigtes JSON, unbekannte Struktur, unpassende Skriptstände), setzt `loadRoot()` `loadFailed`: Die gespeicherte Zeichenkette bleibt unverändert, eine Kopie liegt unter `km_1x1_trainer_v2_unlesbar`, ein Hinweis erscheint und es wird nichts gespeichert. „Exportieren“ gibt dann die gespeicherten Rohdaten aus; ein gültiger Import beendet den Zustand. Scheitert nur das Schreiben (voller Speicher), läuft die Runde weiter und ein Hinweis erscheint. Hat ein anderer Tab gespeichert, schreibt der veraltete Tab nicht mehr und lädt bei der nächsten Benutzung neu. Beim Speichern entfallen unbenutzte Rechenarten je Verlaufstag; `normalizeProfile()` ergänzt sie wieder.

**Backup-Herkunft.** Exporte tragen `app: "mathTrainer"`. Der Import lehnt fremde Kennungen (etwa eine Vokabeltrainer-Sicherung) und Profile ohne `facts` ab; ältere Sicherungen ohne Kennung bleiben lesbar.

**Tageswechsel.** Bleibt die App über Mitternacht offen, beginnt die nächste Runde den neuen Tag (keine Bonusrunde von gestern); beim Zurückkehren auf die Startseite wird sie neu aufgebaut.

**Zahleneingabe.** Leerzeichen und Tausenderpunkte in Kapitelaufgaben (`12.000`, `12 000`) zählen als richtige Schreibweise.

## Technischer Deep-Dive – Belohnungen, Canvas und Spielphysik

Die ursprünglichen zwölf Canvas-Spiele teilen Lebenszyklus, Pause, erste-Spielaktion-Buchung, Profilrekorde und Touchabbildung. Das dreizehnte Spiel, Frog Punch, verwendet SVG-/DOM-Ziele und drei Zeitrunden; es ist in dieselbe Auswahl, Pause und Kontingentbuchung integriert. Als vierzehntes Spiel ergänzt Chicken Shooter eine eigenständige 90-Sekunden-Partie mit saisonalem Hühnerhof und eigener Top-5-Liste. Die ursprünglichen Spiele liegen in `app.js`, Doodle/2048/Käsejagd/Meteorflug in `arcade-extra.js` mit `VocabArcade.create()` als Schnittstelle. Ein Spiel auf der Auswahlseite zu öffnen bucht noch nichts ab. Aktive Spielzeit und Versuchszahl werden unabhängig vom Öffnen der Spielauswahl geführt. Eine Verlängerung derselben Welt wie in Vocabulator ist hier nicht implementiert.

Hat ein Lauf mit angebuchtem Kontingent begonnen, fragt der Zurück-Pfeil zuvor „Spiel beenden?“ (Weiterspielen oder Beenden); das Spiel ist währenddessen pausiert, Demos und beendete Spiele fragen nicht. Auf hohen Bildschirmen zeigt Gravity Run nur den Teil der Welt ab 190 Einheiten von links (hinter der Figur); Hindernisse, Tempo und Kollisionen bleiben unverändert. Die Pfeiltasten von Cleo reagieren beim Drücken, nicht erst beim Loslassen.

Bei Dino, Flattervogel, Turmbauer und Gravity Run schreibt die Spielschleife Zeit, Punkte und andere Anzeigen nur bei geändertem Text ins DOM.

### Tierische Leckerbude

Der eigene Avatar steht hinter der Theke, die Tiere stehen an. Bedient wird immer nur das vorderste Tier: Tippen (oder Ziffern 1 bis 9) gibt ihm ein Essen. Das zweite Tier zeigt seinen Wunsch die ganze Zeit in einer Gedankenblase. Ein Tier bestellt höchstens drei Sachen, und nichts wird gleichzeitig doppelt gewünscht.

| Stufe | Ziel | Besonderheit | Gewinn |
| --- | --- | --- | --- |
| Leicht | 12 Gäste in 30 s | 6 Speisen, höchstens 2 je Tier | – |
| Mittel | 15 Gäste in 30 s | 9 Speisen, höchstens 3 je Tier | – |
| Schwer | 24 Gäste in 40 s ohne Fehler | Bestellungen verdecken sich; wird bis Sekunde 20 schneller, danach 1 s je Tier. Bis dahin ist etwa jedes dritte Tier unsicher („?“) und entscheidet sich um | 3 Spiele |

Ein Kontingent enthält bis zu drei Versuche zu je 30 Sekunden (Schwer: 40), nach jedem Versuch darf das Kind die Stufe wechseln; mit dem erreichten Ziel ist das Spiel zu Ende. Drei verlorene Gäste beenden einen Versuch. Ein falsches Essen oder ein verlorener Gast zählt auf „Schwer“ als Fehler: Der Versuch läuft dann nur noch für Punkte, der nächste beginnt wieder fehlerfrei. Das beste Ergebnis kommt in Rekord und Top 5. Demo: `kiosk.html`, ohne Gewinn.

**Gewinn.** Höchstens einmal pro Kalendertag und Profil. `reward.kioskWonDay` hält den Tag des letzten Gewinns (`JJJJ-MM-TT` oder leer), die App schreibt ihn gut über `arcadeHost.credits.win(tag, anzahl)`.

**Technik.** `arcade/kiosk.js` enthält nur die Regeln (`create`, `setLevel`, `start`, `advance`, `serve`, `prize`) und ist ohne Browser testbar; `arcade/kiosk-art.js` zeichnet alles auf das Canvas (480 Einheiten breit, je nach Bildschirm 640 bis 860 hoch). Den Avatar liefert `arcadeHost.look.avatar()` als SVG. Halloween und Weihnachten ändern nur die Grafik. `arcade-core/tests/kiosk-bot.js` spielt simulierte Runden zum Abstimmen der Schwierigkeit.

**Ansicht.** Der Flippertisch ist gekippt gezeichnet (Blickwinkel etwa 26° aus der Senkrechten), dadurch ist rund ein Drittel mehr Tisch zu sehen, auf hohen Handys je nach Tisch sogar der ganze. Die Physik rechnet weiter auf dem flachen Tisch, Spielgefühl und Rekorde bleiben vergleichbar. `pinPoint()` in `arcade-extra.js` rechnet Tischpunkte samt Höhe in Bildpunkte um, `pinView` enthält den Blickwinkel. Das gedruckte Spielfeld wird einmal gezeichnet und in schmalen Streifen perspektivisch gelegt; Wände, Banden, Bumper, Flipper und Kugel kommen mit Höhe und Schatten darüber. Bewegte Aufbauten eines Tischs meldet `paint(c, s, stand)` über `stand()` an.

**Spielansicht auf dem Telefon.** `arcade/arcade.css` (aus arcade-core) wird als letztes Stylesheet geladen und gilt für alle 20 Spiele: dunkler Rahmen, Zeit und Punkte als große Felder, Tasten ab 58 px, Abstand zu Dynamic Island und Home-Balken. Im Hochformat zeichnen Dino-Sprung, Flattervogel, Turmbauer, Gravity Run, Bricks und Cleo Himmel, Boden oder Umgebung bis zum Rand; Spielwelt, Kollisionen und Tempo bleiben gleich. Wird die App ausgeblendet oder das Telefon gesperrt, pausiert ein laufendes Spiel; ein Tipp auf das Spielfeld setzt es fort. Lange Regeltexte sind gekürzt und über „Alle Regeln zeigen“ vollständig. Leere Bestenlisten werden ausgeblendet.

**Hinweisschilder.** In der Spielauswahl trägt ein neues Spiel „NEU“ und ein geändertes „UPDATE“, bis das Kind es einmal mit Guthaben gespielt hat. Gesteuert wird das mit `NEWS` in `arcade/records.js`: Nach einer sichtbaren Änderung `rev` um eins erhöhen. Das Profil merkt sich den gespielten Stand unter `reward.seen<Spiel>`.

### Kugel-Merge und Blockhafen

Beide Spiele bieten eine Partie mit bis zu fünf aktiven Minuten. Es gibt keine Frist für einzelne Züge. Beim Öffnen erscheint die Spielanleitung. Die erste Spielaktion löst eine verdiente Belohnung ein. Die Direktstarter [Kugel-Merge](merge.html) und [Blockhafen](harbor.html) öffnen kostenlose Offline-Demos ohne Änderung der Profilrekorde.

**Kugel-Merge.** Zum Zielen im Glas ziehen und zum Abwerfen loslassen. Alternativ mit den Pfeiltasten zielen und mit der Leertaste abwerfen. Das erste Paar besteht aus zwei Zweien. Berühren sich gleiche Zahlen, entsteht eine doppelt so große Zahl, deren Wert als Punkte zählt. Auch eine soeben entstandene Kugel kann gleich weiter verschmelzen. Oben rechts steht die nächste Kugel. Das erste Ziel ist eine 16. Ab einer selbst gebauten 32 können auch Achter fallen. Die wachsenden Kugeln brauchen Platz. Bleibt der Stapel über der gestrichelten Linie, endet die Partie. Die Linie liegt 56 Einheiten tiefer als im Kern-Standard (Höhe 230).

**Blockhafen.** Eine der drei Frachten wählen und auf dem 8 × 8 Felder großen Kai platzieren. Dazu auf das linke obere Zielfeld der Form tippen oder die Fracht dorthin ziehen. „Drehen“ dreht die ausgewählte Fracht um 90 Grad. An der Tastatur wechselt N die Fracht, R dreht, die Pfeile bewegen die Vorschau, die Leertaste setzt. Die erste Dreierkiste kann die unterste Reihe schließen. Jede volle Reihe oder Spalte wird geräumt. Ein gelegtes Feld zählt einen Punkt. Eine geräumte Linie gibt zehn Zusatzpunkte, zwei im selben Zug geben vierzig. Erst nach der dritten Platzierung kommt neue Fracht. Ab der dritten Lieferung kommen längere und verzweigte Formen hinzu, ab der fünften auch ein Fünferwinkel. Die Partie endet, wenn keine verbliebene Fracht in irgendeiner Drehung passt.

**Technischer Ablauf.** Beide Definitionen in `arcade-extra.js` verwenden die feste Spielfläche von 480 × 640 und die gemeinsame Eingabe-, Pausen- und Zeitsteuerung in `app.js`. Kugel-Merge simuliert Kreisbewegungen und Kontakte in Teilschritten von höchstens 1/120 Sekunde. Neue und schnell fallende Kugeln zählen nicht zum Überlauf. Der Stapel muss 1,5 aktive Sekunden am Rand bleiben. Blockhafen speichert im laufenden Spiel 64 Feldwerte, die drei Frachtplätze, deren Formen und das gewählte Zielfeld. Eine ungültige Platzierung behält die Fracht. Volle Linien werden vor dem Räumen gemeinsam ermittelt. Nur Punktebestwerte bleiben über die Partie hinaus erhalten. `bestMergeScore` und `bestHarborScore` werden im Profilbackup mitgeführt und bei älteren Profilen mit 0 initialisiert.

### Mini-Golf, Schatzgreifer und Taschen-Flipper

Die drei Spiele stammen aus Vocabulator `dd849bd` (Version 66, MIT). Sie verwenden die übernommenen Canvas-Grafiken, Physik, Eingaberegeln und mobilen Spielflächen. Im Mathetrainer teilen sie sich mit den vorhandenen Spielen die Kontingentbuchung bei der ersten Spielaktion, Pause und drei Minuten aktive Spielzeit.

- **Mini-Golf** bietet sechs Bahnen mit eigenen Hindernissen, darunter Mühle, Sprungschanze und Burgtunnel. Im Spielfeld zurückziehen und loslassen. Per Tastatur mit links/rechts zielen, mit hoch/runter die Kraft wählen und mit der Leertaste schlagen. Nach sechs erfolglosen Schlägen ist ein Versuch verbraucht. Auf Mühlenhof und Steilkurve zeigen weiße Punkte den Weg (Bande bzw. U-Kurve) und Ziel und Kraft sind dafür voreingestellt; der Becher fängt Bälle bis 20 Einheiten Abstand und Tempo 400.
- **Schatzgreifer** startet beim ersten Tippen auf das Spielfeld oder per Leertaste. Weitere Eingaben lassen den Greifer ausfahren. Sechs Fische schwimmen in eigenen Tiefen; ihre Punktzahl steht auf dem Fisch. Die Tiefe bestimmt die höchstmögliche Größe: oben nur kleine, in der Mitte auch mittlere und große, ganz unten auch riesige – kleine kommen überall vor. Je tiefer, desto langsamer (von 140 bis 42 Spieleinheiten je Sekunde); große Fische schwimmen 1,4-mal, riesige 1,8-mal so schnell wie ihre Bahn. Der eingeholte Haken hängt 24 Einheiten unter der Rutenspitze. Gefangene Fische schwimmen von der Seite wieder herein. Die Punkte sind Tiefenwert (10 bis 60) mal Größe (klein 1, mittel 2, groß 3, riesig 5), also bei gleicher Größe unten mehr, höchstens 300. Der Haken fängt das Erste, was er berührt, für die tiefen Fische braucht es also eine Lücke darüber. Große Fische werden langsamer eingeholt; wertvolle kommen später wieder (nach `Punkte / 20` Sekunden, mindestens 3,5), oft in anderer Größe. Truhe (100), Perlen (30), allerlei Gerümpel (Stiefel, Dose, Turnschuh, altes Fahrrad, Autoreifen, Kloschüssel, Socke, Unterhose, Gartenzwerg und Fernseher (je −500)) liegen am Grund, die Krabbe trägt einen Schatz (200). Die drei aktiven Minuten begrenzen die Runde.

  Für Spannung sorgen vier Ereignisse:
  - **Fangserie:** Der 3. und 4. Fang in Folge zählt doppelt, ab dem 5. dreifach. Fehlwurf, Müll oder Hai beenden die Serie; Minuspunkte werden nicht vervielfacht.
  - **Hai:** erstmals nach 30 Sekunden, dann alle 22 Sekunden. Er wird 1,6 Sekunden lang am Rand angekündigt, kreuzt das Wasser, dreht für eine bereits passierte Beute genau einmal um und sucht dabei auf und ab: zur eingeholten Beute, sonst quer durch die Tiefen. Berührt er sie, ist sie weg; Punkte werden nicht abgezogen.
  - **Goldfisch:** erstmals nach 18 Sekunden, dann alle 40 Sekunden, nur für die Dauer einer Querung. Er bringt 50 Punkte und 10 Sekunden Zusatzzeit, höchstens 30 Sekunden je Partie.
  - **Hai angeln:** Trifft der Haken den Hai, gibt er 2000 Punkte, sobald er am Boot ist. Er schwimmt sofort auf dem kürzesten Weg (links, rechts oder unten) los. Ab 4 Tipps je Sekunde wird eingeholt (voll ausgefahrene Leine 10 Sekunden, kürzere anteilig), langsameres Tippen hält ihn nur; nach 0,6 Sekunden ohne Tippen zieht er wieder. Entkommt er aus dem Bild, kostet das 1000 Punkte. „Tippen!!!!“ steht durchsichtig links oben im Wasser und wird rot, während er zieht.
  - **Wunschfisch:** Oben rechts erscheint eine Karte mit einem der sechs Fische (Farbe und Punktzahl seiner Bahn, immer gleich groß). 1 bis 5 Sekunden später schwimmt genau dieser Fisch einmal leuchtend und schnell durch seine Bahn: ganz oben in 2,5 Sekunden, ganz unten in 5, dazwischen gleichmäßig abgestuft. Gefangen bringt er immer 1000 Punkte (ohne Serien- oder Schwarmfaktor). Sobald er das Bild verlassen hat oder am Haken hängt, verschwindet die Karte; die nächste erscheint nach 10 bis 20 Sekunden (die erste ebenso nach Spielstart).
  - **Schwarm:** In den letzten 30 Sekunden kommen acht weitere Fische dazu, und alle Gewinne zählen doppelt (zusätzlich zur Serie). Die Zahlen auf den Fischen zeigen den verdoppelten Wert.

  Technik: Hai, Goldfisch und Schwarm laufen ohne Zufall über `grabEvents()`; nur der Wunschfisch (`wishEvents()`, Zustand `wish` und `wishAt`) wählt Fisch, Wartezeit und Richtung zufällig. Alles zählt in aktiven Sekunden, Pausen zählen nicht. Spielzustand: `streak`, `swarm`, `shark`, `gold`, `bonusMs`. `sharkBite()` prüft während des Einholens die Berührung. `gameDurationMs()` in `app.js` addiert `bonusMs` zur Spielzeit. `fishLanes` in `arcade-extra.js` beschreibt je Fisch Tiefe, Tiefenwert, Schwimmtempo, Größenfolge und Farben, `fishSizes` je Größe Maßstab, Punktefaktor und Einholtempo (`weight`). `grow()` setzt beim Spielstart und nach jedem Fang die nächste Größe der Folge (ohne Zufall); `swim()` lässt ihn gleichmäßig seine Bahn ziehen und am Rand wenden; nach einem Fang oder Haibiss setzt `enterFrom()` ihn außerhalb des Bildes ab, von wo er hereinschwimmt (ebenso der Schwarm), `hooked()` prüft den Treffer gegen die gezeichnete Körperellipse.
- **Taschen-Flipper** bietet vor dem ersten Flipperschlag vier Tische zur Wahl: „Orbit-Express“, „Jahrmarkt“, „Uhrturm“ und „Tiefsee“. Die Wahl wird je Profil gemerkt; jeder Tisch hat eigenen Rekord und eigene Top 5. Im **Jahrmarkt** liegen zwei Flipperpaare übereinander. Drei umwerfbare Dosen über den oberen Flippern geben je 50 Punkte, 200 je Runde und 1000 in der dritten Runde; die Anzeige oben im Bild zeigt Luftballon, Ente und Teddy als Stand der Runden, die in der Partie gewonnenen Teddys und die noch stehenden Dosen. Achterbahn (rechts) und Wasserbahn (links) führen die Kugel auf den oberen Flipper ihrer Seite und füllen je zwei der acht Riesenrad-Lichter, ein Spinner füllt ein bis zwei. Die Losbude zahlt bei vollem Rad 200, 500 oder 1000 Punkte, sonst 30. Die Zahlenbahnen 1-2-3 verdoppeln die Bumper bis zum Kugelverlust und fahren 12 Sekunden lang einen Rettungspfosten zwischen die unteren Flipper, der einmal rettet. Im **Uhrturm** stellt jede Treppe die Uhr zwei Stunden weiter, abwechselnd links und rechts innerhalb von 8 Sekunden drei; bei zwölf läuft 30 Sekunden die Geisterstunde mit dreifachen Treppenpunkten und 1000 Punkten für die Glocke (sonst 100). Er hat zwei Flipperpaare und rechts in der Mitte einen einzelnen Flipper. In der **Tiefsee** öffnen die fünf Blasen P-E-R-L-E die Muschel; ein Treffer hinein gibt 1500 Punkte, danach beginnt das Sammeln neu. Ein Aufstrom links hebt die Kugel, Quallen pendeln und stoßen sie weg. Die Rampen führen die Kugel spielbar zurück: die Treppen des Uhrturms auf den oberen Flipper derselben Seite, die beiden Bahnen des Jahrmarkts ebenso. Alle vier Tische zeigen den Stand ihres Ziels oben fest im Bild. Im **Orbit-Express** öffnen Planeten-Bumper aller drei Farben den Hyperraum; jeder Sprung führt zum nächsten Ziel (Mars, Saturn, Neptun), der dritte gibt zusätzlich 1000 Punkte Galaxie-Jackpot. Die Anzeige oben zeigt gesammelte Farben und erreichte Planeten, ein Pfeil weist auf das offene Tor. Die folgende Beschreibung von Münzen und Ebenen gilt für den Orbit-Express. Der Flipper startet über die linke oder rechte Feldhälfte oder Pfeiltaste. Kurz antippen schlägt, gedrückt halten lässt die Flipper dieser Seite oben, sodass die Kugel darauf zur Ruhe kommt; loslassen und erneut drücken schießt. Unten zwischen den Flippern leuchtet die Lampe „BALL-SAVE“, solange eine verlorene Kugel neu serviert wird (6 Sekunden ab Start, in den letzten 2 Sekunden blinkend). Treffer, Münzen, Fahrten und Rettung haben eigene Töne; die Toneinstellung des Profils schaltet sie ab. Die Kamera folgt der Kugel über drei Ebenen. Bumper, Röhren und Rampen sammeln Punkte. Oben liegt eine Reihe aus acht Münzen, die mit der Kugel abgeschossen werden (`coins`, `coinTier` im Spielzustand; die Münzen sind kein Hindernis: die Kugel fliegt hindurch und sammelt jede berührte Münze ein, Abstand unter 23 Einheiten). Die erste Reihe ist gelb (je 25 Punkte); die Münzfarben entsprechen den Lampenfarben des Spielfelds (Bernstein `#ffb340`, Mint `#35e0b8`, Flieder `#c77dff`). Sind alle Münzen weg, erscheint sofort eine grüne Reihe (je 50), danach eine lila (je 100). Wird auch die lila Reihe geräumt, gibt es 500 Bonuspunkte und eine neue lila Reihe. Die Kugel wirkt etwas schwerer: Schwerkraft 700 statt 650, Rückprall an Bumpern 0,88 statt 1 (Stoß 4 statt 5 pro Einheit Abstand), an Rails 0,78 statt 0,86 und an den Flipperarmen 0,70 statt 0,78. Die Abschussgeschwindigkeit der Flipperarme bleibt gleich; die Steighöhe sinkt dadurch von rund 672 auf 624 Einheiten und reicht weiterhin bis zur nächsten Ebene. Die Einfahrtstrichter der vier Rampen haben einen Fangradius von 46 statt 28 Einheiten (`funnel` im Tischobjekt) und sind entsprechend größer gezeichnet. Während einer Röhrenfahrt gibt es keine Münztreffer; der Münzstand bleibt auch nach einer verlorenen Kugel erhalten. Drei verlorene Kugeln beenden die Partie.

**Bestenlisten in allen Spielen.** Jedes Spiel zeigt eine persönliche Top 5 mit Datum und Punkten: die Canvas-Spiele auf der Start- und Endkarte, Frog Punch und Chicken Shooter unter dem Spielfeld, sobald es einen Eintrag gibt; der Taschen-Flipper führt je Tisch eine eigene Liste. Eingetragen werden beendete Partien (Versuche aufgebraucht oder Zeit abgelaufen) mit mindestens einem Punkt, keine Demos oder Abbrüche. Solange nach Zeitablauf noch „Weiterspielen“ möglich ist, wird erst beim Beenden oder Neustart eingetragen. Die Listen liegen im Profil unter `reward.<spiel>Leaderboard` (etwa `dinoLeaderboard`, `harborLeaderboard`; Flipper zusätzlich `pinballFairLeaderboard`, `pinballClockLeaderboard`, `pinballDeepLeaderboard`) als höchstens fünf `{id, at, score}`-Einträge. Alle Namen stehen zentral in `ArcadeRecords.BOARDS` (`arcade/records.js`); ältere Profile und Sicherungen erhalten leere Listen. Bei Querformat mit höchstens 500 px Höhe wird die Liste ausgeblendet. `arcadeSaveResult()` läuft genau einmal je Partie; die eigene Partie ist hervorgehoben.

`arcade-extra.js` stellt die drei Definitionen über `VocabArcade.create()` bereit. Mini-Golf und Schatzgreifer verwenden ein festes Spielfeld von 480 × 640 Spieleinheiten. Beim Schatzgreifer (`minHeight: 640`, `maxHeight: 1120`) wächst die Bildhöhe in der Spielansicht mit dem Bildschirm: Das Spielfeld bleibt mittig, darüber wird mehr Himmel, darunter mehr Sand gezeichnet. Spielregeln und Trefferflächen bleiben gleich. Taschen-Flipper berechnet die Höhe des scrollenden Ausschnitts aus dem verfügbaren Bereich. Mini-Golf und Flipper prüfen ihre Kollisionen in Teilschritten bis 1/120 Sekunde. `app.js` übernimmt Start, Pause, Kontingent, Zeitlimit und Rekorde. `bestGolfScore`, `bestGrabScore` und `bestPinballScore` sind Profilfelder und werden im normalen Profilbackup mitgeführt. Fehlende Rekorde erhalten den Startwert null. Die Offline-Direktstarter `golf.html`, `grab.html` und `pinball.html` laden dieselben Spiele als Demos ohne Kontingentbuchung oder Rekordänderung.

**Flipper, Töne und Ball-Save.** `s.keys` hält je Seite, ob gedrückt ist, `s.flips` das Schlagfenster von 0,12 Sekunden nach einem neuen Druck und `s.lift` die Flipperstellung von 0 bis 1 (hoch in 48 ms, zurück in 105 ms). Nur ein Kontakt im Schlagfenster schießt die Kugel, und die Richtung hängt von der Kontaktstelle ab: am Drehpunkt 18 Grad zur eigenen Seite, an der Spitze 26 Grad quer über den Tisch, dazwischen gleitend (gemessen am Kugelmittelpunkt rund −14 bis +22 Grad); ein gehaltener Flipper wirkt danach als normale Wand. `app.js` gibt den Flipper erst frei, wenn der letzte Finger auf dieser Feldhälfte losgelassen hat (`pinPointers`); Pause setzt `s.keys` zurück. Wer zugleich Taste, Button und Feld derselben Seite benutzt, gibt mit dem ersten Loslassen frei. Die Engine meldet Töne über `host.sound(name)`, `playPinballSound()` erzeugt sie mit WebAudio ohne Audiodateien. Die Position der Ball-Save-Lampe steht als `saveLamp` im Tischobjekt.

**Flippertisch als Daten.** Der Tisch „Orbit-Express“ steht als Objekt `pinTables.orbit` in `arcade-extra.js`: Höhe und Abflusskante, Startpunkt und Startfahrt, Flipperpaare, Bumper, Leitschienen, Fahrten, Höhe der Münzreihe und die Hintergrundgrafik `art(c)`. Beim Start setzt `init` den Tisch in `s.table`; Kollision, Kamera und Zeichnung lesen dieselben Werte. Eine Fahrt mit `needsLamps` öffnet erst, wenn alle drei Bumperlampen leuchten, und löscht sie beim Befahren. Die Breite von 480 Einheiten, die acht Münzen, Punktwerte und Physikkonstanten gelten weiterhin fest in der Engine. Der zweite Tisch `pinTables.fair` nutzt zusätzlich die optionalen Haken `reset` (je Partie), `serve` (je Kugel), `update` (freie Kugel) und `paint` für eigene Elemente. `s.hold` hält die Kugel in der Losbude fest, `unstick` stößt eine liegengebliebene Kugel nach 1,5 Sekunden an, sofern kein Flipper gehalten wird. Ist der Ausschnitt höher als der Tisch, zentriert `cameraAt()` ihn. `app.js` merkt die Wahl in `reward.pinballTable`; der Jahrmarkt speichert in `bestPinballFairScore` und `pinballFairLeaderboard`, der Orbit-Express weiter in den bisherigen Feldern. `pinTables.clock` und `pinTables.deep` nutzen zusätzlich `ridden` (befahrene Fahrt), `hud` (Zielanzeige in Bildschirmkoordinaten, Meldungen rücken darunter) und Flipper mit `sides` für nur eine Seite; ihre Rekorde liegen in `bestPinballClockScore`/`pinballClockLeaderboard` und `bestPinballDeepScore`/`pinballDeepLeaderboard`. Der Demo-Aufruf `index.html?demo=pinball&table=fair` (auch `clock`, `deep`, `orbit`) wählt einen Tisch, ohne das Profil zu ändern. Jeder Tisch bringt in `skin` seine eigenen Farben und Zeichenroutinen für Himmel, Rahmen, Wände, Bumper, Fahrten und Meldungshintergrund mit; die Engine hat keine Standardoptik. Punktwerte und Schwierigkeit der drei neuen Tische sind bisher nur simuliert, nicht durch Probespiel abgestimmt.

**Spielkontingent im Menü.** Der Menüpunkt „Spiele“ zeigt die freigeschalteten Spiele des aktiven Profils in Klammern, zum Beispiel „Spiele (31)“; ohne Guthaben steht dort nur „Spiele“. `updateGamesNav()` in `app.js` aktualisiert die Beschriftung bei jedem Speichern und Ansichtswechsel.

### Nachrichtenkarten für Start, Fehlversuch und Endstand

Die zwölf Canvas-Spiele von Dino bis Meteorflug zeigen Hinweise, Fehlversuche und Ergebnisse in einer mittigen Karte. Tippen auf die Karte oder daneben erreicht dieselbe Spielsteuerung. Während des Spiels verschwindet die Karte. Lange Ergebnisse brechen um und lassen sich bei Platzmangel in der Karte scrollen. Der vorhandene Button für ein weiteres Spiel bleibt außerhalb des Feldes. Frog Punch und Chicken Shooter nutzen ihre eigenen Anzeigen.

In `index.html` gruppiert `.game-message-card` die vorhandenen Titel- und Textknoten innerhalb der Live-Region `.game-overlay`. Die Zustandsfunktionen in `app.js` setzen weiterhin Texte und `hidden` über die vorhandenen IDs. Eingaben erreichen den bestehenden Listener des Spielfelds. `styles.css` begrenzt die Kartenbreite auf 320 CSS-Pixel, dimmt die Spielfläche leicht und reduziert die Kartenpolsterung im niedrigen Querformat. Die bestehende Pauseebene deckt auch die Nachrichtenkarte ab.

### Statusleiste in der Spielansicht

In der geöffneten Spielansicht sind Zeit und Punkte kräftiger gesetzt als Versuch, Stufe und andere Zusatzwerte. Gleich breite Ziffern halten die Anzeige beim Sekunden- und Punktewechsel ruhiger. In Gravity Run stehen Zeit, Punkte und Versuch in der ersten Zeile, Stufe und Münzen in der zweiten. Chicken Shooter bietet weiterhin während des Spiels „Nachladen“ mit dem aktuellen Ladezustand als mindestens 44 CSS-Pixel hohen Button.

`styles.css` ordnet die vorhandenen `Time`- und `Score`-IDs innerhalb der aktiven immersiven Ansicht als Hauptwerte ein. Das Gravity-Raster verwendet die vorhandenen fünf Statusfelder. Separate Rekordfelder sind in der immersiven Ansicht ausgeblendet. Bereits zusammengefasste Angaben können innerhalb ihres Felds umbrechen, etwa Punkte und Rekord bei Dino-Sprung oder Zeit und letzter Versuch beim Turmbauer. Die Anzeige liest weiterhin die von `app.js` gesetzten Werte für Zeit, Versuche, Punkte und Ladezustand. Der CSS-Wechsel benötigt keine Anpassung des Spielfortschritts oder der Profildaten.

### Tastatursteuerung für Dino-Sprung, Flattervogel und Turmbauer

Mit Tab erreichst du zuerst die Toolbar und danach das Spielfeld. Ein dunkler und ein heller Rand markieren den Tastaturfokus. Drücke auf dem Feld die Leertaste zum Springen oder Flattern. Beim Turmbauer startest du damit zuerst den Versuch und setzt den Stein mit dem nächsten Tastendruck. Alternativ funktionieren Pfeil hoch bei Dino und Flattervogel, Pfeil runter beim Turmbauer und ein Tipp oder Klick aufs Feld.

In `index.html` stehen die drei Spielfelder als benannte Gruppen mit `tabindex="0"` in der Fokusreihenfolge. Die vorhandenen Statusmeldungen beschreiben das Feld, und `styles.css` zeichnet die Fokusmarkierung innerhalb der Spielfläche. Der dokumentweite Tasten-Listener in `app.js` routet die Leertaste und die Pfeiltasten zu den bestehenden Spielaktionen. Er unterdrückt die automatische Wiederholung der Leertaste. Toolbar-Buttons verarbeiten ihre eigene Tastaturaktion, etwa Pause oder Fortsetzen. Das Fokussieren eines Feldes löst keine Spielaktion aus. Pause und Kontingentbuchung werden weiterhin von den jeweiligen Spielaktionen geprüft.

### 2048: Start, ein Versuch und endgültiges Spielende

Ein Tipp/Klick auf das Spielfeld startet die aktive Zeit und bucht genau ein
Kontingent, ohne Zahlen zu bewegen oder einen neuen Stein zu erzeugen. Wischen,
Pfeiltasten und Bildschirmtasten können ebenfalls starten und bewegen die Zahlen.
Das Öffnen der Spielauswahl oder des Bereitschaftsbildschirms allein verbraucht
weiterhin kein Kontingent. Die maximale Dauer bleibt bei fünf aktiven Minuten;
Pause und ausgeblendete Ansichten halten die Zeit an.

`canMove()` in `arcade-extra.js` lässt das Spiel bei jedem freien Feld weiterlaufen.
Auch ein vollständig gefülltes Feld bleibt spielbar, wenn gleiche benachbarte
Zahlen noch verschmelzen können. Erst ein volles, blockiertes Feld meldet
„Kein Zug mehr möglich“. Ein unveränderter Zug erzeugt keinen neuen Stein.
Die Prüfung nach einem Zug wartet dessen kurze Animation ab.

`loseArcadeAttempt()` in `app.js` beendet 2048 bereits nach diesem ersten Versuch.
Die frühere Rettung durch Entfernen der zwei kleinsten Steine entfällt. Sie war
der Grund für freie Felder unter der Blockiert-Meldung. `finishArcadeGame()`
stoppt die Simulation, löscht vorgemerkte Züge und die Animation und zeichnet das
unveränderte endgültige Brett. Taps, Wischbewegungen, Pfeile und weitere Updates
können es anschließend nicht fortsetzen. Ein neuer Durchlauf benötigt ein neues
Kontingent; Demos können wie bisher ohne Lernkontingent neu gestartet werden.
Der Profilrekord wird gespeichert; Profil- und Backupformat ändern sich nicht.
Die übrigen Spiele behalten ihre Versuchszahl.

Canvas-Zeichenauflösung folgt Anzeige und Pixeldichte, logische Weltkoordinaten und Kollisionen bleiben davon getrennt. Physik darf nicht von Retina-Pixelmaßen abhängen. Pause und versteckte Ansichten stoppen aktive Zeit. `gameDurationMs()` liefert die Sonderdauer für Bricks/2048 und muss in HUD, Zeitende und Versuchswiederaufnahme konsistent verwendet werden.

Bricks nutzt `351 * 1.25^(level-1)` als Grundtempo; Extras multiplizieren dieses zusätzlich. Das goldene Extra **Mehrfachball** verdreifacht alle aktiven Bälle: Jeder Ball bleibt bestehen und erhält zwei Kopien mit ±0,35 rad Abweichung (vorher entstanden höchstens drei Bälle insgesamt). Nur die Sicherheitsgrenze `BRICK_MAX_BALLS = 120` begrenzt die Gesamtzahl; bei Erreichen werden keine weiteren Kopien erzeugt, und das Extra fällt dann nicht mehr. Tower speichert unveränderliche Welt-Y-Positionen und verschiebt nur die Kamera einschließlich Boden und Kulisse. Cleo kollidiert rasterbasiert, zeichnet interpoliert und puffert höchstens einen nächsten Richtungswechsel. Schneefahrt startet mit 286 px/s, verwendet 100–200 % mit +20 Prozentpunkten pro gelandetem Flip und aktivem Abbau von einem Punkt pro Sekunde. Der Verfolger hält sein beim Start festgelegtes Tempo und stürzt nach mindestens 20 aktiven Sekunden an der nächsten Schlucht ab. Meteorflug behält Geschwindigkeit als Vektor; Fingerkontakt richtet und beschleunigt, setzt die Geschwindigkeit aber nicht direkt.

Automatische Saisons stammen aus einer gemeinsamen lokalen Kalendersteuerung. Dekoration und reduzierte Bewegung ändern keine Trefferflächen oder Level-Zufallswerte. Konfetti erscheint beim Lernabschluss und bei einer perfekten Frog-Punch-Runde; beim Ansichtswechsel und vor der nächsten Frog-Punch-Runde wird es entfernt. Herkunft und bewusst abweichende Regeln gegenüber Vocabulator sind in `agent.md` dokumentiert.

Für einen möglichen Ausbau des Taschen-Flippers auf vier wählbare Tische liegt eine [Recherche mit Layout-Vorschlägen](docs/research/pinball-layouts.md) vor. Die Recherche beschreibt den Entwurf; umgesetzt sind bisher der heutige Tisch als Datenobjekt, haltbare Flipper, Töne, die Ball-Save-Lampe, die Tischauswahl und alle vier Tische (Tiefsee ohne Multiball). Entschieden ist: Er zählt als einer der vier, es gibt keine Matheaufgaben im Spiel und vorerst nur eine Kugel.

## Mathematik 4. Klasse Bayern

Grundlage ist der LehrplanPLUS Grundschule Bayern. Umgesetzt sind daraus die Voreinstellung „Klasse 4 Bayern“, die vier schriftlichen Verfahren, Größen und Zeit sowie Zahlen bis 1 Million mit Überschlag und Kontrolle. Version 102 ergänzt Geometrie, Daten und Zufall, Kombinatorik, Kopfrechnen, Muster und Sachaufgaben je Themengebiet (siehe unten).

### Schriftlich rechnen

Die Aufgaben stehen im Kästchenraster. **Das Ergebnis entscheidet** (bei Division Ergebnis und Rest). Zwischenzeilen sind Hilfe: Leer sind sie in Ordnung, falsch ausgefüllte Ziffern werden rot markiert und die Rückmeldung bleibt stehen. „So geht’s“ klappt eine kurze Erklärung auf.

- **Addieren:** zwei oder drei Summanden, freiwillige Übertragskästchen. Der Cursor läuft von rechts nach links.
- **Subtrahieren:** Abziehverfahren. Ein Tipp auf eine Ziffer oben streicht sie, darüber liegen freiwillige Notizkästchen.
- **Multiplizieren:** ein- und zweistellige Multiplikatoren. Zwei Teilprodukte in beliebiger Reihenfolge (die letzte Null darf fehlen), darunter Übertragskästchen und Summe.
- **Dividieren:** Teiler 2 bis 10, Dividenden bis fünfstellig. Die erste Zeile zeigt `Dividend : Teiler =` mit Ergebnis- und Restkästchen. Nach einer Ergebnisziffer springt der Cursor in die Abzieh-Zeile, dann darunter, dann zur nächsten Ergebnisziffer. In diesen Zeilen tippt man Ziffern in Leserichtung, sie bleiben rechtsbündig. Bei Rest 0 darf das Restfeld leer bleiben.

Das bisherige Formular „Schriftlich dividieren“ bleibt als **Division in Teilschritten (Vorstufe)** erhalten.

### Größen, Zeit, große Zahlen, Überschlag

- **Größen umwandeln:** km/m, m/cm, cm/mm, kg/g, l/ml, €/ct; Kommaschreibweise nur für m und €; ½, ¼, ¾; vergleichen; Preise hochrechnen. Kommaantworten gelten mit Komma oder Punkt. Eine Frage nach der passenden Einheit gibt es bewusst nicht.
- **Zeit und Zeitspannen:** Einheiten, Ankunft, Beginn, Dauer, Viertel- und halbe Stunden.
- **Zahlen bis 1 Million:** Stellenwerte in einer waagerechten Stellenwerttafel (HT ZT T | H Z E, auch für Zahlen bis 10.000 mit T H Z E), Ergänzen, Nachbarzahlen, Vergleichen, Zahlenstrahl, Folgen, Zahlwörter. Ab fünf Stellen trennt ein schmales Leerzeichen die Dreiergruppen; eingegeben wird ohne Trennung. Die Stellenwerttafel hat je Spalte ein Kästchen mit Ziffer; der Cursor springt nach rechts, ein dicker Strich trennt die Tausender von den Einern, darunter erklärt eine Zeile die Kürzel. Die Aufgabe liefert dafür `placeTable:true`; `renderCurriculumQuestion()` zeichnet daraus die Tabelle.
- **Nachbarzahlen am Zahlenstrahl** (Modus `numberLine`, Kapitel `numberLine`, Arten `thousand`, `tenThousand`, `hundredThousand`, `gap`, `table`): Ein Zahlenstrahl über zwei große Einheiten (21 Striche) steht oben; ein kleiner Strich ist ein Zehntel eines großen. Bei Nachbar-Tausendern ist ein kleiner Strich 100 und ein großer 1000, bei Nachbar-Zehntausendern 1000 und 10 000, bei Nachbar-Hunderttausendern 10 000 und 100 000. Der Strich in der Mitte zwischen zwei großen Strichen (der Fünfer-Strich) ist etwas länger als die übrigen kleinen. Beschriftet sind nur die drei großen Striche; wie viel ein kleiner Strich gilt, steht bewusst nicht dabei – das leitet das Kind aus den beschrifteten Strichen selbst her (erst nach der Antwort nennt die Erklärung die Schrittweiten). **Zählweise:** Jeder Ballon zählt als eine Aufgabe der Runde (ein Fortschrittspunkt oben); bei fünf Aufgaben pro Runde sind das z. B. eine Aufgabe mit drei Ballons und eine mit zwei. Die Aufgabe trägt nur so viele Ballons, wie in der Runde noch übrig sind (`curriculum.question(kapitel, art, {balloons:n})`, `taskWeight()` in `app.js`); die Punkte der laufenden Aufgabe sind gemeinsam hervorgehoben. Sind alle Ballons richtig, zählt jeder als richtig, sonst zählen die richtigen Ballons einzeln für „Richtig“ am Rundenende. Der Lernstand der Art (Box, Wiederholung, Freischaltschwellen) wird weiter einmal je Aufgabe geführt. Bis zu drei Luftballons A, B, C hängen immer an kleinen Strichen, nie an einem großen und nie näher als drei Striche beieinander. Vier Modi, **automatisch gestuft**: Zu Beginn kommen nur Modus 1 und 2 (Arten `thousand`/`tenThousand`/`hundredThousand`, zufällig abwechselnd). Der Abstand (Art `gap`, Modus 3) kommt dazu, sobald in diesen drei Arten zusammen mindestens 10 Antworten richtig waren und mindestens 75 % aller Antworten dort richtig sind. Die Tabelle (Art `table`, Modus 4) kommt dazu, sobald mindestens 8 Abstände richtig waren (ebenfalls mindestens 75 %). **Von Hand weiter:** Am Ende einer Runde dieses Blocks erscheint, solange die nächste Stufe noch gesperrt ist und nicht schon in der Runde vorkam, der Knopf „Weiter mit dem Abstand zu den Nachbarn“ (nach einer Zahlenstrahl-Runde) bzw. „Weiter mit der Nachbar-Tabelle“ (nach einer Abstands-Runde). Er startet sofort eine Runde nur mit dieser Stufe (`numberLineForce`); die Stufe bleibt in normalen Runden gesperrt, bis die Schwelle erreicht ist, ihre richtigen Antworten zählen aber für die nächste Schwelle mit. Die Freischaltung rechnet `numberLineUnlocked()` in `app.js` aus den vorhandenen Lernständen (`correctCount`, `wrongCount`); es gibt keinen eigenen Speicher, und die gesperrten Arten kommen weder in die Aufgabenschlange noch in Wiederholungen: **Finden** (die Ballons hängen am Strahl, die Zahlen werden eingetippt) oder **Setzen** (die Zahlen stehen auf drei Schaltflächen, die Ballons werden gesetzt). Beim Setzen wählt man einen Ballon, tippt auf den Strahl oder zieht (rastet auf dem nächsten Strich ein) oder tippt einen bereits gesetzten Ballon bewusst an – erst dann erscheinen die beiden Knöpfe „◀ ein Strich“ und „ein Strich ▶“ (bzw. die Pfeiltasten) zum Feinjustieren, direkt unter dem Zahlenstrahl und über den Ballon-Schaltflächen; direkt nach dem Setzen springt die Auswahl zum nächsten freien Ballon und die Knöpfe bleiben ausgeblendet (ihr Platz bleibt reserviert, nichts springt). Ein gesetzter Ballon lässt sich antippen und neu setzen, zwei Ballons passen nicht auf denselben Strich. Nach der Prüfung sind richtige Ballons grün, falsche rot, und eine grün gestrichelte Hülle zeigt die richtige Stelle. **Abstand** (Modus 3): Ein Ballon hängt bei einer Zahl, gefragt sind die Abstände zum kleineren und zum größeren Nachbarn. In rund einem Drittel der Aufgaben ist die Zahl selbst ein ganzer Tausender, Zehntausender oder Hunderttausender; sie hängt dann auf dem mittleren großen Strich und beide Nachbarn sind eine ganze Einheit entfernt (doppelt so weit auseinander wie sonst). **Tabelle** (Modus 4): Fünf Spalten – zwei kleinere Nachbarn, die Zahl in der Mitte, zwei größere Nachbarn. Es wechseln Nachbar-Einer, -Zehner, -Hunderter, -Tausender, -Zehntausender und -Hunderttausender; rund ein Drittel der Zahlen ist selbst eine ganze Einheit (Nachbarn dann je eine Einheit entfernt). Das Eingabefeld springt weiter, sobald so viele Ziffern stehen wie die Lösung hat; die Tabelle passt bis 320 Pixel Breite. **Fehlerhilfe:** Bei einer falschen Antwort wertet `curriculum.coach(aufgabe, werte)` aus, was wahrscheinlich schiefging (einen Strich daneben, großen Strich abgelesen, Nullen, vertauschte Abstände, die Zahl als ihr eigener Nachbar, keine glatten Zahlen, Seiten vertauscht, Probe) und zeigt eine kurze Erklärung mit einer Eselsbrücke („Zähle die Sprünge, nicht die Striche“, „Dein eigenes Haus ist nicht dein Nachbar“, „Sandwich zwischen zwei glatten Zahlen“, „Die Probe: beide Abstände ergeben eine ganze Einheit“) statt nur der Lösung. Der Generator `balloonTask()` in `curriculum.js` liefert `visual:{kind:'balloons',mode,lo,big,small,balloons}` und `balloons:'find'|'place'`; `balloonLine()`, `drawBalloon()`, `renderBalloonsFind()` und `renderBalloonPlace()` in `app.js` zeichnen und prüfen. Profile mit Version-2-Plan, die „Zahlen bis 1 Million“ trainieren, bekommen den Block einmalig dazu (`curriculumVersion` 3); wer ihn danach abwählt, behält die Auswahl.
- **Überschlag und Kontrolle:** Runden (ab 5 aufwärts), Überschlag mit vorgegebener Stelle, Plausibilität, Fehler finden, Probe.

### Geometrie, Daten, Zufall, Kopfrechnen und Muster

`grade4.js` meldet seine Kapitel über `TestCurriculum.extend()` an; Modus, Kapitel und Schaltfläche heißen gleich. Jede Aufgabe entsteht aus Zufallswerten, Formen und Diagramme zeichnet `MathLessons.draw()` aus Beschreibungsdaten (`visual:{kind:…}`).

| Kapitel | Inhalt |
| --- | --- |
| `mental` | Analogieaufgaben, geschickt rechnen, nahe Zahlen ergänzen, passenden Rechenweg wählen |
| `patterns` | Aufgabenpäckchen, Platzhalter, Umkehraufgaben, Zeichenrätsel, ANNA-Zahlen, Quersumme |
| `shapes`, `symmetry` | Flächen, Körper, Ecken/Kanten/Flächen, Lage von Geraden, Würfelnetze, Symmetrieachsen, Spiegeln, Ornamente, Verkleinern und Vergrößern |
| `area`, `cubes`, `scale` | Umfang und Flächeninhalt, Baupläne, Ansichten, Rauminhalt in Einheitswürfeln, Maßstab, Planquadrate |
| `data`, `chance`, `combi` | Säulendiagramm, Tabelle, Fahrplan; sicher/möglich/unmöglich, Glücksrad; Kombinationen und Reihenfolgen |

### Sachaufgaben: erst der Rechenweg, dann die Rechnung

Jedes größere Thema hat eigene Sachaufgaben: plus/minus, mal/geteilt, Geld, Zeit, Größen, Geometrie, Daten und mehrschrittige Aufgaben mit überflüssigen oder fehlenden Angaben. **Alle Arten durcheinander** mischt die freigegebenen Gebiete.

1. Das Kind wählt zuerst den passenden Rechenweg. Plus ist immer grün, Minus rot-orange, Mal blau, Geteilt lila.
2. Passt die Wahl nicht, erklärt ein Hinweis die Bedeutung der gewählten Rechenart und die Struktur der Geschichte; ein Streifenbild erscheint. Ein neuer Versuch ist erlaubt. „Zeig mir ein Bild“ hilft auch ohne Fehlversuch.
3. Danach erscheinen die Eingabefelder.

Eine Lösung nach falscher Wegwahl zählt für Belohnungen als richtig, hebt aber keine Lernstufe (`currentAssisted`, Eintrag `h` in `recent`). Der **Rechenweg-Detektiv** übt nur die Wahl ohne Ausrechnen. Im Elternbereich zeigt **Rechenwege bei Sachaufgaben** je Rechenart, wie oft sie sofort erkannt und womit sie am häufigsten verwechselt wurde (`approach[op] = {right, wrong, as}`).

Datenmodell: `exercise.story = {op, options:[{op,text}], answer, clue, bar}`; `renderStoryWay()` in `app.js` zeigt Schritt 1, `renderCurriculumQuestion()` Schritt 2. Felder mit `chips:true` erscheinen als Schaltflächen.

### Erklärungen mit Merksatz

„Erklär mir das“ über einer Aufgabe öffnet Merksatz, Schritte, Bild und „Nicht verwechseln“. Beim ersten Kontakt mit einem Thema in „Schlau üben“ und nach zwei Fehlern in Folge öffnet sich die Erklärung von selbst, höchstens einmal je Runde. Die Texte stehen in `lessons.js`; `{mul|3 · 8}` färbt einen Teil in der Farbe der Rechenart.

### Technik

Die neun Modi `columnAdd`, `columnSub`, `columnMul`, `columnDiv`, `quantities`, `time`, `numbersMillion`, `numberLine` und `estimate` sind Kapitel in `curriculum.js` (`colAdd` … `estimate`) und nutzen Lernstände (`curriculumSkills`, Schlüssel `k:<kapitel>:<art>`), Wiederholungen, Historie, Belohnungen und Sicherung der vorhandenen Kapitel. `baseChapters` nennt die sechs älteren Kapitel mit eigenem Generator. Schriftliche Aufgaben liefern statt `fields` ein `column`-Objekt (bei Division mit `steps` aus `divisionSteps()`), das `renderColumnQuestion()` in `app.js` zeichnet und prüft: leere Kästchen links zählen als null, eine Lücke zwischen Ziffern ist falsch. Rot markiert wird je Ziffer (`aria-invalid`); `answerNote` hält die Rückmeldung bei richtigem Ergebnis mit fehlerhaftem Rechenweg. `curriculumVersion` 2 ergänzt Pläne, die alle früheren Themen hatten, einmalig um die neuen; eingeschränkte Pläne bleiben unverändert. `tests/curriculum-grade4.test.js` prüft jede neue Aufgabenart 500-mal rechnerisch. Eine echte iPad-Tastatur wurde nicht geprüft.

## Schlau üben, Lernweg und Gipfelweg

**Schlau üben** (Modus `smart`) stellt jede Runde nach dem Lernstand zusammen: eine sichere Aufgabe zum Einstieg, bis zur Hälfte wackelige Aufgaben, etwa ein Viertel fällige Wiederholungen, der Rest neue Themen in der Reihenfolge des Lernwegs. Gleiche Themen stehen möglichst nicht hintereinander. Scheitert eine Aufgabe in der Runde zweimal, folgt eine Aufgabe aus dem Thema, auf dem sie aufbaut. Alles rechnet auf dem Gerät; es gibt weder KI-Dienst noch Datenübertragung.

Ein Thema steht auf **neu**, **im Aufbau**, **wackelt** (ab drei Antworten unter 70 %) oder **sitzt** (ab sechs Antworten mindestens 80 % und genug verschiedene Aufgabenarten). Neuere Antworten zählen mehr als ältere. Diese Grenzen sind eigene Festlegungen, keine amtlichen Werte.

**Lernweg:** Einmaleins → schlau rechnen → große Zahlen → schriftlich rechnen → Größen und Zeit → Geometrie → Daten und Zufall → Knobeln für den Übertritt. Die Reihenfolge ist ein eigener, fachlich begründeter Vorschlag; der Lehrplan schreibt keine Reihenfolge innerhalb der Jahrgangsstufe vor. Alle freigegebenen Themen bleiben jederzeit wählbar.

**Gipfelweg:** Jede Etappe ist ein Lager am Berg (Gipfel 2962 m). Die Höhe steigt mit den Themen, die sitzen, und **sinkt nie**, weder durch Fehler noch durch Pausen. Ein Wanderfreund (Fuchs, Katze, Hund oder Murmeltier, mit eigenem Namen) wandert mit und bekommt unterwegs Ausrüstung. Er freut sich nach dem Üben, lässt sich streicheln und schaut nach mindestens zwei Tagen Abstand ein wenig traurig, ohne Vorwurf und ohne Verlust.

Technik: `adaptive.js` (`window.SmartTrainer`) enthält Etappen, Bewertung und Auswahl als reine Funktionen; `journey.js` (`window.SummitJourney`) zeichnet Berg und Tier und verwaltet die Stimmung. Neue Profilfelder: `journey` (`pet`, `petName`, `peak` 0–1, `lastVisit`, `missed`, `day`), `approach`, `config.topicOrder` (`path`/`theme`) und je Lernstand `recent` (höchstens acht Zeichen aus `1`, `0`, `h`). `normalizeProfile()` ergänzt sie in alten Ständen; die Sicherung enthält sie. `curriculumVersion` 4 erweitert Pläne, die schriftliches Addieren oder Größen enthalten, einmalig um die neuen Themen; enger gewählte Pläne bleiben unverändert und können im Elternbereich ergänzt werden.

## Frog Punch – Bedienung und Bestenliste

Unter **Spiele → Frog Punch** öffnet sich eine Teichwiese mit 15 Froschlöchern. Im schmalen Hochformat stehen sie in drei Spalten und fünf Reihen, im breiten/Querformat in fünf Spalten und drei Reihen. Die Löcher haben große, voneinander getrennte Touchflächen; Frösche und ovale Lochränder sind lokale SVG-Grafiken in leicht schräger Vogelperspektive. **Erste Runde starten** beginnt die Zeit und verbraucht genau ein freigeschaltetes Spiel. Die bloße Auswahl verbraucht nichts.

- Ein Spielkontingent umfasst **drei Runden à 40 aktive Sekunden**, insgesamt zwei aktive Minuten.
- Ein zufälliger Frosch taucht animiert auf und ist nach insgesamt **750 Millisekunden** wieder verschwunden. Rechtzeitiges Antippen gibt genau **einen Punkt**; wiederholtes Tippen desselben Auftauchens gibt keine weiteren Punkte. Leere Löcher kosten nichts. Maus und Tastatur (Tab, Enter/Leertaste auf dem Loch) funktionieren ebenfalls.
- Etwa alle 15 Sekunden tauchen zwei verschiedene Frösche gleichzeitig auf; beide haben dann jeweils **eine volle Sekunde** Zeit. Sonst ist ein Frosch aktiv; die Pausen zwischen Auftauchvorgängen schwanken leicht. Es gibt keine steigende Schwierigkeit.
- Nach Runde eins erscheint **Noch 2 Runden**, danach **Noch 1 Runde**, schließlich **Spiel beendet**. Die nächste Runde startet erst per Taste und kostet kein weiteres Kontingent. Rundenpunkte und Gesamtpunkte werden angezeigt.
- Wurde in einer Runde **jeder aufgetauchte Frosch** getroffen, erscheint Konfetti. Dafür zählt jedes Auftauchen der Runde, nicht nur das einmalige Treffen aller 15 Positionen. Bei reduzierter Bewegung werden Auf-/Abtauchen sofort dargestellt und Konfetti unterdrückt.
- Pause und ein ausgeblendeter Browser-Tab frieren Uhr und Frösche ein. Nach dem Zurückkehren per Fortsetzen weiterspielen. Wartezeit zwischen den Runden zählt nicht.

Die stets sichtbare **Top-5-Bestenliste** gehört zum aktiven Profil auf diesem Browser. Gewertet werden die **Gesamtpunkte eines vollständig abgeschlossenen Spiels aus drei Runden**. Jede Platzierung zeigt das lokale Spieldatum als `dd.mm` und die Punkte; Rangnummern erläutern die Reihenfolge. Höhere Punkte stehen oben. Bei Gleichstand gewinnt das neuere Datum, innerhalb desselben Tages der spätere Zeitpunkt; bei exakt gleichem Zeitstempel der neu eingefügte Eintrag. Das aktuelle abgeschlossene Spiel wird, falls es unter die besten fünf kommt, goldfarben hervorgehoben und für assistive Technik als aktuell markiert. Beim erneuten Öffnen werden die gespeicherten Werte ohne aktuelle Markierung angezeigt.

**Spiel beenden**, der Wechsel zur Übersicht oder Neuladen beendet das laufende Spiel; ungespielte Runden dieses bereits angebuchten Kontingents werden nicht später wiederhergestellt. Ein abgebrochenes Spiel wird nicht in die Top 5 eingetragen. Der persönliche Rekord kann bereits einen erreichten Zwischenstand enthalten. Der Direktstarter `frog.html` beziehungsweise `index.html?demo=frog` bietet dieselben drei Runden kostenlos; Demos ändern weder Spielstatistik noch Rekord oder Bestenliste.

## Technischer Deep-Dive – Frog-Punch-Runden, Eingabe und Rangliste

`frog-punch.js` veröffentlicht `window.FrogPunch` und wird vor `app.js` geladen, weil auch die Profilnormalisierung `topFive()` verwendet. Das reine Zustandsmodell bietet `create(random)`, `beginRound(game)`, `advance(game, seconds)`, `hit(game, index)`, `pose(game, hole, reducedMotion)` und `topFive(entries)`. Es besitzt keine Netzwerk- oder Speicherzugriffe. Ein injizierbarer Zufallsgenerator macht Zeit- und Doppelereignisse reproduzierbar testbar.

`app.js` verbindet das Modell über `startFrogGame()`, `frogStep()`, `tapFrog()` und `frogRoundEnded()` mit Auswahl, gemeinsamer Vollbild-/Pausefunktion, RAF-Schleife, Kontingent und Profil. `consumeRewardPlay()` wird erst beim ersten Rundenstart aufgerufen; `rewardConsumed` verhindert weitere Buchungen für die zweite und dritte Runde. `gamesPlayed` zählt das eine gestartete Kontingent, nicht jede Teilrunde. SVG-Zeichenknoten werden einmal erzeugt und per Transform versetzt; die Trefferfläche bleibt das jeweilige Loch, unabhängig von Pixeldichte und Animationshöhe. Pointerdown reagiert sofort; ein zusätzlicher Click kann dank `hitAt` nicht doppelt punkten. Native Button-Clicks erlauben Tastaturbedienung.

Der flüchtige Zustand hält unter anderem `round`, `completedRounds`, `elapsed`, `roundScore`, kumulatives `score`, `spawned`, `missed`, `nextWave`, `nextDouble` und 15 Lochzustände `{born, hitAt, duration}`. `born`/`hitAt` sind Sekunden aktiver Rundenzeit oder `null`. Aufsteigen dauert 0,16 Sekunden, Absteigen die letzten 0,18 Sekunden des jeweiligen Reaktionsfensters (0,75 Sekunden einzeln, 1 Sekunde bei Paaren); ein Treffer lässt den Frosch binnen 0,16 Sekunden abtauchen. Das nächste Auftauchen beginnt nach 1,25–1,55 Sekunden, eine Doppelwelle wird jeweils nach weiteren zufälligen 13–17 Sekunden fällig. Die Startwelle kommt nach 0,35 Sekunden; in der letzten Sekunde werden keine neuen Frösche mehr erzeugt, sodass jede Erscheinung ihr volles Reaktionsfenster hat. Große Frame-Abstände werden chronologisch verarbeitet: abgelaufene Frösche zählen als verpasst, eine Runde endet genau einmal bei Sekunde 40. Vor jedem Treffer wird die Zeit bis zum Pointerereignis fortgeschrieben; ein veraltetes sichtbares Bild gewährt keinen Treffer nach Ablauf.

Persistiert werden im bestehenden Profil unter `reward` der nichtnegative `bestFrogScore` und `frogLeaderboard` mit höchstens fünf `{id, at, score}`-Einträgen. `at` ist ein vollständiger Epoch-Zeitstempel in Millisekunden; nur die Darstellung kürzt auf Tag/Monat. Nach dem dritten Rundenabschluss wird ein Eintrag erzeugt und sofort gespeichert. `topFive()` kopiert, validiert, dedupliziert IDs, sortiert Punkte absteigend und Zeitstempel absteigend und begrenzt auf fünf. Fehlende Felder alter Profile werden zu `0`/`[]`; ungültige Einträge werden verworfen. Backup-Export/-Import erhält die Liste über dieselbe Normalisierung, ohne Mathe-Lernstände oder bestehende Rekorde zu ändern. Eine Veröffentlichung, geräteübergreifende Rangliste oder Übertragung an einen Server findet nicht statt.

Fehlende Spielkontingente verhindern normale Starts. Pause blockiert Eingaben und Zeitfortschritt. Verlassen der Ansicht stoppt RAF und löscht den flüchtigen Spielzustand sowie Konfetti. Im nativen Browser-Vollbild sitzt Frog-Punch-Konfetti innerhalb des Spielbildschirms, damit es dort sichtbar bleibt. Das SVG-/DOM-Spiel braucht keinen Canvas-Resizepfad; CSS passt das Raster bei Rotation an und die Lochindizes bleiben gleich. Die Teichszene ist ganzjährig und verändert die zwölf saisonalen Canvas-Spiele nicht.

## Technischer Deep-Dive – Zeichenfläche und Blattarchiv

`showScreen()` in `app.js` öffnet den Blattmodus mit der aktiven Profil-ID. `blank-paper.js` verarbeitet Pointer Events für Stift, Maus und Finger. Stiftpunkte einschließlich Druck werden in Papierkoordinaten erfasst. Hat der Stift beim Abheben eine neue Position, verwendet der Endpunkt den zuletzt gemessenen Druck. Während eines Stiftstrichs löst Fingerkontakt kein Verschieben aus. Die Werkzeugpalette orientiert sich an den Grundwerkzeugen von [Apple Markierungen auf dem iPad](https://support.apple.com/de-de/guide/ipad/ipad6350b8dc/ipados).

Ein CSS-Hintergrund zeichnet die Karos und die DIN-A4-Trennlinie. Das Canvas folgt dem sichtbaren Ausschnitt des Scrollcontainers und rastert die darin liegenden Striche mit begrenzter Pixeldichte. Darunter wächst die Papierfläche bei Annäherung an den unteren Rand in Abschnitten von 1123 CSS-Pixeln. Jeder Strich enthält Werkzeug, Farbe, Strichstärke und Punkte mit X, Y und Druck. Radieren wird als eigener Strich mit Canvas-Komposition gespeichert, damit das Raster sichtbar bleibt und der Vorgang rückgängig gemacht werden kann.

IndexedDB `mathTrainer-paper` speichert je Blatt ID, Profil-ID, letztes Bearbeitungsdatum, Revision und geordnete Striche im Store `sheets`. Der Index `recent` liefert zunächst nur die Schlüssel des ausgewählten Profils in absteigender Reihenfolge. Der Editor lädt die Striche beim Öffnen. Automatisches Speichern bündelt abgeschlossene Änderungen nach 500 Millisekunden Pause. Nach 2,5 Sekunden mit offenen Änderungen nutzt es die nächste Lücke zwischen Strichen. Beim Weg zurück ins Archiv wartet die App auf den aktuellen Stand. Beim Ausblenden stößt sie die sofortige Speicherung an, soweit der Browser noch Ausführungszeit gewährt. Erst nach 800 Millisekunden Transaktionsdauer erscheint „Speichert …“ im dafür reservierten Feld. Schreibtransaktionen sichern den gesamten Blattstand und prüfen die vorherige Revision, damit ein zweiter Tab keine neuere Fassung überschreibt. Die App meldet Speicherfehler und lässt den aktuell bearbeiteten Stand als Datei exportieren.

Der Export verwendet eine versionierte JSON-Hülle mit Kennung `mathTrainer-paper`. Der Import prüft Datum, Farbwerte, Werkzeugparameter und Punktkoordinaten und speichert die Kopien in einer gemeinsamen Transaktion. Die Blätter bleiben im Browserkontext der App. Die App bittet den Browser, falls unterstützt, um persistenten Speicher. Speicherquoten, Browserregeln und manuelles Löschen können den lokalen Bestand betreffen. Siehe [WebKit-Speicherregeln](https://webkit.org/blog/14403/updates-to-storage-policy/).

Beim Wechsel ins Blattarchiv gibt der Editor die Strichliste, den Wiederholen-Stapel und die große Zeichenfläche frei. Beim erneuten Öffnen lädt er den gespeicherten Blattstand.

## Technischer Deep-Dive – Offline, Aktualisierung und Hosting

`sw.js` installiert eine feste App-Dateiliste unter `1x1-trainer-v102`, entfernt alte Cacheversionen dieses Projekts und verwendet anschließend Netzwerk zuerst mit Cache-Fallback für die aufgelisteten App-Dateien. Skripte und Stylesheet tragen die Version in der Adresse (`app.js?v=87`) in `index.html` und `sw.js`; beide bei jeder Veröffentlichung gemeinsam erhöhen. Eine dem Worker unbekannte Version wird nie mit einer anderen beantwortet. Bei Netzfehlern und HTTP-5xx liefert er die vorhandene Kopie aus dem aktuellen Projektcache. Offline-Demoaufrufe mit Query-Parametern nutzen die gecachte Startseite. Erfolgreiche direkte Abrufe aktualisieren den Cache, fehlende Skripte behalten ihren Fehlerstatus. Das Manifest und die Icons erlauben eine Home-Bildschirm-Installation. Zuverlässiger Service-Worker-Betrieb benötigt localhost oder HTTPS; HTTP auf einer Pi-LAN-IP allein garantiert keine Offline-PWA auf iOS.

Statische Bereitstellung benötigt keinen Appprozess. Für einen dauerhaft laufenden Pi sind nginx/Apache oder ein ausdrücklich eingerichteter systemd-Testserver möglich. Der vorhandene Pages-Workflow veröffentlicht bei Push auf `main` das Repository als statische Seite. Vor Veröffentlichung daher den ausgelieferten Dateiumfang prüfen; technische Dokumentation mit privaten Projektpfaden ist nicht automatisch für die Öffentlichkeit bestimmt. Diese Dokumentationsarbeit löst keinen Push oder Deployment aus.

## Spielbedienung – versehentliche Eingaben und Querformat

- Nach einem Fehlversuch zählt der nächste Tipp erst nach 0,6 Sekunden.
- Käsejagd startet auch durch Antippen. In Blockhafen und Kugel-Merge schließt der erste Tipp nur die Hinweiskarte. Mini-Golf lässt sich auch von der Karte aus ziehen.
- Hinweise zur Tastatur erscheinen nur bei Geräten mit Maus/Trackpad.
- Auf dem Jahrmarkt-Flippertisch nimmt eine Achterbahn die Kugel erst nach einem neuen Flipperdruck seit der letzten Fahrt an; ohne Eingaben läuft die Kugel ab.
- Im Querformat bleibt das Feld von Metro Run, Wolkenhüpfer und Flipper hochkant. Der Flipper füllt den ganzen Bildschirm: Oben bleibt nur eine schmale Leiste, die Flippertasten liegen halbtransparent in den unteren Ecken; im Querformat nutzt der Tisch die ganze Höhe und die Tasten die Flächen links und rechts. Bei niedriger Höhe stehen Anzeige und Tasten neben dem Feld. Beim Drehen des Geräts pausiert ein laufendes Spiel.

## Gemeinsamer Spielekern (`arcade/`)

Die zwanzig Spiele liegen in `arcade/`. Diese Dateien sind erzeugte Kopien des lokalen Nachbarordners `arcade-core` und werden hier nicht von Hand geändert; `node tests/arcade-sync.test.js` meldet Abweichungen von den Prüfsummen in `arcade/MANIFEST.json`.

| Datei | Aufgabe |
| --- | --- |
| `arcade/runtime.js` | Spielablauf (Kontingent, Zeit, Versuche, Rekorde, Pause, Canvas, Eingabe, Saisons) und die Spiele, die früher in `app.js` standen |
| `arcade/arcade.css` | Gemeinsame Spielansicht für Telefon und Tablet |
| `arcade/records.js` | Gespeicherte Namen und Formate der Rekorde und Top-5-Listen |
| `arcade/arcade-extra.js`, `frog-punch.js`, `chicken-shooter.js`, `kiosk.js`, `kiosk-art.js` | Spielmodelle und Zeichnung |

`app.js` übergibt ein Objekt `arcadeHost` mit Profilzugriff (`reward()` immer als Abfrage, weil Profilwechsel und Import das Objekt ersetzen), Kontingentabbuchung, Regeln (`timeExtension`, `durationMs`, `maxAttempts`), Aussehen, Texten und Oberflächenfunktionen. Der Kern greift weder auf den Browser-Speicher noch auf das Netz zu. Eigene Regeln und das eigene Halloween-Aussehen bleiben so je App erhalten.

Spiele ändern: in `arcade-core/src/` bearbeiten, `python3 arcade-core/sync.py <App-Ordner>` ausführen (`--check` zeigt nur Abweichungen), alle `tests/*.test.js` laufen lassen und vor einer Veröffentlichung die Versionskennung in `index.html` und `sw.js` erhöhen. Eine neue Datei muss zusätzlich in `index.html`, `sw.js` und die Tests eingetragen werden. Spielregeln dieser App prüft `tests/arcade-rules.test.js`; `tests/arcade-boot.js` und `tests/arcade-hook.js` sind die zugehörigen Testhelfer.

## Tests und Fehlersuche

```sh
node tests/learning-modes.test.js
node tests/arcade-sync.test.js
node tests/arcade-rules.test.js
node tests/arcade-snow.test.js
node tests/arcade-extra.test.js
node tests/frog-punch.test.js
node tests/curriculum-grade4.test.js
node tests/learning-path.test.js
node tests/offline.test.js
node tests/chicken-shooter.test.js
node tests/regression.test.js
```

Die Lernmodustests prüfen Generatoren, Antworten, Wiederholungen, Belohnungen, Migration und Rundenabschluss mit einem DOM-Ersatz. Die Arcadetests prüfen echte Mechanikinvarianten wie 2048-Verschmelzen, erreichbare Plattformen und Labyrinthverbindungen. Frog-Punch-Tests prüfen 750-ms-Einzelfenster und Einsekunden-Paare, Doppelwellen, drei Zeitrunden, Punktzählung, Pause und sichere Top-5-Sortierung; die App-Integration prüft Kontingent, Demo-Isolation, Konfetti, Backup und Hervorhebung. Offlineprüfungen kontrollieren Appdateien/Cacheintegration. Diese Prüfungen ersetzen keine Sichtprüfung auf einem physischen iPhone/iPad.

Bei scheinbar verlorenem Fortschritt zuerst Origin, Browser und aktives Profil prüfen. Vor Cache-/Browserbereinigung eine Sicherung exportieren. Bei alter Oberfläche Netzwerk und Service Worker unterscheiden; bei fehlender Division Freigabestufe und Einstellung kontrollieren. Die Aussage in der älteren `agent.md`, es gebe keine Tests, ist durch die genannten vorhandenen Tests überholt.

## Features

Malaufgaben verwenden den Mittelpunkt `·`, Geteiltaufgaben den Doppelpunkt
`:` – auch in Rechenwegen und Lernstatistiken. Die Augenfarbe des Avatars lässt sich
über einen Farbpicker frei wählen; bisherige Augenfarben bleiben erhalten.

Die Startseite bündelt die Themen in Bereiche; die genaue Zuordnung und das responsive Verhalten sind im Kapitel „Startseite – Themen finden“ beschrieben.

### Punkt vor Strich

Ein eigener Startbutton übt **Klammer vor Punkt vor Strich** mit einfachen
Zahlen. Elf Aufgabenmuster mischen Plus, Minus, Mal und Geteilt, mit und
ohne Klammern. Jede Aufgabe enthält nur zwei Rechenoperationen insgesamt;
Operationen innerhalb einer Klammer zählen mit. Ab zwei Fragen
enthält jede Runde sowohl Klammeraufgaben als auch Aufgaben ohne Klammern.
Die tatsächlich auszurechnenden Malaufgaben haben nur einstellige Faktoren,
auch nach dem Auflösen einer Klammer. Divisionen gehen ohne Rest auf; Divisor
oder Quotient ist höchstens 5 (z. B. 24 : 6 oder 24 : 4, nicht 56 : 8).
Ergebnisse bleiben nichtnegative ganze Zahlen bis 100.

Die vier Auswahlantworten berücksichtigen typische Reihenfolgefehler:
Bei `3 · 4 + 2` erscheinen sowohl **14** als auch **18**. Nahe falsche Antworten
verhindern zusätzlich das Raten anhand der Größenordnung. Nach jeder Antwort
wird der Rechenweg erklärt. Rundengröße, Zahleneingabe beziehungsweise adaptive
Auswahl, Wiederholung, Statistik, Spielbelohnungen, Abbruch und Sicherungen
funktionieren wie in den anderen Modi. Der Lernstand wird separat gespeichert;
die Zahlenwahl der normalen Einmaleins-Runden begrenzt diesen Modus nicht.

### Automatische Spielsaisons und ruhige Tastatureingabe

Die zwölf Canvas-Spiele richten ihre Dekoration nach dem lokalen Gerätedatum aus,
jährlich wiederkehrend und auch offline:

- **Halloween, 20.–31. Oktober:** dunkle Paletten, Mond, Kürbisse, Spinnweben,
  Fledermäuse und Hexen; Cleos Kürbis-Futter, saisonale Kostüme und Metro-Deko.
- **Weihnachten, 1.–27. Dezember:** jedes Spiel mit eigenem Weihnachts-Thema
  (siehe „Weihnachts-Themes“ unten).
- Außerhalb dieser Zeitfenster kehren normale Farben und Figuren zurück,
  bei Cleo Obst statt Kürbisse beziehungsweise Geschenke.

Der Wechsel erfolgt beim nächsten Zeichnen, auch über einen lokalen
Mitternachtswechsel hinweg. Dekorationen nutzen nur aktive Spielzeit und
beeinflussen weder Spielphysik, Level-Zufall, Punkte noch Kontingente.
Selbst gewählte Avatar-Outfits bleiben unverändert. Reduzierte Bewegung wird
bei den saisonalen Animationen berücksichtigt; Blitze sind langsam und fern,
keine bildschirmfüllenden Lichtblitze.

#### Weihnachts-Themes (1.–27. Dezember)

In der Weihnachtszeit bekommt jedes der 20 Spiele ein eigenes Thema statt einer gemeinsamen Deko-Schicht:

| Spiel | Thema |
| --- | --- |
| Dino-Sprung | **Polarnacht-Sprint:** Nordlicht, Vollmond und Iglu; beleuchtete Tannen statt Kakteen, Schneeeule als Flughindernis, Strohsterne; der Dino trägt Geweih, rote Nase und Schal. |
| Flattervogel | **Dächerflug in der Heiligen Nacht:** ein Rotkehlchen mit Bommelmütze zwischen Eissäulen und verschneiten Schornsteinen, erleuchtete Dächer, ab und zu ein Rentierschlitten. |
| Turmbauer | **Lebkuchen-Turm:** Lebkuchenblöcke mit Zuckerguss und Perlen, Weihnachtsdorf mit großem Baum, Schlitten mit Banner, Schneeflocken statt Vögeln, ein Stern statt der Raumstation. |
| Gravity Run | **Wichtel-Werkstatt:** Holzwerkstatt mit Frostfenstern und Spielzeugregalen, Zuckerstangen-Schienen, Geschenkstapel als Hindernisse, Christbaumkugeln als Münzen, die Figur als Wichtel. |
| Bricks | **Plätzchenblech:** ein Backblech mit Kupferrand auf dunklem Holztisch, der auch die Fläche um das quadratische Spielfeld füllt; Butter- und Schokoplätzchen als Steine, Nudelholz als Schläger, kandierte Kirsche als Ball, Extras als Geschenke. |
| Cleo | **Lichterkette auf dem Strickpulli:** die Raupe leuchtet als Lichterkette auf Norwegermuster. |
| Schneefahrt | **Nachtabfahrt zur Bergweihnacht:** Nachthimmel mit Nordlicht, Berghütten mit Kranz, Zuckerstangen-Schanzen, ein Schneemann auf dem Schlitten als Verfolger. |
| Metro Run | **Weihnachtsmarkt-Express:** Buden („Maronen“, „Lebkuchen“), Schneemänner, Lichterketten an den Fassaden, rote Tram mit Kranz. |
| Wolkenhüpfer | **Himmelsleiter:** Nachthimmel mit hängenden Kugeln, verschneite Bretter, Schlitten als bewegte, Lebkuchen als bröckelnde Plattformen, Geschenk-Sprungfedern, Strohsterne. |
| 2048 | **Adventskalender:** leere Felder sind geschlossene Türchen, Zahlen geöffnete Türchen in Winterfarben mit kleinen Motiven; 2048 leuchtet golden. |
| Käsejagd | **Lebkuchen-Labyrinth:** Lebkuchenwände mit Zuckerguss, Zuckerperlen, Pfefferminz-Kraftbonbons, Geister mit Bommelmützen. |
| Meteorflug | **Schneeball-Sturm im All:** Schneebälle statt Felsen, Rentierschlitten als Schiff, Sterne als Schüsse, ein Christbaumkugel-Planet. |
| Mini-Golf | **Eisbahn-Golf bei Nacht:** Eisfläche, Schneehaufen statt Sand, Zuckerstangen-Banden, Kugeln als Hindernisse, roter Ball, Fahne mit Stern. |
| Schatzgreifer | **Winterhafen:** Sternenhimmel, Eisschollen, Kutter mit Lichterkette, versunkene Geschenke, ein Tang-Tannenbaum, die Krabbe mit Mütze. |
| Taschen-Flipper | Alle vier Tische: Kugelkappen auf den Bumpern, Lichterketten an den Banden, Zuckerstangen-Flipper, Schnee und Tannen am Rahmen. |
| Kugel-Merge | **Kugelglas:** jede Zahl eine eigene Christbaumkugel mit Muster, dahinter ein Fenster mit Schneefall und Girlande. |
| Blockhafen | **Geschenkehafen:** Fracht als verpackte Geschenke, verschneiter Kai mit Lichterkette, Hafen bei Nacht. |
| Frog Punch | **Eisteich:** Eislöcher statt Erdlöcher, Frösche mit Bommelmütze und Schal, Schneemann, Tannen und Geschenke. |
| Tierische Leckerbude | **Winterbude:** grün-weiße Markise mit Schneekante, verschneite Dächer, Tanne und Schneefall. |
| Chicken Shooter | **Weihnacht auf dem Hof:** Lichter an den Mühlenflügeln, beleuchtete Tanne, Schneemann, Schneefall. |

Die Themes sind reine Grafik: Sie verbrauchen keine Zufallszahlen und ändern weder Trefferflächen noch Spielzustand, Punkte oder Kontingente; reduzierte Bewegung friert ihre Animationen ein. Der Kern setzt am Spielrahmen `data-season`, damit `styles.css` die Randfarbe passend färbt. Frog Punch nutzt dafür die Szenen-SVG in `index.html` und CSS-Regeln für `.frog-scene[data-season=christmas]`. `arcade-core/tests/christmas.test.js` prüft für die Zusatzspiele, dass das Zeichnen die Welt nicht verändert und außerhalb der Saison das normale Aussehen bleibt.

Wiederholte Tastatur-/Viewport-Meldungen ohne tatsächliche Änderung lösen
keine erneuten CSS-/Scroll-Schreibzugriffe aus. Größenänderungen werden pro
Bild zusammengefasst; bloßes Scrollen baut Spiel-Canvases nicht neu auf.

### Division mit Rest

Der eigene Startbutton übt Division mit den eingestellten Zahlenreihen und
der üblichen Rundengröße. Pro Aufgabe beträgt die Wahrscheinlichkeit für
einen Rest 95 %, für Rest 0 sind es 5 % (keine feste Quote pro kurzer Runde).
Beispiel: `28 : 5 = 5 R 3`. Divisor 1 wird ausgeschlossen.
Das Ergebnis wird wie gewohnt aus vier Antworten gewählt oder per Zahleneingabe
eingegeben; der adaptive Modus schaltet nach demselben Lernstand um wie bei
normaler Division. Der Rest wird immer in ein eigenes R-Feld eingetragen,
auch die 0 muss ausdrücklich eingegeben werden. Eine Antwort zählt erst,
wenn Ergebnis und Rest gemeinsam geprüft wurden. Lernstand, Fehlerwiederholungen,
Statistik und Spielbelohnungen werden wie üblich gespeichert; normale Division
und halbschriftliches Dividieren behalten ihre eigenen Lernstände.

### Halbschriftlich dividieren (Klasse 4)

Ein eigener Startseiten-Modus vermittelt schrittweises Dividieren: den
Dividenden in gut teilbare Teile zerlegen, jeden Teil durch denselben Divisor
teilen und Teilergebnisse addieren.
Beispiel: 843 : 3 → 600 : 3 = 200, 240 : 3 = 80 und 3 : 3 = 1 → 281.
Alternativ ist die Abkürzung 840 : 3 = 280, danach 3 : 3 = 1 erlaubt. Kleine beliebige Teilstücke sind ausgeschlossen. Eine zusätzliche Gegenrechnung wird nicht abgefragt.

- **Mit Hilfe:** dreistellige Aufgaben bis 999; passende Teile sind vorgegeben.
- **Selbst aufteilen:** dreistellige Aufgaben bis 999, passende große Stellenwertanteile selbst eintragen.
- **Mit Rest:** ebenfalls bis 999, Stellenwertanteile selbst eintragen, Rest kleiner als der Divisor.

Die Einführung erklärt den Stellenwertweg und die erlaubte Abkürzung an einem vollständigen Beispiel. Tipps und
gezielte Rückmeldungen unterstützen beim Üben. Alle Stufen teilen durch
2 bis 9; sie sind unabhängig von der Freischaltung normaler Divisionsaufgaben.
Eine vollständig bestätigte Gesamtsumme einschließlich gegebenenfalls Rest zählt einmal für Statistik und
Spielbelohnungen, nicht jede einzelne Teilrechnung. Fehler im Gesamtergebnis
werden wie in anderen Lernmodi wiederholt. Lernstände, gewählte Stufe und
Sicherungen bleiben erhalten; der bisherige Modus „Schriftlich dividieren“
bleibt unverändert verfügbar.

Didaktische Grundlage: [Mahiko/DZLM: Übungsreihe halbschriftliche Division](https://mahiko.dzlm.de/zahlraum-bis-1000-ueberblick/halbschriftliche-division/uebungen)
und [KIRA/DZLM: flexible Rechenwege und typische Schwierigkeiten](https://kira.dzlm.de/arithmetik/halbschriftliches-rechnen/halbschriftliche-division).
Umgesetzt ist die universell nutzbare Strategie „schrittweise“, nicht ein
festgeschriebener schriftlicher Ziffernalgorithmus. Voraussetzung sind ein
grundlegendes Verständnis des Teilens sowie das kleine Einmaleins. Texte,
Aufgabengenerator und Oberfläche sind eigenständig; keine fremden Arbeitsblätter,
Bilder oder Videos werden eingebunden.

### Weitere Lern- und Spielfunktionen

- Name und Avatar lassen sich ohne Eltern-PIN über die Figur neben der
  Begrüßung oder das Profil-Symbol gestalten. Haut-/Augen-/Haarfarben,
  Frisuren, Brille, Kleidung, Kostüme und Accessoires werden pro Profil lokal
  gespeichert und mitgesichert. Beim ersten normalen Start eines namenlosen
  Profils erscheint die Auswahl; Demo-Spiele überspringen sie. Name und Avatar
  sind von den Mathe-Einstellungen getrennt, bestehende Lernstände bleiben erhalten.
  Es gibt neun Oberteil-Schnitte und zwölf Unterteile, jeweils mit eigener frei
  wählbarer Farbe, außerdem weich nach innen fallende schulterlange Wellen
  und glatte Haare bis zum Bauch.
  Zu den Kostümen gehören Volksfest-Trachten (Dirndl mit Schürze und Schnürleibchen, Lederhose mit Hosenträgern, Kniestrümpfen und Haferlschuhen); als Accessoire gibt es ein Lebkuchenherz „Servus“ am Band.
  Bisherige Kleidungsfarben und Kostüme bleiben bei der Umstellung erhalten.
  Beim Bearbeiten bleibt die Avatar-Vorschau sichtbar; nur die Auswahl scrollt.
  Ein Hinweis erklärt, wenn ein Kostüm die Alltagskleidung überdeckt.
- Die zwölf Canvas-Spiele zeichnen mit einem Retina-Backing-Store für schärfere
  Darstellung auf hochauflösenden Bildschirmen. Spielkoordinaten und
  Touch-Steuerung bleiben davon unabhängig. Dialoge berücksichtigen die
  Bildschirmtastatur, ohne die darunterliegende App zu verkleinern.
  Die App-Seite bleibt auf Maßstab 1 fixiert; Zoomgesten sind deaktiviert.
- Täglich eine konfigurierbare Anzahl Aufgaben (Standard: 5)
- Konfigurierbarer Zahlenbereich von 1 bis 20
- Einzelne Zahlen gezielt auswählbar; in normalen gemischten Runden kommen
  abgewählte Zahlen in keiner Aufgabe als Faktor vor. Optional werden gewählte
  Reihen schrittweise bei 80 % sicherem Lernstand freigeschaltet
- Gezielte Zahlenreihen-Runden: Auf der Startseite kann eine der konfigurierten
  Reihen ausgewählt werden. Die Runde nutzt die eingestellte Aufgabenanzahl und
  den normalen Lernfortschritt, enthält aber ausschließlich Aufgabenfamilien
  dieser Reihe. Der jeweils andere Faktor darf aus dem gesamten eingestellten
  Zahlenbereich stammen, auch wenn er nicht als eigene Reihe aktiviert ist.
  Freie Rundenplätze werden mit unterschiedlichen Aufgaben der Reihe gefüllt;
  das allgemeine Limit für neue Aufgaben gilt nur für gemischte Runden. Mit
  „Noch einmal“ wird auf dem Abschlussbildschirm dieselbe Zahlenreihe erneut
  gestartet. Nach „Fertig für heute“ bietet die Startseite wieder die im Lernplan
  freigegebenen Themen, gegebenenfalls gemischte Runden oder andere Zahlenreihen an
- Konfigurierbare Begrenzung neuer Aufgaben pro Runde; bekannte Wiederholungen
  haben Vorrang, neue Aufgaben werden innerhalb der Runde erneut abgefragt und
  die nächste Runde führt weitere neue Aufgaben ein
- Vier zusätzliche Lernmodi auf der Startseite:
  - „Rechnen mit 100ern“: alle Aufgabenfamilien des kleinen Einmaleins von
    1 bis 10 mit Zehnerzahlen, z.B. `70 · 7 = 490` und `210 : 30 = 7`.
    Multiplikation und Division sind in diesem Modus direkt verfügbar;
    Ergebnisse können bis 1000 reichen. Auswahlantworten enthalten auch typische
    Zehnerfehler, z.B. `90` statt `9` bei `450 : 50` oder eine fehlende Null
    bei Multiplikationen.
  - „Rechenbegriffe lernen“: Rechenarten erkennen (Addition, Subtraktion,
    Multiplikation, Division) und Textaufgaben zu Summe, Differenz, Produkt
    und Quotient lösen. Antwortmöglichkeiten stammen aus den verschiedenen
    Rechenarten mit denselben Zahlen; gleiche Ergebnisse erscheinen nur einmal.
    Nahe gelegene falsche Ergebnisse ergänzen die Auswahl auf vier Antworten.
    Die Rückmeldung verbindet die Begriffe mit der Rechnung.
  - „Zahlenrätsel lösen“: zwei Rechenschritte in einer Textaufgabe verbinden,
    z.B. „Addiere die Hälfte von 100 mit 20“. Die Rückmeldung erklärt beide Schritte.
    Falsche Auswahlantworten bilden typische Fehler ab, etwa einen ausgelassenen
    Schritt oder eine falsch angewandte Verdopplung/Halbierung. Die Auswahl
    enthält immer vier unterschiedliche, nichtnegative ganze Zahlen.
  - „Schriftlich dividieren“: dreistellige Zahlen durch 2 bis 9 ohne Rest,
    unabhängig von der Reihenauswahl. Die Maske hat eine Teilrechnung pro
    Ergebnisstelle ungleich 0, also höchstens drei. Beispiel:
    `232 : 4` wird in `200 : 4 = 50` und `32 : 4 = 8` zerlegt.
    `848 : 8 = 106` benötigt ebenfalls nur zwei Zeilen: `800 : 8 = 100`
    und `48 : 8 = 6`; für die Null an der Zehnerstelle ist keine Zeile nötig.
    Die Zahlen und Teilergebnisse werden
    selbst eingegeben. Jede Zahl hat drei einzelne, senkrecht ausgerichtete
    Stellenfelder mit `?` als Platzhalter. Jede Ziffer führt automatisch zur
    nächsten Stelle; leere Felder zählen als 0 (`?32` ist 32, `32?` ist 320).
    Enter/Weiter überspringt eine leere Stelle, Rücktaste im leeren Feld geht
    zur vorherigen Stelle. Nach jeder geprüften Zeile geht der Fokus weiter,
    danach zum Gesamtergebnis oben. Die Eingabe beginnt automatisch links im
    ersten Feld der ersten Teilrechnung. Es wird immer die Zahleneingabe
    verwendet, unabhängig vom Multiple-Choice-/Adaptiv-Schalter. Eine Aufgabe
    zählt nach Eingabe des Gesamtergebnisses einmal für Statistik und Belohnungen;
    Teilrechnungen können vorher korrigiert werden. Lernstände werden getrennt
    nach Divisor und zwei-/dreistelligem Ergebnis gespeichert.
  Diese Modi nutzen die eingestellte Rundengröße und eigene Lernstände. Sie
  zählen für Tagesabschluss, Serie und Belohnungen und bleiben in Sicherungen
  erhalten. „Noch einmal“ wiederholt den gewählten Modus. Der gesamte Aufgabenpool
  ist unabhängig von der Reihenauswahl der gemischten Runden verfügbar;
  das Limit neuer Aufgaben gilt hier nicht.
- Adaptive Wiederholung: schnelle richtige Antworten -> längere Pause bis zur
  nächsten Wiederholung; falsche/langsame Antworten -> kommen bald wieder;
  pro Runde wird eine ältere, überfällige Aufgabe aus einer höheren Lernstufe
  berücksichtigt, damit bereits Gelerntes regelmäßig wiederholt wird; eine
  Aufgabe steigt erst nach zwei richtigen Antworten in Folge auf
- Serien-Zähler (Tage in Folge geübt) und Fortschrittsübersicht; ein einzelner
  ausgelassener Tag lässt sich am Folgetag durch zwei vollständige Runden nachholen
- Falsche Aufgaben werden noch in derselben Runde wiederholt
- Antwort-Modus wählbar: Multiple-Choice, Eintippen per Ziffernblock oder
  adaptiv (neue Aufgaben antippen, ab Lernstufe 2 frei eintippen); bei
  eingetippten Antworten werden für die Lernstufen-Bewertung zwei Sekunden
  Eingabezeit abgezogen. Das gilt auch für Hunderter-Aufgaben und alle
  Zahlenrätsel. Diese nutzen ihre eigenen Lernstände: Hunderteraufgaben je
  Aufgabenfamilie und Rechenart, Zahlenrätsel je Rätseltyp. Die Umschaltung
  setzt Lernstufe 2 voraus, nicht nur eine bestimmte Gesamtzahl richtiger
  Antworten; sehr langsame Antworten erhöhen die Lernstufe nicht.
- Bei Textaufgaben bleiben zusammengehörige Rechnungen wie `40 : 4` und
  Gleichungen in einer Zeile. Reicht der Platz hinter dem Text nicht aus,
  beginnt die Rechnung als Ganzes in der nächsten Zeile. Das gilt auch für
  die erklärenden Rückmeldungen und die Eingabe bei Textaufgaben.
- Optionale Lückenaufgaben (7 · ▢ = 56)
- Optionales Divisionstraining: Eltern können Division pro Profil aktivieren;
  zu einer Malaufgabe werden ab Lernstufe 4 die beiden passenden exakten
  Geteiltaufgaben freigeschaltet (z.B. 56 : 7 und 56 : 8). Multiplikation und
  Division behalten getrennte Lernstufen und Auswertungen, teilen sich aber
  Rundenumfang, neue Aufgaben und Belohnungsfortschritt. Sobald mindestens eine
  Geteiltaufgabe freigeschaltet ist, enthält jede neu gestartete Runde eine
  Divisionsaufgabe
- Belohnungen: Sticker pro geübtem Tag (zuerst noch nicht gesammelte, danach
  möglichst gleichmäßig verteilt und ohne direkte Wiederholung), Abzeichen für Serien-Meilensteine,
  Konfetti zum Abschluss einer Rechenrunde und Soundeffekte (abschaltbar).
  Bei den Canvas-Spielen erscheint beim Spielende oder erneuten Spielen kein Konfetti; Frog Punch feiert jede perfekte Runde.
- Bereits gesammelte doppelte Sticker werden beim Laden oder Sicherungsimport
  durch noch fehlende Motive ersetzt; Anzahl und Sammeltage bleiben erhalten.
  Es gibt 80 verschiedene Motive; erst bei mehr als 80 Stickern sind
  Wiederholungen unvermeidbar.
- Laufende Rechenrunden können abgebrochen werden. Bereits beantwortete Aufgaben
  bleiben in Lernstand und Statistik, freigeschaltete Belohnungsspiele bleiben
  verfügbar. Ein Abbruch zählt nicht als Rundenabschluss für Sticker und Serie;
  die nächste Runde beginnt neu.
- Zwanzig Lernbelohnungen zur Auswahl: Dino-Sprung, Flattervogel, Turmbauer,
  Gravity Run, Bricks, Cleo, Schneefahrt, Metro Run, Wolkenhüpfer, 2048,
  Käsejagd, Meteorflug, Frog Punch, Chicken Shooter, Mini-Golf, Schatzgreifer, Taschen-Flipper, Kugel-Merge, Blockhafen und Tierische Leckerbude. Die benötigte
  Anzahl richtiger Antworten pro Spiel ist im Eltern-Bereich konfigurierbar
  (Standard: 10); die Startseite zeigt, wie viele richtige Antworten bis zum
  nächsten Spiel fehlen. Bricks, 2048, Kugel-Merge und Blockhafen enden nach höchstens fünf aktiven Minuten,
  Chicken Shooter nach 90 Sekunden, die übrigen Canvas-Spiele nach drei Minuten. Frog Punch bietet stattdessen drei Runden à 40 Sekunden, die Tierische Leckerbude drei Versuche à 30 Sekunden (Schwer: 40);
  Pausen, Wartezeit vor Versuchen und ausgeblendete Ansichten zählen nicht mit.
  Bei Spielen mit drei Versuchen beenden drei Fehlversuche das Spiel (Dino kann einen Bonusversuch sammeln); 2048 hat nur einen Versuch und endet endgültig bei vollem, blockiertem Feld.
  Beim Dino sorgen riskant platzierte Sterne, Combo-Multiplikatoren, fünf Sekunden
  Super-Dino nach jeweils drei Sternen, seltene Bonus-Versuch-Eier und ein
  persönlicher Punkterekord sorgen für Abwechslung; das Spiel wird in sechs
  Stufen zunehmend schneller und mischt unregelmäßige Abstände, kurze
  Kakteen-Paare und niedrig fliegende Hindernisse, bei denen man am Boden bleibt;
  nach Spielende kann bei vorhandenem Kontingent direkt das nächste
  Belohnungsspiel gewählt werden
- Flattervogel mit touchfreundlicher Ein-Tipp-Steuerung, zunehmend schnelleren
  Röhren und kleiner werdenden Lücken sowie eigenem Punkterekord; das Spiel kann
  zum Ausprobieren auch direkt über `flappy.html` gestartet werden
- Turmbauer mit Ein-Tipp-Steuerung, schneller werdenden Bausteinen, perfekten
  Platzierungen und eigenem Punkterekord; direkt über `tower.html` spielbar
- Im Turmbauer folgt die Kamera dem wachsenden Turm: Rasen und Umgebung wandern
  nach unten aus dem Bild. Ab Etage 10 fliegen Vögel vorbei, ab 20 Flugzeuge
  mit „Mathe-Air“-Banner. Zwischen 20 und 30 geht der Himmel fließend in ein
  Sternenfeld über. Bei 30 erscheint ein Shuttle, bei 40 eine Raumstation;
  danach wechseln sich beide alle zehn Etagen ab. Animationen pausieren mit
  dem Spiel. Fehlversuche setzen weder Turmhöhe noch Umgebung zurück.
- Gravity Run: per Tipp zwischen Boden und Decke wechseln, Hindernissen ausweichen
  und Extras sammeln; Bricks: Ball und direkt per Finger/Maus steuerbarer Schläger,
  mehrere Steinbilder und Extras; Cleo: Futter sammeln mit der Regenbogenraupe und umlaufenden Rändern,
  Richtungskreuz, Wischsteuerung und Bomben. Cleo gleitet flüssig zwischen den
  Rasterzellen; Richtungswechsel erfolgen erst am nächsten Zellpunkt, mit
  höchstens einem vorgemerkten Wechsel zusätzlich zur laufenden Bewegung.
  Schneefahrt: Snowboard-Runner mit
  Sprüngen, Saltos, Grinds, Boosts und Verfolger. Alle Spiele speichern Rekorde
  pro Profil und verbrauchen erst beim Spielstart ein Kontingent (2048 auch durch bloßes Tippen auf das Spielfeld).
- Die aktuelle App-Version steht dezent in Hellgrau unten auf der Startseite.
- Die Spieleauswahl nutzt die eingefärbten SVG-Icons aus dem Vocabulator.
- Vier weitere Spiele aus dem Vocabulator: Wolkenhüpfer mit automatischen
  Sprüngen, schmaler werdenden beweglichen/brüchigen Plattformen und Federn;
  2048 mit animierten Zahlenverschmelzungen; Käsejagd mit wechselnden Labyrinthen,
  vier Geistern und acht Sekunden Kraftpunkten; Meteorflug mit trägem Raumflug,
  automatischem Feuer und zerfallenden Asteroiden. Alle haben Touch-/Tastensteuerung,
  Pause, Vollbild und eigene Profilrekorde. Fehlversuche erhalten Welt und Punkte;
  2048 ist die Ausnahme mit nur einem Versuch: Ein vollständig belegtes Feld
  ohne mögliche Verschmelzung beendet das Spiel. Es werden keine Steine entfernt
  und keine weiteren Eingaben angenommen. Langes Halten der Bildschirmtasten löst keine Textauswahl aus.
  Wolkenhüpfer steigert die Schwierigkeit nur mit aktiver Spielzeit und erreicht
  das Maximum frühestens nach 120 Sekunden. Plattformen werden von 84 auf 48
  Pixel schmaler, seitliche Abstände wachsen von 86–110 auf 102–136,
  Höhenabstände von 70–82 auf 94–106 Pixel. Die erreichte Höhe beschleunigt
  diesen Verlauf nicht. Brüchige Plattformen verschwinden nach dem Absprung und kehren nach
  vier aktiven Spielsekunden zurück. Pause und Wartezeit frieren diese Zeit ein;
  nach einem Fehlversuch startet die Figur nur auf einer intakten Plattform.
  Meteorflug lässt sich direkt mit dem Finger im Spielfeld steuern: Halten und
  Bewegen richtet das Schiff zum Finger aus und gibt Schub. Die bisherige
  Bewegung bleibt durch Trägheit erhalten; beim Loslassen gleitet es weiter.
  Tastensteuerung und automatisches Feuer bleiben verfügbar.
- Metro Run: Perspektivischer Drei-Spuren-Runner mit Zügen und Schranken.
  Wischen, Pfeiltasten/WASD oder Bildschirmtasten zum Ausweichen, Springen und
  Rutschen; Tippen/Leertaste springt. Münzen geben je 20 Punkte, Schild schützt
  maximal 8 Sekunden bis zum ersten Treffer, Magnet sammelt 10 Sekunden lang.
  Drei aktive Minuten und drei Versuche, Fortsetzung erhält Strecke und Punkte;
  eigener Profilrekord und offline spielbarer Demo-Einstieg über `runner.html`.
- Während der Halloween-Saison (20.–31. Oktober) Dekoration aus dem Vocabulator in allen zwölf Canvas-Spielen:
  Kürbisse, Spinnweben, Fledermäuse und Hexen; bei Metro Run zusätzlich lustige
  Straßenschilder, tanzende Skelette und Geisterballons. Rein gezeichnete Deko
  ohne zusätzliche Hindernisse oder Änderungen der Trefferflächen.
  Die Spielwelten nutzen dunkle Dämmerungs-/Nachtpaletten, Mondlicht, Nebel
  und gelegentliche langsam verblassende Blitze im Hintergrund statt Sonne.
  Keine bildschirmfüllenden Lichtblitze; bei reduzierter Bewegung bleiben
  diese Wettereffekte statisch und die Blitze aus. Cleo sammelt leuchtend
  orange Kürbisse statt Obst; Bomben behalten eine deutlich helle Kontur.
- Schneefahrt: Die Kamera folgt weiterhin vorausschauend dem Gelände am rechten
  Bildschirmrand, begrenzt diese Ausrichtung aber zugunsten des Snowboarders:
  Bei Bodenfahrt und Grinds bleiben Kopf und Board zwischen 20 und 80 % der
  sichtbaren Spielfeldhöhe. Im Sprung reicht die untere Grenze bis 90 %;
  die obere bleibt bei 20 %. Damit verschwindet die Figur bei steilen Abfahrten
  nicht am oberen Bildrand. Tiefe Geländestellen werden berücksichtigt, soweit
  diese Grenzen es erlauben; die Sichtbarkeit der Figur hat Vorrang.
  `updateSnowCamera()` begrenzt Zielposition und geglättete Kameraposition anhand
  der aktuellen Canvas-Höhe. `resizeSnowCanvas()` wendet die Grenzen sofort auch
  nach Größen- und Orientierungswechseln an. Die Kamerabewegung verändert weder
  Weltpositionen noch Kollisionen oder Sprungphysik. Regressionstests prüfen
  Geländeausblick, obere Grenze, 80-/90-%-Grenzen, Grinds und mehrere Bildhöhen.
  Gedrückthalten im Flug dreht den Salto mit 5 statt bisher 4,34 Radiant pro
  Sekunde (rund 15 % schneller). Eine volle Drehung dauert etwa 1,26 Sekunden;
  Sprunghöhe, Schwerkraft und die Ausrichtung nach Loslassen bleiben gleich.
  Jeder erfolgreich gelandete Backflip bringt +20 Prozentpunkte
  Tempo (Doppelsalto +40), maximal 200 % des aktuellen Grundtempos. Pro voller
  aktiver Sekunde sinkt es um einen Prozentpunkt bis mindestens 100 %;
  Pause und Warten zählen nicht. Der Prozentwert steht im Spielfeld. Ab
  150 % zertrümmert die Figur Steine bei Kontakt. Für eine aktive Sekunde nach
  einer Landung gilt das auch bei niedrigerem Tempo. Sprungimpuls, Rampen und
  Schwerkraft skalieren gemeinsam: bis 50 % mehr Sprunghöhe bei ähnlicher
  Flugzeit. Gelände wird bei hohem Tempo weiter voraus erzeugt. Eis beschleunigt
  auf mindestens 150 % und nutzt dieselbe Begrenzung/Abklingregel statt eines
  zusätzlichen, unbegrenzten Tempoaufschlags.
  Nach Schanzen und Girlanden reserviert die Streckenplanung einen Landebereich
  ohne nachfolgende Schlucht: Ab dem Ende der letzten Schanze bzw. Girlande
  bleiben mindestens 1716 Weltpixel frei von neuen Schluchten. Das entspricht
  drei Sekunden Fahrt bei Höchsttempo und bietet Raum für Flug, Landung und
  Reaktion. Auch die Anfahrtsschanze der nächsten Schlucht beginnt erst hinter
  dieser Reserve. Doppel-Schanzen und die Girlanden im Bergdorf zählen mit;
  die Reserve wird unabhängig vom aktuellen Tempo bemessen und bleibt bestehen,
  wenn die vorherige Schanze/Girlande bereits aus den Objektlisten entfernt ist.
  Dadurch kann ein späterer Tempo-Boost den Schutz nicht verkürzen.

  `spawnSnowTerrain()` führt diese monotone Weltgrenze in `safeLandingUntilX`
  und berücksichtigt sie vor der Geländesuche für den nächsten Schluchtabschnitt.
  Andere Abschnitte werden dadurch nicht pauschal auseinandergezogen. Die
  bewusst zusammengehörige Schanze vor einer Schlucht bleibt möglich: Zwischen
  deren Absprung und dem Schluchtanfang liegen nur 25 Weltpixel, sodass die
  Schlucht beim Absprung bereits innerhalb des 480 Pixel breiten Ausblicks
  vor der Figur liegt. Es wird keine Schlucht nachträglich in die reservierte
  Landestrecke eingefügt. Der Zustand gilt nur für das laufende Spiel, wird beim
  Neustart zurückgesetzt und verändert weder Profile noch Backups. Tests prüfen
  alle Schanzen-/Girlandenarten bei 100 und 200 %, Objektbereinigung und Boosts.

  Das Grundtempo bleibt konstant bei 286 Pixeln/Sekunde (+30 %), ohne zeitabhängigen
  Anstieg. Der Verfolger startet mit dem dann aktuellen Fahrtempo plus
  16 Pixeln/Sekunde, begrenzt auf 140 % des Grundtempos (400,4 Pixel/Sekunde).
  Das entspricht dem Tempo nach zwei gelandeten Saltos ausgehend von 100 %.
  Er behält dieses festgelegte Tempo während der Verfolgung bei; spätere Boosts
  erhöhen es nicht. Unterhalb dieser Grenze kann er weiterhin aufholen, bei
  höherem Fahrtempo kann die Spielfigur Abstand gewinnen. Der aktive Tempoabbau
  der Spielfigur bleibt bestehen.
  Nach mindestens 20 aktiven Verfolgungssekunden stürzt er an der nächsten
  vorhandenen Schlucht ab, deren Anfang er erreicht. Es entsteht keine zusätzliche
  Schlucht. Saltos und großer Abstand verkürzen diese Mindestzeit nicht mehr.
  Der Sturz bringt einmalig 250 Punkte; die nächste Verfolgung beginnt frühestens
  30 aktive Sekunden später. Aufholen allein kostet keinen Versuch: Der
  Verfolger bleibt in Fahrtrichtung höchstens auf gleicher Position und fährt
  am Boden unter einem springenden Snowboarder oder einer erhöhten Girlande
  weiter. Erst die Berührung beider Figuren kostet einen Versuch, etwa beim
  Landen auf dem Verfolger oder direktem Bodenkontakt. Eine niedrige Girlande
  schützt deshalb nur, solange die Figuren sich tatsächlich nicht berühren.
  Tempo-Boosts können den Abstand wieder vergrößern. Pause und Warten halten
  die Verfolgung und die Sturzanimation an.

  Die obere Statusleiste belegt nur noch 32 statt 102 logische Canvas-Pixel und
  zeigt Münzen, Saltos, Combo, Tempo und Strecke in einer Zeile. Abschnittsnamen
  entfallen. Warnungen und kurze Ereignismeldungen erscheinen bei Bedarf in
  einer schmalen, an die Textbreite angepassten Fläche darunter. Verfolgerwarnungen
  haben Vorrang vor Ereignismeldungen, diese wiederum vor Tempo-/Schutzhinweisen.

  Technisch verwaltet `updateSnowChaser()` das Alter der laufenden Verfolgung
  in `chaser.age` und nach dem Abschütteln die Weltposition und Animationszeit
  in `chaserFall`. Nach der Mindestzeit prüft es die vom Verfolger während des
  Frames überquerten Schluchtanfänge; auch eine schmale Schlucht wird dadurch
  nicht übersprungen. Der horizontale Abstand ist auf mindestens null begrenzt;
  die Schluchtprüfung berücksichtigt die dadurch begrenzte tatsächliche Bewegung.
  Die Kollision verwendet `snowRiderPolygon()` (inklusive Drehung und Grindneigung)
  und eine zur gezeichneten Verfolgerfigur passende Kontur am Boden. Höhenabstand
  verhindert Treffer; die bestehende Schutzzeit unterdrückt auch diese Kollision. Bereits vor der Zeitgrenze betretene Schluchten zählen nicht.
  Solange eine Verfolgung läuft, bleiben Schluchten hinter der Kamera bis zum
  Passieren durch den Verfolger erhalten. Diese Zustände gelten nur für das
  laufende Spiel und ändern weder Profilspeicher noch Backupformat.
  `drawSnowGame()` zeichnet den Fall für bis zu 1,2 aktive Sekunden; bei
  reduzierter Bewegung entfällt die Drehung. Nach einem verlorenen Versuch
  löscht `snowRecover()` beide Verfolgerzustände und plant den Neustart nach
  30 aktiven Sekunden. Die Integrationstests prüfen Mindestzeit, nächste vorhandene
  Schlucht, einmalige Punkte, Pause, Fallposition, Wiederanlauf und Berührungen bei Sprüngen/Grinds/Landungen.
- Bricks steigert das Grundtempo mit jedem Level um 25 % gegenüber dem
  vorherigen Level. Ab Level 3 wechseln Treppe, Raute, Doppeltürme, Schachbrett,
  Festung und Wellen; spätere Felder haben robustere Steine und ab Level 5
  sanft bewegte Reihen. Tempo-Extras wirken zusätzlich und bleiben beim
  Levelwechsel erhalten. Drei Fehlversuche beenden das Spiel weiterhin früher.
- Löcher bei Gravity Run sind schwarz mit weißen Kanten, gelb-schwarzen
  Warnmarkierungen und „LÜCKE“ beschriftet – an Boden und Decke. Während
  Superman zeigt eine cyanfarbene Linie die vorübergehend sichere Brücke.
- Helle App-Oberfläche aus dem Vocabulator mit SVG-Symbolen und den Bereichen
  Lernen, Spiele und Statistik: unten eine Tab-Leiste, auf breiten Ansichten
  eine Seitenleiste. Lernrunden blenden die Navigation aus; Spiele öffnen
  bildschirmfüllend mit Pause- und optionaler Browser-Vollbildtaste. Safe Areas,
  Hoch-/Querformat und verfügbare Fensterhöhe werden berücksichtigt.
- Statistik zeigt beantwortete Aufgaben heute, letzte sieben Tage und insgesamt
  sowie gespielte Spiele. Die Spielzählung beginnt ab diesem Update mit sichtbarem
  Startdatum; alte Rekorde und unverbrauchte Kontingente bleiben erhalten.
  Sticker und Erfolge sind über den Statistikbereich erreichbar.
- Mehrere Kind-Profile mit getrenntem Fortschritt
- Eltern-Bereich (Zahnrad oben rechts, PIN-geschützt): Zahlenbereich,
  Reihen, neue und gesamte Aufgaben, richtige Antworten pro Belohnung,
  Antwort-Modus, Division aktivieren, PIN ändern, Fortschritt für Multiplikation
  und Division getrennt einsehen, Problemaufgaben und 7-Tage-Genauigkeit
  auswerten, Backup exportieren/importieren, Profile verwalten;
  gegliedert in die Tabs „Themen“, „Üben“, „Übersicht“ und „Profile“. Der initiale
  Elterncode lautet `6969` und sollte nach dem ersten Öffnen geändert werden
- Responsives Design – passt sich an iPhone, iPad und Desktop an
- Pro Profil auswählbare Akzentfarbe: Lila, Blau, Grün, Orange oder Rosa
- Als Home-Bildschirm-App installierbar (iOS "Zum Home-Bildschirm hinzufügen"),
  funktioniert dank Service Worker auch offline

## Hosting auf dem Raspberry Pi

Am einfachsten mit einem simplen Webserver, z.B. `nginx` oder Python:

### Option A: Python (schnell zum Testen)

```bash
cd mathServer
python3 -m http.server 8080
```

Dann im Netzwerk aufrufen: `http://<pi-ip>:8080/index.html`

**Achtung:** So gestartet läuft der Server nur, solange die SSH-Sitzung offen
ist, und übersteht keinen Reboot. Für Dauerbetrieb Option B (nginx) nutzen
oder den Python-Server als systemd-Dienst einrichten:

```ini
# /etc/systemd/system/mathserver.service
[Unit]
Description=1x1 Trainer Webserver
After=network.target

[Service]
WorkingDirectory=/home/pi/mathServer
ExecStart=/usr/bin/python3 -m http.server 8080
Restart=always
User=pi

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now mathserver
```

### Option B: nginx (dauerhaft, startet automatisch mit)

```bash
sudo apt install nginx
sudo cp -r arcade /var/www/html/
sudo cp index.html styles.css app.js curriculum.js grade4.js lessons.js adaptive.js journey.js blank-paper.js chicken.html frog.html golf.html grab.html pinball.html merge.html harbor.html kiosk.html icons.svg flappy.html tower.html gravity.html brick.html snake.html snow.html runner.html doodle.html tiles.html maze.html asteroid.html manifest.json sw.js icon-192.png icon-512.png /var/www/html/
```

Danach ist die Seite über `http://<pi-ip>/` erreichbar.

### Auf iPad/iPhone als App nutzen

Im Safari-Browser die Seite öffnen, auf "Teilen" tippen, dann
"Zum Home-Bildschirm" wählen. Die App startet danach ohne Browser-Leiste,
wie eine echte App.

## Veröffentlichung mit GitHub Pages

Das Repository enthält unter `.github/workflows/pages.yml` einen Workflow für
GitHub Pages. Im öffentlichen GitHub-Repository muss **vor dem ersten
erfolgreichen Workflow-Lauf** einmal unter **Settings → Pages → Build and
deployment** die Quelle **GitHub Actions** gewählt werden. Ohne diese einmalige
Aktivierung meldet `configure-pages` den Fehler `Get Pages site failed: Not
Found`. Danach veröffentlicht jeder Push auf `main` automatisch die aktuelle
statische App.

Upload und Deployment verwenden denselben Namen
`github-pages-${{ github.run_id }}-${{ github.run_attempt }}`. Die Lauf-ID trennt
Workflow-Läufe; die Versuchsnummer trennt Wiederholungen desselben Laufs.
So wird ausschließlich das Artefakt des aktuellen Versuchs veröffentlicht,
auch wenn ältere Versuche bereits ein Pages-Artefakt hochgeladen hatten.
Beide Schritte bleiben im selben Job, sodass ein erneuter Job-Lauf das passende
Artefakt neu hochlädt, bevor er es bereitstellt.

Direkt nach dem Upload führt GitHub das Artefakt gelegentlich noch nicht auf;
der Veröffentlichungsschritt scheitert dann mit `No artifacts named
"github-pages-…" were found` (so beobachtet am 2026-12-06 und 2026-12-07, ein
manueller Re-run half jeweils). Der Workflow wartet in diesem Fall 30 Sekunden
und versucht die Veröffentlichung einmal selbst erneut. Der erste Schritt läuft
dafür mit `continue-on-error`; scheitert auch die Wiederholung, wird der Lauf rot.
Die Fehlermeldung des ersten Versuchs bleibt als Hinweis am Lauf sichtbar.

Bei `Multiple artifacts named "github-pages" ... Artifact count is 2` hat die
Deploy-Action mehrere gleichnamige Artefakte gefunden. Die zusätzliche Meldung
über `githubstatus.com` ist ihre allgemeine Fehlermeldung und belegt hier keine
GitHub-Störung. Frühere Artefakte müssen für die Namenskorrektur nicht gelöscht
werden. Nach Übernahme der Korrektur einen **neuen** Lauf über **Actions → GitHub
Pages → Run workflow** auf dem aktualisierten Branch starten oder den nächsten
Push auf `main` verwenden. Ein alter Lauf verwendet bei „Re-run jobs“ weiterhin
seine alte Workflow-Fassung und profitiert nicht nachträglich von der Änderung.

Die Meldung zur Umstellung von `ubuntu-latest` auf Ubuntu 26 ist ein Hinweis zur
Runner-Umgebung und unabhängig von der mehrdeutigen Artefaktauswahl. Der Workflow
verwendet weiterhin `ubuntu-latest`; diese Korrektur ändert keine Action-Version,
App-Datei, Lernstände oder PWA-Cachekennung. Die Inputs sind in den offiziellen
Definitionen von [upload-pages-artifact](https://github.com/actions/upload-pages-artifact/blob/v5/action.yml)
(`name`) und [deploy-pages](https://github.com/actions/deploy-pages/blob/v5/action.yml)
(`artifact_name`) beschrieben. Lokal können Namensgleichheit und YAML-Struktur
geprüft werden; ein erfolgreicher GitHub-Deployment-Lauf ist erst nach Übernahme
und Ausführung auf GitHub belegt. Lokale Doku-Erzeugung startet kein Deployment.

## Hinweis zum Fortschritt

Der Fortschritt wird pro Gerät/Browser lokal gespeichert. Übt dein Kind auf
mehreren Geräten, gibt es entsprechend getrennte Fortschritte.

## Datenschutz

Profile, Einstellungen, Lernstände und Statistiken werden ausschließlich im
`localStorage` des verwendeten Browsers gespeichert. Freihandblätter liegen in der lokalen IndexedDB. Die App enthält keine
Analyse- oder Werbedienste und sendet diese Daten nicht an Dritte. Beim
Exportieren eines Backups wird eine JSON-Datei lokal im Browser erzeugt; beim
Importieren wird nur die vom Nutzer ausgewählte Datei verarbeitet.

Wer die App öffentlich hostet, muss unabhängig davon die Datenschutz- und
Protokollierungsbedingungen des gewählten Hosting-Anbieters beachten.

Bei einer Bereitstellung über GitHub Pages wird die Website von GitHub, Inc.
ausgeliefert. GitHub protokolliert dabei nach eigenen Angaben die IP-Adressen
der Besucher zu Sicherheitszwecken – unabhängig davon, ob sie bei GitHub
angemeldet sind. Die App selbst hat keinen Zugriff auf diese Serverprotokolle
und übermittelt weiterhin keine Lernstände, Profile oder Nutzungsstatistiken
an GitHub. Weitere Informationen enthält die
[GitHub-Datenschutzerklärung](https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement).

## Lizenz und Assets

Es werden keine fremden Bibliotheken, Schriften, Bild- oder Tondateien ausgeliefert. Die Idee des Zahlenspiels
„2048“ stammt von Gabriele Cirulli.

Der Quellcode und die mitgelieferten Projekt-Assets stehen unter der
[MIT-Lizenz](LICENSE). Die Herkunft der Bilddateien und die Erzeugung des
eigenständigen App-Icons sind in [ASSET_PROVENANCE.md](ASSET_PROVENANCE.md)
dokumentiert.

Beiträge und Verbesserungsvorschläge sind über Issues und Pull Requests
willkommen.


## Dokumentation pflegen

`README.md` ist die zentrale Inhaltsquelle; [mathTrainer-Dokumentation.html](../manuals/mathTrainer-Dokumentation.html) ist die daraus erzeugte, lokal im Browser lesbare Ausgabe mit Inhaltsverzeichnis, Kapitelsuche und Druckansicht. Die HTML-Datei nicht von Hand bearbeiten. Alle HTML-Dokumentationen werden zentral im Ordner `manuals/` neben den Projekten abgelegt, je Projekt als `<Projektname>-Dokumentation.html`. Der Produktname steht in `scripts/documentation.json`. Referenzierte lokale Medien werden in den eigenen Ordner `<Projektname>-assets/` kopiert; Dateinamen enthalten einen Inhalts-Hash. Damit überschneiden sich die Medienbestände der Dokumentationen nicht. Fehlende oder veränderte Medien lassen den Check fehlschlagen. Externe Bilder müssen vorab lokal bereitgestellt werden. Links zu README und Detaildateien werden beim Erzeugen auf den neuen Ablageort umgerechnet.

Bei jeder Projektänderung betroffene Bedienungs-, Architektur-, Schnittstellen- und Betriebsabschnitte anhand des Codes prüfen und im selben Arbeitsschritt aktualisieren. Im Header Projektstand und Änderungsdatum nachführen; keine Anwendungsrelease-Version erfinden. Unveränderte Kapitel müssen nicht neu geschrieben werden.

```sh
python3 -m venv /private/tmp/project-docs-venv
/private/tmp/project-docs-venv/bin/python -m pip install -r scripts/requirements-docs.txt
/private/tmp/project-docs-venv/bin/python scripts/build_docs.py
/private/tmp/project-docs-venv/bin/python scripts/build_docs.py --check
```

Die Markdown-Abhängigkeit ist nur für die Dokumentation nötig. Die fertige HTML-Datei funktioniert ohne Installation und ohne externe Ressourcen. `--check` schreibt nichts und vergleicht die gesamte Ausgabe einschließlich eines SHA-256-Fingerabdrucks der relevanten Quell- und Dokumentationsdateien. Ausgenommen sind unter anderem lokale Tickets in `.scratch/`, private `data/`, Laufzeitdaten, Build-Ausgaben und virtuelle Umgebungen. Die Prüfung erkennt einen geänderten Quellstand, ersetzt aber keine inhaltliche Prüfung der README. Änderungen durch beliebige Editoren lösen keinen Hintergrundjob aus; Codex erhält die Pflegepflicht über `AGENTS.md` und den Skill `project-documentation`.

Für die Arbeit mit Engineering-Skills beschreibt `docs/agents/` den Ablauf (Einstieg: Abschnitt „Agent skills“ in `AGENTS.md`): Specs und Tickets liegen als Markdown unter `.scratch/<feature>/`, der Stand steht in einer `Status:`-Zeile, und `GLOSSARY.md` sowie `docs/adr/` entstehen erst bei Bedarf. `.scratch/` ist von Git ausgenommen, wird also weder gesichert noch veröffentlicht, wenn man nur das Repository nutzt.

Die Dokumentation wird hier lokal gepflegt. Eine Bereitstellung auf dem Pi oder einer öffentlichen Website ist ein eigener Deployment-Schritt; bestehende App-Builds und deren Dateifreigaben werden dadurch nicht erweitert. Der CI-Job erzeugt die zentrale Ausgabe in einer isolierten Testablage und prüft ihre Reproduzierbarkeit; die persönliche zentrale HTML-Datei wird dort nicht vorausgesetzt.


## Chicken Shooter – Konfetti auf dem Hühnerhof

**Bedienung:** In der Spielübersicht „Chicken Shooter“ wählen und „Spiel starten“ drücken. Erst der Start verbraucht genau ein verdientes Spiel; die Auswahl bleibt kostenlos. Eine Partie dauert 90 aktive Sekunden ohne Verlust von Versuchen. Ein Huhn anklicken oder antippen: Es verschwindet in buntem Konfetti mit der Anzeige „Gack!“. Es gibt weder Blut noch tote Tiere. Kleine und schnelle Hühner bringen mehr Punkte. **Jeder tatsächlich abgegebene Fehlschuss zieht 100 Punkte ab**, auch auf Deckungen oder bereits verschwundene Hühner. Die Anzeige meldet „−100 · Daneben!“. Der Punktestand kann negativ werden. Klicks vor dem Spielstart, während Pause oder Nachladen sowie bei leerem Magazin geben keinen Schuss ab und kosten keine Punkte. Sechs Konfettischüsse stehen bereit, danach wird automatisch eine aktive Sekunde nachgeladen. Die Taste „Nachladen“ oder R bei fokussiertem Spielfeld lädt auch vorzeitig nach. Währenddessen sind keine Treffer möglich. Tastatur: Pfeile bewegen das sichtbare Fadenkreuz, Leertaste gibt einen einzelnen Schuss ab. Mit Tab lässt sich das Spielfeld erreichen. Der Seitenzoom bleibt deaktiviert.

Die hügelige Landschaft besitzt drei farblich gestaffelte Tiefenebenen mit jeweils Baum und Scheune. Ein drehendes Windrad, ein kleiner Wald, ein geschwungener Feldweg mit Fahrspuren, Ackerfurchen, ein Teich mit Schilf, Zaun, Blumen, vorbeiziehende mehrteilige Wolken und drei kleine laufende Kühe beleben den Hof. Die Kühe drehen sich am Wendepunkt passend zu ihrer tatsächlichen Laufrichtung um. Schnee beziehungsweise fallendes Herbstlaub und eine saisonale Farbpalette passen die Umgebung an. Diese Hintergrunddetails sind keine zusätzlichen Deckungen. Hühner fliegen in unterschiedlichen Größen, Richtungen und Geschwindigkeiten, schlagen gelegentlich einen Looping oder fahren mit Flugzeug, Heißluftballon und Paraglider. Im schmalen Feld (Weltbreite unter 600) sind höchstens fünf fliegende Hühner gleichzeitig aktiv, sonst sieben; alle 0,9–1,5 aktiven Sekunden kann eines hinzukommen, sofern Platz ist. Jedes Huhn erhält unabhängig Flugstil, Tempo, Beschleunigungsschwankung, Frequenz, Amplitude und Startphase. Es gibt ruhiges Fliegen, weite Bögen, unregelmäßiges Flattern, Zickzack, kurzes Schweben sowie langsame Ballon- und Paragliderbahnen. Flugzeuge sind schneller; Ballons deutlich langsamer. Besondere Fahrzeuge wechseln in gelegentlichen Auftritten durch alle drei Varianten. Niedrige Flugbahnen führen hinter Deckungen vorbei. Nur freie Stellen eines Huhns sind treffbar; ein vorderer Baum oder eine Scheune schützt auch Hühner dahinter. Die ganze Figur zählt als Treffer: Körper, Kopf, Kamm, Schnabel, Füße, Schwanzfedern, Schleife, Schal und Feiertagskopfschmuck. Bei Fahrzeugen zählen auch Flugzeug, Ballonhülle/-korb und Paraglider-Kappe; die dünnen Leinen sind keine eigene Trefferfläche. Die Trefferprüfung dreht und spiegelt die Eingabe mit derselben Pose wie die Zeichnung. Sechs unterschiedlich gefärbte Charaktere tragen unter anderem Schleife, Blume, Fliegerbrille, Schal oder Weste; mehrteilige Schwanzfedern, Gefiederdetails, Lichtverläufe und eigene Flügelschlagfrequenzen unterscheiden sie. Dunkle Konturen und ein heller Saum halten die Hühner auch vor Schnee und dunklem Laub erkennbar. Touch-Trefferflächen sind mindestens 44 CSS-Pixel breit, während die sichtbaren Hühner ihre verschiedenen Größen behalten.

| Landschaft | Lokaler Kalenderzeitraum, einschließlich |
| --- | --- |
| Winter | 1. Dezember–31. März |
| Frühling | 1. April–30. Juni |
| Sommer | 1. Juli–14. September |
| Herbst | 15. September–30. November |
| Halloween-Dekoration | 20.–31. Oktober, entsprechend den bestehenden Spielen |
| Weihnachtsdekoration | 1.–27. Dezember, entsprechend den bestehenden Spielen |
| Osterdekoration | 7 Tage vor bis 7 Tage nach dem berechneten gregorianischen Ostersonntag |

Halloween bringt Kürbisse, Hexenhüte und einen dunkleren Himmel; Weihnachten Geschenke und Weihnachtsmützen; Ostern Eier und Hasenohren. Der Osterzeitraum ist neu, da die vorhandenen Spiele bislang keinen definierten Osterzeitraum besitzen. Jahreszeit und Feiertag werden bei jeder neuen Partie nach dem lokalen Datum bestimmt. Die Feiertagsdekoration ändert weder Trefferpunkte noch Deckungsgeometrie. Bei reduzierter Bewegung entfallen zusätzliche Vogelrotation, Flügelschlag, Windradrotation, Kuhgang und Wolkendrift; die für das Spiel nötigen Flugbahnen bleiben bestehen.

**Bestenliste:** Analog zur vorhandenen Frosch-Bestenliste zeigt „Top 5“ pro Kinderprofil die fünf besten vollständig beendeten Partien mit Datum und Punkten. Höhere Punktzahl gewinnt, bei Gleichstand das neuere Datum, bei exakt gleichem Zeitpunkt der neu eingefügte Eintrag. Das aktuelle Ergebnis wird hervorgehoben, sofern es in den Top 5 bleibt. Teilspiele beim Verlassen oder Neuladen werden nicht eingetragen und nicht fortgesetzt. `reward.bestChickenScore` und `reward.chickenLeaderboard` werden lokal gespeichert und im normalen JSON-Backup mitgeführt. Der Rekord wird bei vollständigem Spielabschluss aktualisiert. Auch negative Endstände werden eingetragen und im Backup erhalten; −100 Punkte sind besser als −300. Das erste abgeschlossene Spiel setzt den Rekord auch unter null, weitere Ergebnisse verbessern ihn nur bei höherer Punktzahl. Bestehende Ergebnisse bleiben erhalten. Der Direktstarter `chicken.html` beziehungsweise `index.html?demo=chicken` spielt ohne Belohnungsverbrauch und verändert weder Rekord noch Bestenliste.

### Besondere Hühner am Teich und in den Ställen

Zusätzlich zu den fliegenden Hühnern erscheinen gelegentlich bis zu zwei ortsgebundene Ziele: eines am Teich und eines in einer Stalltür. Im Frühling, Sommer und Herbst schaut ein Huhn mit türkisfarbener Taucherbrille und Schnorchel aus dem Wasser. Es taucht innerhalb eines insgesamt **zwei aktive Sekunden** langen Auftritts auf und wieder unter. Wasserlinie und Auftauchhöhe begrenzen die Trefferfläche; bereits untergetauchte Teile sind nicht treffbar. Ein Treffer bringt **65 Punkte**.

Im **Winter ist der Teich zugefroren** und zeigt helle Eisspuren. Statt des Taucherhuhns läuft dort für **sechs aktive Sekunden** ein Huhn mit Schal und Schlittschuhen hin und her. Seine Blickrichtung folgt der tatsächlichen Gleitrichtung. Ein Treffer bringt **60 Punkte**. Die jahreszeitliche Variante richtet sich nach der beim Spielstart bestimmten Landschaft; Winter-Weihnachtsschmuck bleibt erhalten.

Etwa alle **9–16 aktiven Sekunden** öffnet sich eine zufällig ausgewählte Stalltür. Ein neugieriges Huhn schaut **2,6–3,4 Sekunden** heraus und zieht sich wieder zurück. Nur die im Türfenster sichtbaren Teile zählen; Wände und andere vorgelagerte Deckungen bleiben geschützt. Ein Treffer bringt **55 Punkte**. Der erste Stallbesuch ist nach etwa vier Sekunden, der erste Teichbesuch nach etwa sieben Sekunden vorgesehen. Nach jedem vorgesehenen Teichauftritt liegt eine Pause von 8–15 aktiven Sekunden bis zum nächsten Besuch. Ein früher Treffer zieht diesen Termin nicht vor. Direkt vor Spielende startet kein Besuch mehr, dessen vollständige Dauer nicht in die verbleibende Spielzeit passt.

Alle Auftritte verwenden ausschließlich aktive Spielzeit: Pause friert Erscheinung und Rückzug ein. Treffer lösen dieselbe kindgerechte Konfetti-Anzeige aus. Verpasste Besuche kosten keine Punkte oder Versuche. Die Gäste werden als flüchtige `visitors` separat von den Flugzielen verwaltet und verschwinden beim Verlassen der Partie. `position()` und `birdHit()` verwenden dieselbe Auftauch-/Türgeometrie; der Stallbesuch wird im offenen Türfenster gezeichnet, das Teichhuhn vor der Uferkulisse und oberhalb der Wasserlinie. Bei reduzierter Bewegung erscheinen Taucher- und Stallhühner ohne zusätzliches Ein-/Ausblenden, bleiben aber nur für ihre festgelegte aktive Dauer sichtbar.

### Chicken Shooter: Implementierung, Zustände und Prüfung

`chicken-shooter.js` stellt das lokale `window.ChickenShooter` bereit und wird vor `app.js` geladen, weil die Profilnormalisierung `topFive()` benötigt. Das Modul enthält Kalender-/Osterberechnung, Simulation, gemeinsame Deckungsgeometrie, Trefferprüfung und die selbst gezeichnete Canvas-Grafik. Es lädt keine externen Bilder, Schriften oder Dienste. Die Grafiken wurden für dieses Spiel im Code erstellt; es wurden keine Moorhuhn-Grafiken übernommen.

`create()` erzeugt eine wartende Partie. Der Host in `app.js` verwaltet Belohnung, Start/Ende, Animation, Fokus, HUD, Bestenliste und vorhandene Vollbild-/Pausensteuerung. `advance()` verarbeitet ausschließlich aktive Sekunden in maximal 50-ms-Simulationsschritten, erzeugt Ziele und beendet einmalig bei 90 Sekunden. Vor jedem Schuss aktualisiert der Host zuerst die Zeit, damit bereits abgelaufene Spiele keine Treffer mehr annehmen. `shoot()` prüft Vordergrund vor Hintergrund und dieselben Baum-/Scheunenflächen, die der Renderer zeichnet. Ein Treffer entfernt genau ein Ziel und addiert dessen ganzzahlige Punkte. Für fliegende Hühner ergeben sich die Punkte gerundet in Fünferschritten aus `18 + (39 − Größe) · 1,5 + Geschwindigkeit · 0,18`; die Größenbasis liegt zwischen 24 und 39, die Grundgeschwindigkeit normaler Hühner zwischen 90 und 351 Weltpixeln pro Sekunde. Alle Grundgeschwindigkeiten wurden um 80 % erhöht. Ballons fliegen mit 61,2–104,4, Paraglider mit 108–180, Flugzeuge mit 225–342; individuelle Temposchwankungen und Schwebephasen kommen hinzu. Die Tiefenebene skaliert zusätzlich die sichtbare Größe. Die Szene passt ihre Weltbreite an die verfügbare Fläche an; `resize()` erhält dabei Zielalter, Manöver und relative horizontale Positionen. Die Canvas-Auflösung berücksichtigt bis zu zweifache Pixeldichte.

`chickenDraw()` berechnet die vier Anzeigetexte für Zeit, Punkte, Rekord und Nachladen aus Partie- und Profilzustand. Die Funktion aktualisiert das jeweilige DOM-Element nur, wenn sich sein sichtbarer Text geändert hat. Sie prüft die Texte vor der Entscheidung über das erneute Zeichnen des Canvas. So erscheint „Lädt nach …“ beim manuellen Nachladen auch dann sofort, wenn im selben Zeitschritt noch kein neues Bild anfällt.

Simulationszustand: `elapsed`, `running`, `pausedAt`, `targets`, `visitors`, `nextPond`, `nextPeek`, `effects`, `ammo`, `reloadUntil`, `score` und zufällige Spawnparameter. Zeit und Nachladen stehen bei Pause still, und Treffer werden abgewiesen. Das Verbergen der Seite aktiviert die gemeinsame Pause. Ziel-/Effektzustände existieren nur im Arbeitsspeicher. Persistiert werden nur abgeschlossene Ergebnisse `{id, at, score}` und der Rekord. `topFive()` validiert IDs mit Präfix `chicken-`, endliche Zeitstempel und sichere ganzzahlige Punkte einschließlich negativer Ergebnisse, entfernt doppelte IDs und begrenzt auf fünf Einträge. Fehlende Altprofilfelder erhalten 0 beziehungsweise eine leere Liste; andere Lern-/Profildaten bleiben bestehen. Alle Dateien und der Direktstarter sind im PWA-App-Cache enthalten.

Prüfung aus dem Projektordner:

```sh
node tests/chicken-shooter.test.js
node tests/learning-modes.test.js
node tests/frog-punch.test.js
node tests/arcade-extra.test.js
node tests/offline.test.js
```

Der neue Modultest prüft Saison-/Feiertagsgrenzen einschließlich des beweglichen Osterfests, verschiedene Fahrzeuge und Tiefen, vollständige Trefferflächen einschließlich Schleife/Kamm/Schwanz bei Drehung und Spiegelung, begrenzte Zieldichte, stabile Größenänderungen, Treffer/Deckung, Nachladen, Pause, Spielende und ungültige Bestenlisteneinträge. Die Integration prüft Belohnungsverbrauch, Spielabschluss, aktuellen Top-5-Eintrag, Backup-Normalisierung, Teilspielabbruch und Demo-Isolation. DOM-Stand-ins ersetzen keine Prüfung auf einem echten iPhone/iPad; die reale Touch-Bedienung und installierte Offline-PWA sind separat auf dem Zielgerät zu prüfen.

Für die visuelle Kontrolle mit lokalem HTTP-Server öffnet `tests/chicken-preview.html` sechs reproduzierbare Ansichten (vier Jahreszeiten, Halloween und Ostern) und eine eingebettete 390 × 760-Spielansicht. Die Beispielansichten sind eine lokale Testhilfe und werden nicht im PWA-App-Dateisatz vorgehalten. Die neue Gestaltung wurde in Safari breit und in der schmalen eingebetteten Ansicht geprüft; dies ersetzt keinen realen iPhone-Touch- oder Offline-Neuladetest.
