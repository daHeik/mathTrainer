# Recherche: Vier wählbare Layouts für den Taschen-Flipper

Stand: 2026-12-07, Codebasis `15ab57f`. Reine Recherche, am Spiel wurde nichts geändert.

**Belegstufen** (stehen in eckigen Klammern hinter Aussagen):

- **[P]** Primärquelle, gelesen: Quellcode, Herstellerdokument, Entwickler oder Designer in eigenen Worten.
- **[S]** Sekundärquelle: Wikipedia, Fan-Regelblatt, Foren- oder Nacherzählung.
- **[E]** Eigene Einschätzung, Berechnung oder Vorwissen ohne Quellenbeleg.

Aufwände sind grobe Schätzungen [E]: **S** bis ½ Tag, **M** 1–2 Tage, **L** 3–5 Tage, jeweils mit Tests, ohne Doku und ohne Gerätetest.

---

## 1. Ist-Zustand des Taschen-Flippers

### Welt, Kamera, Bildschirm

| Punkt | Ist | Fundstelle |
| --- | --- | --- |
| Welt | 480 × 1510 Einheiten, Abfluss bei y > 1470 | `arcade-extra.js:496`, `:585` |
| Wände | Kugel auf x 28…452, oben y 64, Rückprall 0,84 | `arcade-extra.js:236-240`, `:560` |
| Ausschnitt | Breite 480 fest, Höhe 300…960 je nach Seitenverhältnis | `app.js:5461-5468` |
| Kamera | folgt der Kugel weich, Kugel bleibt zwischen 12 % und 87 % der Höhe | `arcade-extra.js:545-551` |
| Darstellung | Canvas 2D, Bitmap an Gerätepixel angepasst, Spiel startet immersiv | `app.js:5448-5457`, `:2131`, `:6043` |

Folge [E]: Im Hochformat sieht man etwa die halbe Tischhöhe, im flachen Querformat (Höhe 300) nur ein Fünftel.

### Elemente

| Element | Ist | Fundstelle |
| --- | --- | --- |
| 3 Flipperpaare | y 1350 / 824 / 402, Drehpunkt x 106 / 79 / 92, Länge 124 / 108 / 89 | `arcade-extra.js:497` |
| 8 Bumper | (140,1046) (333,1030) (234,951) (128,620) (348,597) (241,540) (179,227) (319,195) | `arcade-extra.js:498` |
| 8 Leitschienen | nur gerade Segmente; die äußeren führen von der Wand zum Flipper-Drehpunkt | `arcade-extra.js:499-500` |
| 4 „Rampen/Röhren“ | Startrampe, Ionenröhre, Sonnenorbit, Hyperraum: geskriptete Bézier-Fahrten ohne Physik, Fangradius 46 | `arcade-extra.js:501-507`, `:555-566` |
| Münzreihe | 8 Münzen bei y 84, durchfliegbar, 3 Farbstufen | `arcade-extra.js:508-523` |
| 3 Lampen | je Bumpergruppe; alle drei öffnen den Hyperraum | `arcade-extra.js:569-571`, `:563`, `:632-634` |

### Physik

- Schwerkraft 700, Maximaltempo 1150, Teilschritte 1/120 s (`arcade-extra.js:560`, `:584`, `:899-900`; Zeitschleife `app.js:67-74`).
- Kollision nur Kreis gegen Strecke oder Punkt (`wallBounce`, `arcade-extra.js:225-235`). Rückprall: Bumper 0,88 plus Stoß, Schienen 0,78, Flipper 0,70.
- Flipper ist ein **fester 200-ms-Impuls** (`arcade-extra.js:539-544`, `:591`, `:880`). Halten, Fangen, Zielen im Stand gibt es nicht. Alle drei Paare einer Seite schlagen gemeinsam.
- Der Abschuss hängt nur von der Kontaktstelle ab: `vy=-935-115*tip`, `vx=±(270-430*tip)`, solange der Kontakt in den ersten 120 ms liegt (`arcade-extra.js:578-581`). Die Drehgeschwindigkeit des Flippers wird nicht simuliert.
- Ball-Save 6 s ab Servieren, danach neu servieren mit Restzeit (`arcade-extra.js:535-537`, `:586`).
- Keine Outlanes, kein Nudge/Tilt, kein Plunger (Start ist eine automatische Fahrt), kein Multiball.
- Unten liegen zwischen den ruhenden Flipperspitzen rechnerisch 36,8 Einheiten bei 36 Einheiten Kollisionsdurchmesser [E]. Eine eigene Kurzsimulation (300 zufällige Starts über den unteren Flippern, keine Eingabe) ließ trotzdem alle Kugeln abfließen, im Median nach 5 s [E].

