# Savanne im Tierrennen

Die afrikanische Savanne folgt auf den Eichhörnchenwald. Die Strecken werden
nacheinander freigeschaltet. Die Tiere haben dieselbe Renngeschwindigkeit
und Sprungweite; nur Aussehen und Bewegungen unterscheiden sich.

| Strecke | Im Spiel | Freischaltung |
| --- | --- | --- |
| Akazienpfad | Ruhiger Einstieg: breite Kurven, Akazien, Gräser und Sterne, keine Hindernisse. | Nach dem Eichhörnchenwald; zugleich wird der Springhase verfügbar. |
| Wasserloch | Trockene Spur auf wechselnden Seiten dreier Wasserlöcher, mit Palmen am Ufer. | Nach dem Akazienpfad; zugleich wird das Warzenschwein verfügbar. |

Die Savanne und Rennen mit einem noch nicht als GLB vorhandenen Tier nutzen
automatisch die einfache, perspektivische Canvas-Ansicht. Auf den Waldstrecken
kehrt die 3D-Ansicht automatisch zurück, wenn alle verwendeten Modelle verfügbar
sind und die Spieleeinstellung nicht auf „Einfache Grafik“ steht. Die
Offline-Einzeldatei nutzt nur Canvas. Online gilt weiterhin: alle vorhandenen
Tiere sind wählbar, die Streckenauswahl des Gastgebers folgt seinem Spielfortschritt.

## Ideen für die nächsten Strecken (noch nicht im Spiel)

- **Krokodilfurt:** Erst ein einzelner gut lesbarer Sprung. Ein Krokodil
  schwimmt quer durch die flache Furt; ein sichtbarer Rücken und Wellen zeigen
  den richtigen Moment. Kein Zuschnappen. Bei einem Fehlversuch geht es zurück
  zum sicheren Ufer. Zebra als nächstes freischaltbares Tier.
- **Nilpferdinseln:** Zwei gemütlich pendelnde Nilpferde bilden Trittinseln.
  Mehr Timing als bei der Furt, aber zuerst nur eine Bewegungsrichtung.
  Schakal freischalten.
- **Affenpalmen:** Ein Affe kann mitreiten. Er schaut zum Ziel, dreht sich
  sichtbar und wirft Bananen nach vorn oder hinten; ein Treffer kostet kurz
  Tempo, richtet aber keinen Schaden an. Erst hier mit mehreren Hindernissen
  kombinieren. Löwe und Leopard sind Kandidaten für spätere Freischaltungen.
- Das **Stinktier** ist eine separate Wald-Idee und noch nicht eingebaut.

## Prüfen

`node rennen-und-springen/tests/savanna.cjs` prüft Freischaltungen,
durchgehende Checkpoints, gleiche Renngeschwindigkeit, Geistdaten und
Grafikumschaltung. Die Renntiere unterscheiden sich nur in der Darstellung.
