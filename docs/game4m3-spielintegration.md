# 4M3-Standard für Online-Partien mit Game4M3

Dieser Standard gilt für neue und geänderte Game4M3-Anbindungen. Die erste Erprobung betrifft Schlag mich nicht und Schach. Lokal, offline sowie beim bisherigen QR-/Messenger-Spiel bleibt der Dienst unbenutzt.

## Dialog und Daten
- Verwende den gemeinsamen [4M3-Dialogstandard](4m3-projektstandard.md#4-gemeinsamer-dialogstandard-für-alle-4m3-seiten) und den [Datenschutz- und Freigabeablauf](game4m3-datenschutz.md). Verlinke den Datenschutzhinweis nur aus den Start- und Beitrittsdialogen angebundener Spiele, passend zur Sprache. Kein Menüeintrag und kein Link in den Projektbaum.
- Kein Request, Preconnect, automatischer Beitritt oder automatisches Fortsetzen vor der bewussten Auswahl des Online-Modus. Kein Zugriff beim Öffnen, Lesen oder Abbrechen des Dialogs.
- Übermittle ausschließlich validierte, spieltypische Zugcodes und notwendige technische Startdaten. Profile, Klarnamen, Freitext, Chat, Figurenbilder und vollständige Spielstände bleiben lokal. Keine Telemetrie, keine fremden Skripte und keine Spieltoken in URLs, Logs, Diagnosedateien, Speicherexporten oder im Repository.
- Sitzung, Platz, ausstehende Sendung und zuletzt verarbeitete Nachricht müssen auf demselben Gerät wiederherstellbar sein. Namespace des Projekts verwenden, Sitzungsschlüssel vom exportierbaren Spielstand trennen und beim Ende entfernen. Einladungsfragment lesen, aus der Adresszeile entfernen und erst nach Bestätigung verwenden.
- Netzwerkplatz ist nicht Spielfarbe oder Startreihenfolge. Das Spiel prüft Platz, Züge, Regeln und Reihenfolge selbst. Bei Schach muss auch „Host Schwarz, Gast Weiß beginnt“ funktionieren.

## Öffentliche Schnittstelle (v1)
- HTTPS-Endpunkt ist `https://api.game4m3.net/`. Browseraktionen sind JSON-POSTs mit dem Feld `action`; der Webspace unterstützt für Spielzugänge den Header `X-Game4M3-Token`. Nur über HTTPS, keine Cookies oder mitgesendeten Browser-Anmeldedaten.
- `create` bestimmt die Platzzahl und liefert Spiel-ID, Platz 1, Einladungsschlüssel und persönliches Spieltoken. `join` nimmt Spiel-ID und Einladungsschlüssel, vergibt den nächsten Platz und liefert ein separates persönliches Token. Bei verlorener Erstantwort diese Aufrufe nicht blind wiederholen.
- `send` nimmt Game-ID (`gameId`), fortlaufende `clientSeq` und Zugcode (`data`). Pro Platz höchstens eine offene Sendung; vor dem Senden lokal sichern. Bei unklarer Antwort nur denselben unveränderten Zug mit derselben Nummer wiederholen. Keine neue Nummer „auf Verdacht“ vergeben.
- `poll` liefert die Nachrichten in aufsteigender ID-Reihenfolge und `nextClientSeq`. Lokale Doppelzustellung anhand der ID erkennen, erst nach lokaler Verarbeitung und Speicherung kumulativ mit `ack` und `through` bestätigen. Wenn alle vorgesehenen Empfänger bestätigt haben, wird die Nachricht entfernt.
- Die Spielleitung beendet mit `finish` nach Zustellung aller Nachrichten. `abort` beendet sofort. Eine nicht mehr verfügbare Partie ist kein Grund für eine automatische Neuanlage. Polling, Bestätigungen und Wiederholungen halten eine Partie nicht offen; ohne neue akzeptierte Nachricht oder Beitritt verfällt sie nach 24 Stunden.
- Netzwerkfehler mit Pause erneut versuchen, in Hintergrund-Tabs deutlich seltener oder gar nicht abfragen. Wenn lesbar, `Retry-After` beachten. Anmeldedaten und Tokens niemals in Fehlermeldungen ausgeben.

## Prüfen und freigeben
- Pro Spiel Start und Beitritt mit zwei getrennten Browserprofilen testen, je einen Zug austauschen, Neuladen und eine unterbrochene Sendung prüfen. Zusätzlich kontrollieren: null API-Zugriffe vor der Auswahl sowie bei lokalem Spiel, Offline-Download, QR und Messenger.
- Testmodus standardmäßig aus; nach ausdrücklicher Freigabe über separate Testlinks für fiktive Partien auf der Live-Seite anbieten, nicht im normalen Einstieg verlinken. Der Testlink ist keine Zugangskontrolle. Allgemeine Freischaltung und Rückfall auf die bisherigen Modi getrennt halten. Vor der Freischaltung Datenschutzinformationen, datensparsame Nachrichten, Betriebslimits und die wirksame Serverbereinigung prüfen. Ein erfolgreicher HTTP-Aufruf allein beweist keine Datensatzlöschung.
- Öffentlich dokumentieren wir nur die Schnittstelle, das Verhalten und die Anforderungen an Spiele. Servercode, interne Konfiguration, Speicherorte und Schlüssel gehören nicht in das öffentliche Repository.