### Feedback, Punkte, Steuerung

- Bumper blitzen 0,24 s, Münzen 0,35 s mit wachsendem Ring, Kugelspur, eine Textzeile oben für 2 s (`arcade-extra.js:37-38`, `:571`, `:640-641`, `:647-651`, `:655-659`).
- **Kein Ton bei Treffern, keine Vibration.** Ton gibt es nur beim Ballverlust (`app.js:4871`); ein WebAudio-Helfer `tone()` ist vorhanden (`app.js:1930`).
- Punkte: Bumper 20, Röhre 140, Orbit 160, Hyperraum 250, Münzen 25/50/100, lila Reihe +500. Keine Multiplikatoren, kein Endbonus.
- HUD als DOM-Zeile: Zeit, Versuch, Punkte, Rekord (`index.html:586`, `app.js:4841-4845`), Top 5 im Overlay (`app.js:4810-4840`).
- Die drei Hyperraum-Lampen sitzen bei y 1102, der Hyperraum bei y 170: Beim Zielen ist der Lampenstand nicht sichtbar [E].
- Steuerung: Tippen linke/rechte Feldhälfte, zwei Buttons, Pfeiltasten oder A/D (`app.js:5480-5482`, `:5497-5517`).

### Kopplung an Mathe, Technik, Tests

- Einzige Kopplung: Ein verdientes Belohnungsspiel wird beim ersten Tipp verbraucht (`app.js:3380-3388`, `:4862-4868`). **Im Spiel selbst gibt es keine Matheaufgaben.**
- 3 Kugeln, 3 Minuten aktive Zeit (`app.js:48-66`, `:4870-4875`).
- Statische PWA, ES5-Stil, keine Abhängigkeiten, offline über `sw.js:2`. Demo-Start `pinball.html` (`app.js:6838-6839`).
- Persistenz: `reward.bestPinballScore`, `reward.pinballLeaderboard` (`app.js:277-285`, `:539-545`).
- Tests: `tests/arcade-extra.test.js:134-152` (prüft **feste Koordinaten** aller Flipper, eines Bumpers und der Routen), `tests/learning-modes.test.js:2573-2619` (Belohnung, Pause, Rekorde, Demo), `tests/offline.test.js`.
- `GLOSSARY.md` und `docs/adr/` existieren nicht.

---

## 2. Erkenntnisse aus bestehenden Spielen

### 2.1 Pinball Dreams und Nachfolger

**Pinball Dreams** (Digital Illusions, 1992) hat vier thematische Tische: Ignition (Raumfahrt), Steel Wheel (Dampfeisenbahn/Western), Beat Box (Musikbranche), Nightmare (Friedhof) [S: Wikipedia]. Laut dem im GOG-Forum wiedergegebenen Handbuch sind sie nach Schwierigkeit geordnet, Ignition am leichtesten, Nightmare am schwersten [S].

- Die Tische sind höher als der Bildschirm und scrollen mit der Kugel; Auslöser war eine Tischzeichnung, die größer als der Bildschirm war [P: Interview Fredrik Liljegren]. Genau dieses Prinzip nutzt der Taschen-Flipper schon.
- Die Ballphysik galt dem Team als Kern und bekam eine eigene Person; die erste Version war bewusst „eine Ebene, eine Kugel“ [P: Liljegren].
- Elemente wurden auf real Baubares beschränkt [S: Wikipedia].

Regelmuster je Tisch [S: Regelwiedergabe retrogames.biz und GOG-Forum]:

| Tisch | Signatur | Übertragbare Idee |
| --- | --- | --- |
| Ignition | Buchstabenreihen (WARP, FUEL, IGNITION); FUEL + linke Passage = Flug zum nächsten Planeten; Passagen-Leiter verfällt nach 20 s | Sammelreihe → Ortswechsel/Stufe |
| Steel Wheel | Zwei Rampen sammeln Fahrkarten- bzw. Waggonwerte plus Meilen; Tunnel + obere Mulde = Glücksrad | Wert **aufbauen**, dann **kassieren** |
| Beat Box | Tourneestufen Europa → USA → Welt, Chartplatz hochklettern bis Nr. 1 | Sichtbare Karriereleiter |
| Nightmare | Beide Rampen füllen Uhrziffern bis „Midnight“-Modus; beide Rampen binnen 8 s = Bonus; Ball-Lock mit Zusatzkugel und 7-s-Super-Jackpot | Uhr als Fortschritt, Kombo mit Zeitfenster |

