# Game4M3: Zuschauermodus

Dieses Dokument trennt den live verfügbaren Stand von geplanten Erweiterungen. Es beschreibt nur die öffentliche Schnittstelle und das Verhalten der Spiele.

## Veröffentlichter Stand

- **Schlag mich nicht, Schach, Vier4m3 und Hamsterrennen:** Über die Einladungen der Online-Partie kann die Spielleitung „Zuschauen erlauben“ und einen separaten Link oder QR-Code teilen. Zuschauer sehen einen reduzierten Spielstand und das Ergebnis, ohne Namen oder Profilbilder. Bei Hamsterrennen wird der Verlauf in kurzen Abständen übertragen, nicht in Echtzeit pro Bild. Bereits bestehende ältere Schachpartien ohne verschlüsselten Nachrichtenkanal bleiben ohne Zuschaueroption.
- **Vorzeitiger Start:** In Schlag mich nicht, Vier4m3 und Hamsterrennen kann die Spielleitung ab zwei besetzten Plätzen früher starten. Bei Schach müssen beide Plätze besetzt sein.
- **Linkgültigkeit:** Ein ausgestellter Zuschauerlink kann während der laufenden Partie nicht einzeln widerrufen oder ersetzt werden. Er gilt bis Spielende, Abbruch oder Ablauf. Weitere Spiele dürfen einen Widerruf nur anbieten, wenn die Schnittstelle ihn tatsächlich unterstützt.

## Ablauf

- Die Spielleitung kann „Zuschauen erlauben“ einschalten und einen eigenen Zuschauerlink oder QR-Code teilen. Der normale Einladungslink bleibt getrennt. Bestehende und neue Räume sind ohne diese Freigabe nicht zuschaubar.
- Der Zuschauerlink öffnet „Nur zuschauen“. Erst nach aktiver Bestätigung und Datenschutzhinweis verbindet sich der Browser. Zuschauer brauchen kein Konto, keinen Spielernamen und keinen Platz. Sie können weder würfeln noch ziehen, keine Einstellungen ändern und in dieser Version auch nicht auf einen freien Platz wechseln.
- Nach dem Beitritt zeigt das Spiel den letzten freigegebenen Stand, auch wenn bereits Züge gespielt wurden. Es zeigt klar, dass man zuschaut. Bei kurzer Unterbrechung kann man denselben Link wieder verwenden, solange der Zugang gültig ist. Bei Ende, Abbruch oder Ablauf stoppt das Zuschauen. Fällt der letzte Abruf mit der sofortigen Löschung zusammen, bleibt höchstens der zuletzt empfangene Stand lokal im offenen Fenster sichtbar.
- Zuschauer blockieren nie den Start, Zugbestätigungen oder das Löschen. „Mit weniger Spielern starten“ bleibt davon unabhängig. Nicht belegte Plätze werden beim vorzeitigen Start serverseitig verbindlich geschlossen.

## Schnittstelle und Daten

- Eine explizite Server-Fähigkeit schaltet die Zuschauerfunktionen frei. Mit einer älteren API zeigen die Spiele keine Zuschauer-Option und verhalten sich unverändert.
- Die Spielleitung kann einen separaten zufälligen Lesezugang freigeben. Erneuern oder einzeln widerrufen ist eine mögliche Erweiterung, nicht Teil von Relay v2. Schreiboperationen bleiben an die authentifizierte Spielleitung gebunden. Ein Zuschauerzugang ist kein Spielertoken und kein Beitrittsschlüssel. Er wird nie für die Zustellbestätigung oder die Zählung von Spielplätzen verwendet.
- Separater Kanal für den letzten freigegebenen, größenbegrenzten Snapshot pro Partie. Aktualisierungen ersetzen den letzten Stand und verlängern nicht die Aufbewahrung der Partie. Ein Revisionswert ermöglicht sparsame Abfragen. Kein Chat, keine Aufzeichnung und kein Zuschauerregister. Begrenzte Abfragefrequenz und reguläres Backoff; bei inaktivem Tab pausieren; möglichst wenige Aktualisierungen zusammenfassen.
- Browser verschlüsseln den Zuschauerstand mit einem eigenen Schlüssel. Dieser und der Lesezugang werden nur im bewusst geteilten Fragment übergeben. Fragment nach dem Lesen aus der Adresse entfernen; der Verschlüsselungsschlüssel geht nie an die API. Den Lesezugang nur im dafür vorgesehenen Header und nie in Logs oder Speicherexporten verwenden.
- Zeige nur, was beim Zuschauen nötig ist: Spielzustand und Ergebnis, standardmäßig Farben oder Platznummern statt Namen oder Profilbildern. Bei Schach keine unveröffentlichten Trainerhinweise, bei Hamsterrennen keine Pflegedaten, privaten Bestzeiten oder Tastenfolgen. Der Zuschauerstand wird zusammen mit der Partie gelöscht. Bereits angesehene Inhalte lassen sich nicht zurückholen.
- Datenschutzhinweis und Beteiligte vor der Freigabe über die Zuschaueransicht informieren. Kein Aufruf der API durch Offline-Downloads, lokale Spielvarianten oder eine bloße Linkvorschau.

## Abnahme vor Freigabe

Mit mindestens zwei Spielenden und einem getrennten Zuschauer testen: kein Zugang ohne Freigabe, keine Belegung eines freien Platzes, Einstieg mitten in der Partie, nachfolgende Züge, erneuter Einstieg, Spielende und sofortiges Löschen. Bestehende Einladungen und Spielregeln unverändert lassen. Prüfen, dass ein voller Zuschauerzugang, ein Fehler beim Lesen oder ein geschlossener Zuschauertab keinerlei Auswirkungen auf die Partie hat. Beim Einsatz in weiteren Spielen die gemeinsame Zuschauer-Komponente wiederverwenden. Individuellen Widerruf erst abnehmen, wenn die API ihn unterstützt.

Für einen späteren Frühstart in Hamsterrennen mit drei von vier Plätzen dieselbe feste Teilnehmerliste für Countdown, Ergebnisse, Bestätigungen und Raumabschluss prüfen. Der freie Platz darf den Abschluss nicht blockieren. Eine spätere Zuschaueransicht für das Rennen kann regelmäßig übermittelte Positionen nutzen; sie sollte die leichte Verzögerung kenntlich machen und nur Farben oder Startnummern zeigen.
