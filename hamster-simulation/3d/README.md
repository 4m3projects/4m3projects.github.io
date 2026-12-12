# Hamsterheim 4M3 · 3D-Ansicht

Die Schaltfläche **3D** im eingerichteten Gehege zeigt eine echte 3D-Szene (three.js) mit dem animierten Hamster. **2D** bleibt die gezeichnete Draufsicht. Ohne WebGL zeigt **3D** wie bisher die gezeichnete Schrägansicht.

## Was geladen wird

Nichts davon lädt beim normalen Seitenaufruf. `habitat.js` holt die Dateien erst, wenn jemand das eingerichtete Gehege in 3D ansieht.

| Datei | Inhalt | Größe |
|---|---|---|
| `gehege3d.min.js` | three.js r187 + Szene + Einrichtung, verkleinert | 700 KB (≈185 KB gzip) |
| `hamster.glb` | Hamster mit Skelett und 9 Animationen, quantisiert | 515 KB |
| `fell/<art>.webp` | Fell für `gold`, `dsungare`, `robo` (512 × 512) | je ≈27 KB |

Das Bild läuft mit höchstens 1,5-facher Pixeldichte, einem Licht mit Schatten und hält an, wenn das Gehege zu ist oder 2D gewählt ist.

## Maßstab

Alles ist in Zentimetern, so wie im Spielstand. Die Einrichtung entsteht im Browser aus Grundformen (`quelle/objekte.js`). Daher gibt es keine Modelldateien dafür, und jede Größe aus dem Laden wird genau so gebaut.

| Ding | Maße im Spiel |
|---|---|
| Hamster | Goldhamster 16 cm, Dsungare 9 cm, Roborowski 6,5 cm (Nase bis Schwanz) |
| Laufrad | Innendurchmesser aus dem Kauf (`state.diameter`, 20 bis 32 cm), Lauffläche ≈ ⅓ davon (7 bis 12 cm), geschlossene Rückwand, Standfuß |
| Sandbad | Innenmaß und Sandtiefe aus `sandOptions`, Sandzone füllt die ganze Reihe |
| Mehrkammernhaus | 32 × 22 × 14 cm (Goldhamster) oder 24 × 18 × 11 cm, Bogentür vorn und Dachluke |
| Weitere | Keramikversteck, Korkgang mit Ebene, Keramik- und Schieferplatte, Buddelbox mit Scheibe, Haselzweig, Wassernapf (auch auf dem Hausdach) |

Das Mehrkammernhaus steht auf Stützen unter der Einstreu. Nur das bündige Dach mit der Luke und ggf. der Napf bleiben sichtbar. Die Sandbäder und Buddelbox liegen eingelassen, die Platten fast bündig. Das Laufrad steht frei auf einer tieferen Fläche, wenn es nach oben Platz braucht. Die Keramikverstecke stehen als niedrige Deckung auf der Einstreu.

## Verhalten

Die Wege des Hamsters bestimmt weiter `habitat.js` (gilt für 2D und 3D). Neu dort: Zwischen den Wegpunkten läuft der Hamster ins Laufrad (`enter` → `wheel` → `leave`) und ins Sandbad (`enter` → `sand` → `leave`). „Haus beobachten“ holt ihn vorher heraus. Die 3D-Szene liest den Zustand über `snapshot()` und wählt die Animation: Laufen/Rennen beim Gehen, Springen beim Ein- und Aussteigen, Rennen mit drehendem Rad, im Sand scharren, auf beide Seiten rollen, Vorder- und Hinterpfoten bewegen und wieder aufstehen, beim Warten Idle, Männchen oder Putzen.

In WebGL sitzen zwei Steuerkreuze am Bildrand: links den Bildausschnitt verschieben, rechts drehen (15° je Klick) und mit + / − zoomen. ⤢ passt das ganze Gehege ein. Das linke ✥ schaltet Einfinger-Ziehen von Drehen auf Verschieben um; mit zwei Fingern gehen Verschieben und Zoomen zugleich. Am Rechner verschieben rechte Maustaste oder Pfeiltasten im fokussierten 3D-Bild; + und − zoomen, [ und ] drehen, das Mausrad zoomt zur Zeigerposition. Antippen des Hauses schickt den Hamster hinein. Im flachen Querformat steht der kurze Status neben den Ansichtstasten statt in einer eigenen Seitenspalte.

## Ändern und neu bauen

Quelltext steht in `quelle/`. Nach einer Änderung:

```sh
sh hamster-simulation/3d/quelle/bauen.sh
```

Danach in `habitat.js` die Versionsnummer an `gehege3d.min.js?v=` erhöhen.

Der Hamster kommt aus dem privaten Repo `4m3projects/3d4m3` (`hamster/`). Neu verkleinern mit `quelle/modell-verkleinern.mjs` und `quelle/felle-verkleinern.mjs` (Aufruf steht jeweils oben in der Datei).