**Pinball Fantasies** (1992): Party Land (Buchstaben PARTY/CRAZY starten ein Ereignis), Speed Devils (Autorennen, überholen, zwei Spezialrampen), Billion Dollar Gameshow (Preise über Rampenkombinationen), Stones 'n' Bones (Zielbank schaltet acht steigende Modi). Jeder Tisch hat eine Rampe, die Treffer **zählt** und in den Bonus überträgt [S: Wikipedia].

**Pinball Illusions** (1995): erstmals Multiball in der Reihe, wählbar 3 oder 5 Kugeln, einstellbare Tischneigung und Tilt-Empfindlichkeit, Gesamtansicht des Tisches, animiertes LED-artiges Display [S: Wikipedia].

### 2.2 3D Pinball Space Cadet (Dekompilat)

Aus dem Quellcode [P, mit dem Vorbehalt, dass es eine Rekonstruktion ist]:

- Adaptive Teilschritte: Pro Schritt bewegt sich die Kugel höchstens um den halben Radius, Maximaltempo = Radius × 200 (`pb.cpp`).
- Festhängende Kugeln werden erkannt und befreit (`pb.cpp`, `control::UnstuckBall`).
- Ball-Save ist ein **sichtbarer Blocker** mit Lampe: erst Dauerlicht, in der Verlängerungszeit blinkend (`control.cpp`, `DrainBallBlockerControl`).
- Nudge: kleiner Impuls auf freie Kugeln **und das Bild ruckt mit**, nach 0,4 s Gegenimpuls; erst Warntext, dann Tilt (`nudge.cpp`, `pb.cpp`).
- Zwei getrennte Textfelder für Treffermeldung und Missionsauftrag; neun Ränge und Missionen mit Treibstoffbalken als Zeitanzeige (`control.cpp`).
- Drei Bälle, Multiplikatoren, aufbauender Jackpot (`TPinballTable.cpp`). Außerdem gibt es einen „easy mode“ mit Dauer-Blocker (`control.cpp`).

### 2.3 Moderne digitale Flipper

- **Zaccaria Pinball:** wählbare Arcade- oder Simulationsphysik, eigene Presets (Flipperstärke, Elastizität, Bumperkraft), mehrere Kameraansichten, Story-Modus mit Aufgaben je Tisch [P: Steam-Seite des Herstellers].
- **Pinball FX:** wirbt mit „Pro Physics“ und hochwertiger Darstellung [P: PlayStation-Store]. Details zu Hilfen, Kamera und Herausforderungen konnte ich nicht aus lesbaren Herstellerseiten belegen.

### 2.4 Reale Tische

- Standardelemente: Bumper, Slingshots über den untersten Flippern, Inlanes (zurück zum Flipper) und Outlanes (Abfluss), stehende und versenkbare Targets, Rampen, Mulden mit Auswurf [S: Wikipedia „Pinball“].
- **Ball-Save:** In einem Stern-Handbuch Standard 5 s, einstellbar 1–15 s oder aus; Tilt-Warnungen Standard 2, 3 Kugeln [P: Stern, Indiana Jones Manual]. Medieval Madness hat laut Fan-Regelblatt ca. 5 s, gerechnet ab Verlassen der Bumper [S].
- **Skill Shot:** The Mandalorian: wandernde Lichter, die angeschossene Bahn muss leuchten [P: Stern Rule Guide]. Medieval Madness: blinkender Rollover [S].
- **Lichter als Anleitung:** Der Mandalorian-Guide beschreibt Aufträge durch Farbe und Blinken („flashing yellow shots“, hellblaue Orbits) und baut auf drei klar getrennten Zielzweigen mit großem Finale auf [P].
- **Spektakel-Ziel:** Medieval Madness: Zugbrücke runterschießen, Tor öffnen, Burg zerstören, sichtbare Stufen an einem Objekt [S: Regelblatt B. Kerins].
- **HEAL/Rettung:** verdienbare Rückgabe einer Outlane-Kugel [P: Stern Mandalorian].

### 2.5 Design-Aussagen

- Pat Lawlor: Mittlere Schüsse sind für Anfänger leichter, sehr schnelle Tische schwer für Neulinge; zu bedenken ist, was ein Fehlschuss kostet; Features sollen aus dem Thema kommen. Ein reagierender Charakter auf dem Tisch (FunHouse) band Spieler besonders [P: Interview bei Game Developer].
- Ernest Adams (Kolumne eines Spieldesigners, nicht Flipperbauer): Physik hat Vorrang, Ruckler zerstören das Timing; Kamera ruhig halten, möglichst viel Tisch zeigen, mitfahrende Kamera wird bei Multiball schwierig; Lampen sollen wie Lampen leuchten; mechanisch klingende Töne, Fanfaren selten; Endlosschleifen erkennen; Nudge anbieten; Teleport und Schwerkrafttricks sparsam [P].
- Stern (Marketingleitung): Eine Partie soll ein paar Minuten dauern, für Neulinge zugänglich, für Könner fordernd [P: Game Informer].

