# Tierrennen 4M3 · 3D-Ansicht

Das Tierrennen läuft standardmäßig als echte 3D-Szene (three.js). Die bisherige gezeichnete Ansicht (`tier-scene.js`) bleibt erhalten:

- **Einstellungen → „Einfache Grafik (für ältere Handys)“** schaltet auf die gezeichnete Ansicht um (gespeichert unter `rennen4m3:tierrennen:simple`).
- Bis die 3D-Dateien geladen sind, ohne WebGL und in der Offline-Datei (`download/tierrennen.html`) zeichnet ebenfalls die gezeichnete Ansicht.

Regeln, Strecken, Hindernisse und Online-Daten sind unverändert. `tier3d.min.js` liest denselben Spielzustand wie `tier-scene.js` und hat dieselbe Schnittstelle: `draw(g, frame, steer, id, rivals)` und `draw.preview(id, canvas)`.

## Was geladen wird

Nichts davon blockiert den Seitenaufruf. `tier-app.js` lädt das Modul nach dem Start und wechselt erst, wenn das gewählte Tier da ist.

| Datei | Inhalt | Größe |
|---|---|---|
| `tier3d.min.js` | three.js r187 + Szene, verkleinert | ≈690 KB (≈180 KB gzip) |
| `umgebung.glb` | 26 Waldteile (Bäume, Büsche, Steine, Schilf, Floß, Fähre, Stern, Nuss …), Vertex-Farben | ≈120 KB |
| `tiere/<tier>.glb` | Tier mit Skelett und Animationen, WebP-Fell, Meshopt | je ≈125–165 KB |

Tiere werden erst geladen, wenn sie im Rennen vorkommen (Adler nur auf der Adler-Strecke, Eichhörnchen nur im Herbstwald). Höchstens 1,5-fache Pixeldichte, ein Licht mit Schatten nahe der Kamera. Die Waldteile sind in Abschnitte zu 40 Einheiten geteilt; gezeichnet werden nur die Abschnitte um das eigene Tier.

## Abbildung der Spielwerte

- Spielkoordinaten `(x, z)` aus `TierRace.track()` werden als three.js `(x, y, -z)` gezeichnet, damit links und rechts wie in 2D bleiben.
- Die Kamera folgt leicht seitlich 5,3 Einheiten hinter dem Tier auf Höhe 2,55. In niedrigen Querformaten neigt sie sich etwas stärker nach unten, damit die Pfoten über der Touchsteuerung sichtbar bleiben.
- Die sieben Renntiere haben artspezifische Hüftbreiten. Bei neuen Exporten die Modellversion in `want()` sowie die Versionen von Modul und `tier-app.js` erhöhen. Stand, Lauf und Sprung aus der Rennkamera und in der Auswahl prüfen.
- Animationen: `Laufen`/`Rennen` folgen `g.stride` (Beine passen zum Weg), `Springen` folgt `g.jumpTime`, `Schwimmen` bei der Rettung aus dem Wasser, `Schuetteln` nach einem Nusstreffer, `Idle` im Stand. Adler: `Tragen`/`Fliegen`, Eichhörnchen: `Sitzen`/`Werfen`.

## Rückansicht und Wasserkontakt

Die Schrittfolge folgt `stride`. Das Eichhörnchen sitzt im Profil auf einem animierten Fellpunkt. Die Nuss startet an seiner Pfote. Bei einem Wasserkontakt bestimmen die Rennuhr und die Gewässergrenzen die Tropfen und Wellen. Bei reduzierter Bewegung bleiben nur Wellen sichtbar.

Floß und Tier verwenden `raftPose` für Breite, Tiefe, Position und Höhe. Beim Rückweg richtet `plantFeet` die animierten Pfoten am bewegten Rand aus. `clearWater` hält das schwimmende Tier vom Holz frei. Beide betreffen nur die Darstellung. Beim Test der sieben Tiere erfolgreiche Sprünge, knappe und deutliche Fehlsprünge, Rückweg zum Ufer und zu beiden bewegten Ausgangsflößen prüfen. Beim Greifen müssen zuerst die Vorderpfoten und beim Drehen alle Pfoten auf Deckhöhe sein.

## Ändern und neu bauen

Quelltext steht in `quelle/tier3d.js`. Nach einer Änderung:

```sh
sh rennen-und-springen/3d/quelle/bauen.sh
```

Danach in `tier-app.js` die Versionsnummer an `tier3d.min.js?v=` erhöhen.

Die Modelle kommen aus dem privaten Repo `4m3projects/3d4m3` (`tierrennen/`). Neu verkleinern mit `quelle/modelle-verkleinern.mjs` (Aufruf steht oben in der Datei).
