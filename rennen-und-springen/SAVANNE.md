# Savanne im Tierrennen

Die afrikanische Savanne folgt auf den Eichhörnchenwald. Die Strecken werden
nacheinander freigeschaltet. Die Tiere haben dieselbe Renngeschwindigkeit
und Sprungweite; nur Aussehen und Bewegungen unterscheiden sich.

| Strecke | Im Spiel | Tiere ab dieser Strecke |
| --- | --- | --- |
| 10 · Akazienpfad | Ruhiger Einstieg: breite Kurven, Akazien, Gräser und Sterne, keine Hindernisse. | Springhase, Schakal |
| 11 · Wasserloch | Trockene Spur auf wechselnden Seiten dreier Wasserlöcher, mit Palmen am Ufer. | Warzenschwein |
| 12 · Krokodilfurt | Vom markierten Ufer über die schmale Furt springen, wenn die Spur frei ist. Ein quer schwimmendes Krokodil kündigt sich mit seiner Spur im Wasser an. Bei einem Fehlversuch paddelt das Tier zurück. | Zebra, Leopard |
| 13 · Nilpferdinseln | Drei schlankere Nilpferde schwimmen auf parallelen Bahnen quer durch den schmaleren Fluss. Beim Sprungsignal auf den nächsten Rücken und zuletzt ans Ufer springen. Bei einem Fehlversuch geht es zur letzten sicheren Stelle. | Löwe, Löwin |

Die Tierauswahl zeigt nur Tiere der jeweiligen Region. Bei einem Wechsel
wird ein passendes freigeschaltetes Tier vorgeschlagen, etwa Hase ↔ Springhase,
Reh ↔ Zebra oder Wildschwein ↔ Warzenschwein. Die Wahl wird nicht überschrieben,
wenn das passende Gegenstück noch gesperrt ist. Online sind sämtliche Tiere
der gewählten Region sofort wählbar, auch für Gäste; der Fortschritt des
Gastgebers bestimmt weiterhin die Streckenauswahl.

Alle vier Savannenstrecken und sieben Renntiere unterstützen WebGL. Die
3D-Ansicht liest die Positionen, Sprungfenster und Auflagehöhen der Flusstiere
aus denselben Regeln wie die einfache Grafik. Diese bleibt für ältere Handys
wählbar und wird ohne WebGL und in der Offline-Einzeldatei automatisch genutzt.

Die Computergegner reagieren an Flößen, Krokodilfurt und Nilpferdinseln
unterschiedlich schnell. Verpassen sie eine Landung, paddeln sie nach denselben
Regeln zurück wie der Spieler. Beim nächsten Versuch prüfen sie die Landung
direkt vor dem Absprung erneut.

Bestzeiten und Geister der Nilpferdinseln werden für die schmalere Querung getrennt
gespeichert. Bereits freigeschaltete Strecken und Tiere bleiben erhalten.

## Ideen für später

- **Affenpalmen:** Ein Affe kann mitreiten. Er schaut zum Ziel, dreht sich
  sichtbar und wirft Bananen nach vorn oder hinten; ein Treffer kostet kurz
  Tempo, richtet aber keinen Schaden an.
- Das **Stinktier** ist eine separate Wald-Idee und noch nicht eingebaut.

## Prüfen

`node rennen-und-springen/tests/savanna.cjs` prüft Freischaltungen,
durchgehende Checkpoints, gleiche Renngeschwindigkeit, Geistdaten,
passende Tiere und Grafikumschaltung.