### 2.6 Spielgefühl und Physik

- **Visual Pinball** rechnet Physik mit 1000 Hz (`physconst.h`), simuliert den Flipper als rotierenden Körper mit Trägheit (`hitflipper.cpp`), Nudge als kurzen Stoß mit 90 ms Sperre (`KeyboardNudge.cpp`) und Tilt als gedämpftes Pendel (`PlumbHandler.cpp`) [P].
- Gemessen an einem echten Gerät (Kommentar in `hitflipper.cpp`): Flipper hoch in ca. 19–24 ms, zurück ca. 89 ms [P]. Der Taschen-Flipper braucht 48 ms hoch und 105 ms zurück.
- Halten, Fangen („trap“), Live- und Drop-Catch sind Kerntechniken des Flipperns und setzen einen haltbaren Flipper voraus [S/E].
- `navigator.vibrate` ist laut MDN nur eingeschränkt verfügbar [P]; dass iOS Safari es nicht unterstützt, ist Vorwissen [E].

---

## 3. Was passt zum mathTrainer?

### Übernehmen

| Prio | Idee | Warum es passt | Aufwand |
| --- | --- | --- | --- |
| 1 | Flipper halten, solange gedrückt | Größter Gewinn im Spielgefühl; Kinder können Kugel fangen und in Ruhe zielen. Braucht Loslass-Ereignisse (fehlen am Spielfeld) und eine Regel, wann der Kick wirkt (nur Aufwärtsbewegung) | M |
| 1 | Töne für Bumper, Ziel, Rampe, Jackpot | `tone()` und Ton-Einstellung sind da | S |
| 1 | Ball-Save-Lampe (an, dann blinkend) | Vorbild Space Cadet; die 6 s sind heute unsichtbar | S |
| 1 | Lampen am Ziel statt weit entfernt; nächstes Ziel blinkt | Kinder brauchen „schieß dorthin“ ohne Lesen | S |
| 1 | Punkte-Popup am Trefferort, große Meldung bei Jackpot, Hochzählen im HUD | Passt zu Canvas; bei `prefers-reduced-motion` reduzieren | S |
| 2 | Targets, Drop-Target-Bank, Rollover, Mulde | Basis für Aufträge und Mathe | M |
| 2 | Pro Tisch ein klarer Auftrag mit 3–5 Stufen und Finale | Dreams/Medieval-Muster, passt in 3 Minuten | je Tisch M |
| 2 | Skill Shot beim Start | Kurzer Erfolg zu Beginn jeder Kugel | S–M |
| 2 | Rettung gegen Festhängen | Pflicht, sobald es Mulden und Kurven gibt | S |
| 2 | Kombo „beide Rampen in 8 s“ | Einfach, motiviert | S |
| 3 | Zwei-Kugel-Multiball | Höhepunkt, aber Kamera und Übersicht leiden | L |
| 3 | Slingshots, Outlanes mit verdienbarem Kickback | Mehr echtes Flippergefühl, aber härter; nur mit Rettung | M |

### Eher nicht

| Idee | Grund |
| --- | --- |
| Tilt mit Ballverlust | Für Kinder frustrierend, auf Touch ohne gute Geste. Allenfalls später sanfter Nudge ohne Strafe |
| Millionen-Punktestände | Kleine, nachrechenbare Zahlen passen besser zum Lernkontext; Multiplikatoren ×2/×3 reichen |
| Verschachtelte Regeln (Wizard-Modes, 20 Lampenreihen) | Nicht in 3 Minuten und auf Handybreite erfassbar |
| 3D, geneigte Kamera, Videos, Backglass | Passt weder zu Canvas 2D noch zur Bildschirmgröße |
| Echte Physik-Simulation wie Visual Pinball | Aufwand ohne passenden Nutzen |
| Matheaufgabe, die die laufende Kugel unterbricht oder bestraft | Kippt die Belohnung in eine zweite Prüfung |

### Matheanbindung: Leitplanken [E]

1. Optional und abschaltbar; Flippern bleibt ohne Rechnen spielbar.
2. Aufgabe steht ruhig da (HUD oder Spielfeld), ohne Zeitdruck, große Zahlen, `·` und `:`.
3. Richtig = Bonus (Punkte, Ball-Save, Multiplikator); falsch = nichts passiert, Lösung kurz zeigen.
4. Nur Reihen/Modi aus dem Lernplan des Profils (`enabledTables`, `allowedModes`).
5. Zufällige Kugeltreffer schreiben **nicht** in den Spaced-Repetition-Lernstand, sonst wird er verfälscht.

