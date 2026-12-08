# Game4M3: Datenschutzhinweis und Startdialog

## Wo verlinken?

- Deutsch: `/infos/projekte/spiele/datenschutz-game4m3/`
- Englisch: `/en/projects/games/game4m3-privacy/`
- Kein Eintrag im Hauptmenü, im Projektbaum oder in Spielansichten ohne Game4M3. Nur im Start-, Beitritts- beziehungsweise Zuschauerdialog des **tatsächlich angeschlossenen Spiels** auf den für dessen Sprache passenden Hinweis verlinken.

## Vor der ersten Verbindung

Für Start und Beitritt denselben 4M3-Dialog mit festem X, Abbrechen, Fokusführung und separatem Link zum Datenschutzhinweis verwenden. Vorschlag:

> Bei einer Online-Partie tauschen die Geräte Zugcodes oder im Hamsterrennen Spielzwischenstände und Ergebnisse über den Game4M3-Server aus. Du brauchst kein Konto. Ohne Game4M3 kannst du weiterhin lokal oder per QR-Code/Messenger spielen, soweit das Spiel diese Optionen anbietet.

Schaltflächen „Online spielen“ bzw. „Online beitreten“ und „Abbrechen“. Erst die Bestätigung löst die Verbindung aus. Das ist eine bewusste Auswahl des Spielmodus, keine pauschale datenschutzrechtliche Einwilligung. Eine tatsächlich auf Einwilligung gestützte, separate Verarbeitung braucht eine eigene Einwilligung und darf nicht stillschweigend über diese Schaltfläche eingeführt werden.

- Auch bei einem zuvor geteilten Einladungslink erst den Dialog anzeigen. Keine API-Anfrage, kein Beitritt, kein Polling, kein Preconnect vor dem Klick. Vorschau, Abbrechen und Lesen des Hinweises verbinden nicht mit der API.
- Einladungsdaten im URL-Fragment der Spielseite halten und anschließend aus der sichtbaren URL entfernen; keine Schlüssel in API-URLs oder Logs. Die Spiel-ID allein berechtigt nicht zum Zugang. Persönliches Token nicht teilen.
- Keine vollständigen Spielstände, bisherigen Einladungspakete, Namen, Profile, Profilfiguren oder Freitexte an den Server übertragen. Nur nötige technische Startdaten und kompakte Zugcodes. Der Client muss empfangene Züge prüfen, nach ID deduplizieren und erst nach lokaler Verarbeitung bestätigen.
- Die UI erklärt, dass Nachrichten bis zur letzten Bestätigung und die Raumdaten bis zur Beendigung oder dem Ablauf gespeichert werden. Abfragen verlängern die Inaktivitätsfrist nicht. Ein interner Test mit fiktiven Partien darf getrennt vorbereitet werden. Für öffentliche Nutzung gelten die Veröffentlichungsvoraussetzungen unten.

## Zuschauen

Verwende einen eigenen Dialog „Nur zuschauen“ mit dem gleichen Datenschutzhinweis. Zuschauer verbinden sich erst nach ausdrücklicher Bestätigung und erhalten keinen Platz. Die Spielleitung gibt den separaten Zuschauerlink bewusst frei und erfährt, dass er während der Partie nicht einzeln widerrufen werden kann. Prüfe für die freigegebene Projektion und den Lesezugang, dass keine Profilfelder oder ausschließlich für Mitspielende bestimmten Inhalte ausgeliefert werden.

## Vor der Freischaltung bestätigen und hier im öffentlichen Hinweis ergänzen

1. Für den Test bestätigt: Webspace L bei united-domains, AVV abgeschlossen. Die Produktbeschreibung nennt IONOS und Deutschland. Vor Freigabe die Angaben zu Unterauftragsverarbeitung und etwaigen Übermittlungen gegen den tatsächlich genutzten Dienst abgleichen.
2. Tatsächliche Zugriffsprotokolle (Inhalte, IP-Behandlung, Zweck, Aufbewahrung) und Backup-Aufbewahrung. Aufzeichnung von Zugangsschlüsseln und Request-Bodies verhindern, den flüchtigen Spielspeicher nach Möglichkeit aus regulären Backups ausschließen, HTTPS und Zugriffsschutz prüfen. Löschung bei Spielende und den geplanten Bereinigungsjob praktisch überprüfen.
3. Verantwortlichen, Kontakt, konkrete Rechtsgrundlage und nötige Pflichtinformationen nach Art. 13 DSGVO pro Verarbeitung festlegen. Dazu gehören insbesondere Zweck, Empfänger, Fristen, Betroffenen- und Beschwerderechte und gegebenenfalls das berechtigte Interesse oder Informationen zu Drittlandübermittlungen. Erst dann die Vorab-Kennzeichnung entfernen.
4. Mobil und Desktop prüfen: Start und Beitritt jeweils mit Abbruch, Schließen per X oder Escape, Wiederaufnahme und Öffnen des Datenschutzhinweises. Vor der Bestätigung und bei lokalem beziehungsweise Offline-Spiel darf keine Anfrage an die API erscheinen.

Grundlagen: [DSGVO, Art. 5–7, 13, 28 und 32](https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX%3A32016R0679), [Informationen des Europäischen Datenschutzausschusses](https://www.edpb.europa.eu/sme/be-compliant/process-personal-data-lawfully_en) und [Produktinformationen von united-domains](https://www.united-domains.de/unternehmen/datenschutz/weitere-dienstleistungen/). Die Produktinformationen ersetzen keine Prüfung des gebuchten Pakets.

Dazu gilt der [Spiel- und Prüfstandard für Game4M3](game4m3-spielintegration.md).