### Was die Engine heute nicht kann

| Fähigkeit | Heute | Weg | Aufwand |
| --- | --- | --- | --- |
| Layout als Daten | Konstanten und Zeichencode fest für einen Tisch (`arcade-extra.js:495-661`) | Tischobjekt, siehe Abschnitt 5 | M |
| Flipper halten / rotierende Flipperphysik | Impuls | Zustand „gedrückt“, Winkel integrieren | M |
| Gebogene Wände | nur Strecken | Kurven in Segmente zerlegen; `wallBounce` reicht, bei 9,6 Einheiten je Teilschritt gegen Radius 15 kein Durchtunneln [E] | S |
| Rampen | nur geskriptete Fahrten | Fahrten weiterverwenden; echte befahrbare Rampen nicht nötig | S |
| Ebenen (übereinander) | keine; „Decks“ sind nur Höhenbereiche | Verzichten, Fahrten wirken schon wie Überführungen | – |
| Targets, Rollover, Spinner, Mulde | fehlen | Trefferereignisse + Zustand | M |
| Bewegte Hindernisse | im Flipper nein; Golf hat eine Mühle (`millBar`) | übernehmen | S |
| Kraftfelder (Strömung) | nein | Beschleunigung in Rechtecken | S |
| Multiball | `s.ball` ist ein Einzelobjekt | Array, Fahrt je Kugel, Kugel-Kugel-Stoß, Kameraregel | L |
| Nudge | nein | Geschwindigkeitsimpuls + Bildruck | S |

---

## 4. Vier Layouts

Eigene Themen und Namen, keine Grafiken oder Bezeichnungen aus den untersuchten Spielen. Koordinaten wie im Spiel: x 28…452, y 64 oben, nach unten wachsend. Alle Positionen sind **Startwerte** [E] und müssen per Simulation und Probespiel abgestimmt werden. Richtwert: Ein Flipperschlag trägt die Kugel etwa 620–790 Einheiten hoch.

| | 1 Orbit-Express | 2 Jahrmarkt | 3 Uhrturm | 4 Tiefsee |
| --- | --- | --- | --- | --- |
| Charakter | lange Reise nach oben | kompakt, klassisch, direkt | Kombos und Countdown | Strömung und Multiball |
| Höhe | 1510 | 800 | 1510 | 1100 |
| Schwierigkeit | leicht | leicht–mittel | mittel–schwer | mittel |
| Aufwand (nach Fundament) | S | M | M–L | L |

### 4.1 „Orbit-Express“ (Bestand, aufgewertet)

```
y   64 +------------------------------+
    84 | $  $  $  $  $  $  $  $  Münzen
   200 |  Hyperraum▲  (o)      (o)    |
   402 |   \___  ___/    Flipper 3    |
   600 | Orbit▲ (o)  (o)  (o)         |
   824 |  \____    ____/ Flipper 2  R |
  1000 |       (o)  (o)      (o)  ▲Röhre
  1102 |           * * *  Lampen      |
  1240 | ▲Start                       |
  1350 |   \______  ______/ Flipper 1 |
  1470 +------------  ----------------+
```

- **Elemente:** unverändert (Abschnitt 1). Neu: Lampenspiegel neben dem Hyperraum (x 190/240/290, y 215), Ball-Save-Lampe (240,1420), drei Planetenschilder an den Decks (y 1250/752/327, dort schon gemalt).
- **Signatur:** Aufstieg über drei Flipperpaare; oben Hyperraum = „nächster Planet“, jeder Planet erhöht den Multiplikator (max. ×3).
- **Lichter/Ziele:** 3 Bumperfarben → Hyperraum; Münzfarben wie bisher.
- **Mathe:** „Funkspruch“ im HUD, z. B. `3 · 4`; Münzen tragen Ergebnisse, die richtige Münze gibt Ball-Save. Falsche zählen normal.
- **Neu nötig:** nur Feedback-Bausteine. Bestehende Tests bleiben gültig.

### 4.2 „Jahrmarkt“ (ein Bildschirm, klassischer Tisch)

```
y   64 +---____________________---+
   130 |  /     [1]  [2]  [3]    \    |  Rollover x 170/240/310
   200 | (Losbude)  (o)    (o)        |  Mulde (80,210), Bumper (170,200) (310,200)
   250 |              (o)             |  Bumper (240,250)
   330 |                         ‡    |  Spinner "Riesenrad" (410,330)
   390 |      [12]   [15]   [18]      |  Dosen-Targets x 150/240/330
   545 | |  \                  /  |   |  Inlane-Führungen
   620 | |   \ <Sling    Sling>/  |   |  (115,600)-(150,650), gespiegelt
   690 |       \_____    _____/       |  Flipper x 106, Länge 124
   780 +-------------  ---------------+
```

- **Signatur:** „Dosenwerfen“: drei versenkbare Targets. Alle um = neue Bank, dritte Bank = Hauptgewinn.
- **Lichter/Ziele:** Rollover 1-2-3 → Bumper doppelt; Spinner füllt Riesenrad-Lämpchen; volles Rad → Losbude gibt Zufallspreis. Linke Outlane mit verdienbarem Rückwurf (erst spät aktivieren).
- **Mathe:** Beste Passung. Über den Dosen steht `3 · 5`, die Dosen zeigen 12 / 15 / 18. Richtige Dose: doppelte Punkte und Licht; falsche fällt ohne Bonus.
- **Besonders:** Im Hochformat ganz oder fast ganz sichtbar, kein Kamerasprung; bei kleinerem Ausschnitt greift die vorhandene Kamera.
- **Neu nötig:** Drop-Targets, Rollover, Spinner, Mulde, Slingshots, Kurvensegmente, variable Tischhöhe.

### 4.3 „Uhrturm um Mitternacht“ (freundlicher Spuk)

```
y   64 +---------[ GLOCKE ]-----------+  Standup (240,110)
   200 |    (o)               (o)     |  Fledermaus-Bumper (150,200) (330,200)
   402 |   \___  ___/   obere Flipper |
   550 |         . XII .              |
   640 |   ▲    IX  /  III     ▲      |  Zifferblatt (240,640), Zeiger r=70 dreht
   730 |   |     . VI .        |      |
   850 |   |              ____/       |  einzelner Seitenflipper, Dreh (401,850)
  1000 |  ▲L Westtreppe   Osttreppe▲R |  Rampen-Einfahrten (110,1000) (370,1000)
  1120 |        (o)  (o)              |
  1350 |   \______  ______/           |
  1470 +------------  ----------------+
```

- **Signatur:** Jede Treppe (Fahrt) stellt die Uhr eine Stunde weiter; abwechselnd links/rechts binnen 8 s zählt doppelt. Bei XII 30 s „Geisterstunde“: Rampen ×3, Glocke = Jackpot, Licht wird nachtblau.
- **Lichter/Ziele:** 12 Lampen am Zifferblatt als großer, jederzeit lesbarer Fortschritt; freundlicher Geist reagiert auf Treffer (Lawlor-Idee eines Charakters).
- **Mathe:** „Reihen läuten“: Die Stunden zeigen die Vielfachen der Übungsreihe (4, 8, 12 …). Jede Treppe leuchtet das nächste; vor dem Aufleuchten steht kurz `5 · 4 = ?`. Reines Mitlesen, kein Fehler möglich.
- **Neu nötig:** einzelner (asymmetrischer) Flipper, bewegter Zeiger, Standup-Target, Zeitmodus mit Balken, Kombo.

### 4.4 „Tiefsee-Station“

```
y   64 +------_______________---------+
   170 |  ~Koralle~   (MUSCHEL)       |  Mulde/Lock (240,170)
   330 |      >>> Strömung >>>        |  Rechteck x 150..330, y 300..360
   500 |   \___  ___/   obere Flipper |  x 92, Länge 89
   600 | ^ |       (Q)       (Q)      |  Quallen-Bumper, pendeln (170,650) (330,620)
   700 | ^ |  Aufstrom     [P][E][R]  |  Targets x 420, y 690/730/770
   820 | ^ |                          |  Strömung x 28..110, y 520..820
   960 |   \______  ______/           |  x 106, Länge 124
  1060 +------------  ----------------+
```

- **Signatur:** Zwei Perlen in der Muschel versenken → **Zwei-Kugel-Multiball**; beide Kugeln in der Muschel = Schatz-Jackpot. Aufstrom links trägt die Kugel sichtbar (Blasen) nach oben.
- **Lichter/Ziele:** P-E-R-L-E-Targets öffnen die Muschel; Muschel öffnet/schließt sichtbar in Stufen.
- **Mathe:** Perle 1 zeigt einen Faktor, Perle 2 den zweiten, Jackpot = Produkt · 10, angezeigt als Rechnung `6 · 7 = 42 → 420`.
- **Neu nötig:** Kraftfelder, Lock, Multiball samt Kameraregel (z. B. folge der tieferen Kugel), bewegte Bumper, Kurven. Fallback ohne Multiball: Muschel gibt den Jackpot direkt.

---

## 5. Umsetzung

### Reihenfolge

| Schritt | Inhalt | Aufwand |
| --- | --- | --- |
| 1 | Bestehenden Tisch ohne Verhaltensänderung in ein Datenobjekt überführen; alte Tests müssen unverändert grün sein | M |
| 2 | Gemeinsames Feedback (Ton, Popups, Ball-Save-Lampe) und Flipper-Halten | M |
| 3 | Auswahl, Rekorde je Tisch, Persistenz, Demo-Parameter | M |
| 4 | Bausteine Targets/Rollover/Mulde/Kurven, dann **Jahrmarkt** | M–L |
| 5 | **Uhrturm** (bewegter Zeiger, Zeitmodus) | M–L |
| 6 | Multiball, dann **Tiefsee** | L |
| 7 | Matheanbindung je Tisch (nach Entscheidung auch früher, zuerst Jahrmarkt) | M |

Gesamt grob 12–18 Arbeitstage [E].

### Modell „Layout als Daten“

Z. B. in neuer Datei `pinball-tables.js` im vorhandenen ES5-Stil:

```js
{
  id: 'fair', name: 'Jahrmarkt', level: 'leicht',
  height: 800, drain: 780, spawn: [127, 600],
  flippers: [{y: 690, x: 106, len: 124, sides: ['left', 'right']}],
  walls: [[28,545,106,690] /* ... */],
  bumpers: [{x: 170, y: 200}],
  targets: [{id: 'can1', type: 'drop', bank: 'cans', seg: [125,390,175,390], points: 50}],
  rides: [{id: 'tube', points: [], time: 1, exit: [0,0], award: 140, needs: null}],
  fields: [], theme: {colors: {}, drawBackground: function(c, s){}},
  rules: {init: function(s){}, onHit: function(s, event){}, update: function(s, dt){}}
}
```

- Engine kennt nur Elementtypen und meldet Ereignisse (`bumper`, `targetDown`, `bankClear`, `rideDone`, `sink`); Missionen und Mathe stehen in `rules`.
- Kollision und Zeichnung lesen dieselben Daten (so macht es Golf schon, `arcade-extra.js:242`).
- Tests je Tisch: Elemente erreichbar, keine Kugel bleibt in N Zufallssimulationen hängen, Abfluss ohne Eingabe, Auftrag abschließbar.

### Auswahl und Speicherung

- Im Start-Overlay vier große Karten (Name, Mini-Vorschau aus den Daten, Schwierigkeit, eigener Rekord). Die Belohnung wird weiterhin erst beim ersten Tipp **ins Spielfeld** verbraucht; die Kartenwahl darf `begin()` nicht auslösen.
- `reward.pinballTable` (zuletzt gewählt) und `reward.pinballBests = {orbit: …, fair: …}`; der alte `bestPinballScore` und die bestehende Top 5 wandern zum Orbit-Express. Normalisierung und Backup-Import ergänzen (`app.js:539-545`).
- Demo: `index.html?demo=pinball&table=fair` (die Regex `app.js:6838` lässt weitere Parameter zu).
- Neue Datei in `index.html` und `sw.js` eintragen, Cache-Version erhöhen; README und HTML-Anleitung nach `AGENTS.md` nachziehen.

### Entschieden am 2026-12-07

- Der bestehende Tisch zählt als einer der vier (Frage 1).
- Keine Matheaufgaben im Spiel (Frage 2). Alle „Mathe“-Punkte in den Abschnitten 3–5 entfallen.
- Vorerst nur eine Kugel (Frage 5). Tiefsee nutzt den Fallback: Die Muschel gibt den Jackpot direkt.
- Schritt 1 ist umgesetzt: `pinTables.orbit` in `arcade-extra.js`.
- Nach dem Probespiel: Jahrmarkt auf 1250 Einheiten mit zweitem Flipperpaar, zwei zuführenden Bahnen und Rettungspfosten umgebaut; die Skizze 4.2 ist überholt.
- Nach dem Probespiel: Schussrichtung der Flipper war gegenüber echten Flippern vertauscht und ist korrigiert; Abschnitt 1 nennt die alte Formel.
- Schritt 5 und 6 sind ohne Multiball umgesetzt: `pinTables.clock` und `pinTables.deep`. Die Umsetzung weicht in Positionen und Details von den Skizzen ab (u. a. kein Zeiger als Hindernis, Blasen statt Targets); maßgeblich sind Code und README.
- Schritt 3 und 4 sind umgesetzt: Auswahl, Rekorde je Tisch (Frage 6: je Tisch) und `pinTables.fair`; ohne Outlanes (Frage 9 offen).
- Aus Schritt 2 sind umgesetzt: Flipper halten (Frage 4: ja), Töne, Ball-Save-Lampe. Offen: Punkte-Popups und Lampen am Ziel. Abschnitt 1 beschreibt den Stand davor.

### Offene Entscheidungen

1. Zählt der bestehende Tisch als eines der vier (Empfehlung: ja) oder vier neue?
2. Mathe im Spiel: gar nicht, optionaler Bonus (Empfehlung) oder fester Bestandteil? Pro Profil im Elternbereich schaltbar?
3. Alle vier sofort wählbar oder durch Lernfortschritt freischalten?
4. Flipper halten einführen, auch wenn sich das Gefühl des heutigen Tisches ändert (Empfehlung: ja)?
5. Multiball gewünscht, trotz L-Aufwand und scrollender Kamera?
6. Rekorde und Top 5 je Tisch (Empfehlung) oder gemeinsam?
7. Bleiben 3 Minuten / 3 Kugeln, oder darf ein Modus am Ende zu Ende gespielt werden?
8. Welche Geräte und Ausrichtung sind maßgeblich (iPhone hoch, iPad quer)?
9. Outlanes (härter, „echter“) oder wie heute nur der Mittelabfluss?

### Nicht belegt

- Original-Handbuch von Pinball Dreams nicht direkt gelesen; Regeln stammen aus Fan-Wiedergaben. Das Lemon-Amiga-Interview mit Andreas Axelsson war gesperrt (403).
- IPDB war nicht abrufbar (403), es stützt sich keine Aussage darauf.
- Kein Williams-Originalhandbuch gelesen; Medieval Madness nur über ein Fan-Regelblatt.
- Kaum Fachliteratur von Flipper-Tischbauern gelesen (nur das Lawlor-Interview).
- Aussehen und Verhalten der Punkteanzeige in Pinball Dreams/Fantasies nicht belegt.
- Pinball FX: keine Details zu Spielhilfen.
- Keine der Ideen wurde im Spiel oder auf iPhone/iPad ausprobiert.

---

## 6. Quellen

Alle abgerufen am 2026-12-07.

**Pinball Dreams und Nachfolger**
- [S] https://en.wikipedia.org/wiki/Pinball_Dreams
- [S] https://en.wikipedia.org/wiki/Pinball_Fantasies
- [S] https://en.wikipedia.org/wiki/Pinball_Illusions
- [P] https://spillhistorie.no/2025/07/24/fredrik-liljegren-on-the-creation-of-pinball-dreams/
- [S] https://retrogames.biz/games/amiga/pinball-dreams
- [S] https://www.gog.com/forum/pinball_gold_pack/pinball_dreams_manual

**Space Cadet (Dekompilat)**
- [P] https://github.com/k4zmu2a/SpaceCadetPinball (Dateien `pb.cpp`, `nudge.cpp`, `control.cpp`, `TPinballTable.cpp` unter `SpaceCadetPinball/`)

**Visual Pinball**
- [P] https://github.com/vpinball/vpinball/blob/master/src/physics/physconst.h
- [P] https://github.com/vpinball/vpinball/blob/master/src/physics/hitflipper.cpp
- [P] https://github.com/vpinball/vpinball/blob/master/src/physics/cabinet/KeyboardNudge.cpp
- [P] https://github.com/vpinball/vpinball/blob/master/src/physics/cabinet/PlumbHandler.cpp

**Reale Tische**
- [P] https://sternpinball.com/wp-content/uploads/2018/11/Stern_Indiana_Jones_Manual.pdf
- [P] https://sternpinball.com/wp-content/uploads/2021/07/Mando-Rule-Sheet.pdf
- [S] https://www.bmigaming.com/Games/Rulesheets/medieval_madness.txt
- [S] https://en.wikipedia.org/wiki/Pinball

**Design und moderne Spiele**
- [P] https://www.gamedeveloper.com/game-platforms/interview-lawlor-on-modern-pinball-market-small-team-creativity
- [P] https://www.gamedeveloper.com/design/designer-s-notebook-the-unique-design-challenge-of-pinball-simulations
- [P] https://gameinformer.com/b/features/archive/2014/08/01/behind-the-wizardry-our-interview-with-stern-pinball
- [P] https://store.steampowered.com/app/444930/Zaccaria_Pinball
- [P] https://store.playstation.com/en-us/concept/10005308
- [P] https://developer.mozilla.org/en-US/docs/Web/API/Navigator/vibrate
