# 4M3-Projektstandard: Repository, Hilfe und Dialoge

Diese Checkliste gilt für neue 4M3-Projekte und für größere Änderungen an bestehenden Projekten. Projektregeln in der jeweiligen `AGENTS.md` ergänzen sie. Sie ersetzen weder Jens' Freigaben noch die Regeln des jeweiligen Portals.

## 1. Repository anlegen

1. **Zweck und Namen klären.** Prüfe zuerst, ob es schon ein passendes Repository gibt. Vereinbare mit Jens den kurzen Namen, die GitHub-Organisation, die Sichtbarkeit sowie bei einer Website die gewünschte URL. Eine öffentliche Projektseite bedeutet nicht automatisch, dass private Arbeitsdateien oder Zugangsdaten veröffentlicht werden dürfen.
2. **Klein anfangen.** Lege die Dateien unten an, die das Projekt wirklich braucht. Hinterlege in `README.md` die Start-, Test- und Veröffentlichungsbefehle sowie die öffentliche URL, sobald sie feststeht. Verwende Musterwerte statt echter Schlüssel, personenbezogener Daten oder vertraulicher Inhalte.
3. **Vorschau und Veröffentlichung trennen.** Teste Änderungen auf einem Branch. Beschreibe im Pull Request, was sich ändert, wie es getestet wurde und welche Grenzen bleiben. Richte GitHub Pages nur ein, wenn das vereinbart ist. Halte in der README fest, ob Pages aus einem Branch oder über GitHub Actions veröffentlicht. Prüfe nach der Freigabe den tatsächlichen öffentlichen Einstieg, nicht nur den erfolgreichen Build.
4. **In die Übersicht aufnehmen.** Wenn ein öffentliches Projekt live ist und aufgenommen werden soll, verlinke es aus der passenden 4M3-Kategorie. Bei einem neuen Tool prüfe Tools-Übersicht, Brotkrümel, Navigation und den richtigen Rücklink.

## 2. Was ins Repository gehört

| Datei oder Ordner | Zweck |
| --- | --- |
| `README.md` | Worum es geht, für wen es gedacht ist, Live-URL, lokaler Start, Tests und Veröffentlichung. |
| `AGENTS.md` | Arbeitsregeln für KI und Mitwirkende: Einstiegspunkte, Quell- und Datenordner, Datenschutz, Freigaben, Tests und Pflege der Hilfe. Verlinke diesen Standard. |
| `.gitignore` | Lokale Einstellungen, Zugangsdaten und nicht versionierte Build-Dateien ausschließen. |
| `docs/` | Technische Entscheidungen oder Anleitungen zur Pflege, nur wenn die README dafür zu lang wird. |
| `docs/help/topics.json` | Hilfethemen des jeweiligen Tools mit Erklärungen und Beispielen für das Hilfe-Pop-up. |
| `docs/help/images/` | Screenshots des jeweiligen Tools. Die Themendatei verweist mit Dateinamen, Alternativtext, Bildunterschrift und Abmessungen darauf. |
| Tests und ggf. `.github/workflows/` | Mindestens die wichtigsten Benutzerwege prüfen; bei Bedarf automatischer Build und Veröffentlichung. |
| `LICENSE` bzw. Quellenhinweise | Klarstellen, was weiterverwendet werden darf. Keine Lizenz für fremde Inhalte oder für das Projekt erfinden. |

## 3. Hilfe gehört zur Funktion

- **Für neue Benutzeroberflächen Hilfe mitliefern.** Ein einheitliches `?` oben rechts öffnet die Hilfe zur gerade sichtbaren Ansicht. Andere Kapitel desselben Tools bleiben erreichbar, ohne die Ansicht zu wechseln oder Eingaben zu löschen. Die zentrale [4M3-Hilfeübersicht](https://4m3projects.github.io/infos/projekte/hilfe/) bietet Direktlinks, wenn die Funktion öffentlich zugänglich ist. Sie ist ein Wegweiser; die ausführlichen Beispiele und Bilder bleiben im jeweiligen Projekt und erscheinen direkt im passenden Hilfe-Pop-up.
- **Mit einem echten Beispiel beginnen.** Pro Thema ein Ziel und zwei bis fünf Schritte: Was soll ich tippen? Was passiert danach? Verwende die Beschriftung, die im Programm wirklich steht. Erkläre wichtige Grenzen, etwa Offline-Verfügbarkeit oder Ton im Hintergrund, dort, wo sie relevant werden.
- **Bilder zeigen Handgriffe, nicht Dekoration.** Nutze aktuelle Screenshots der echten Oberfläche mit neutralen Beispieldaten. Zeige nur den nötigen Ausschnitt, markiere die Stelle bei Bedarf sparsam, ergänze einen kurzen Alternativtext und eine Bildunterschrift. Binde die Bilder im jeweiligen Hilfethema über `images` mit `file`, `alt`, `caption`, `width` und `height` ein. Text und Schritte müssen auch ohne Bild verständlich sein. Prüfe vorab, dass keine Namen, privaten Tabs oder Zugangsdaten zu sehen sind.
- **Hilfe wie jeden 4M3-Dialog aufbauen.** Der feste Titel lautet „Hilfe“ bzw. „Help“. Das aktuelle Thema wechselt darunter im Inhalt. Es gilt der [gemeinsame Dialogstandard](#4-gemeinsamer-dialogstandard-für-alle-4m3-seiten).
- **Schnell und zugänglich halten.** Hilfetexte erst bei Bedarf laden. Bilder lokal, komprimiert und mit festen Abmessungen sowie verzögertem Laden ausliefern. Die vorhandene Offline-Hilfe weiter nutzbar halten.
- **Mit dem Code pflegen.** Wenn sich Bezeichnungen, Navigation oder Verhalten ändern, aktualisiere Hilfe, Direktlinks und betroffene Bilder im selben Pull Request. Prüfe mindestens eine schmale mobile Ansicht sowie Desktop, den Dialog, die Rückkehr zum Werkzeug und die Hilfe-Direktlinks. Vermerke, was nicht geprüft wurde.

## 4. Gemeinsamer Dialogstandard für alle 4M3-Seiten

Dieser Standard gilt für modale Pop-ups aller 4M3-Projekte, nicht nur für Hilfe: zum Beispiel Einstellungen, Teilen, Downloads, Bestätigungen, Player und Detailansichten.

- **Semantik und Kopf.** Verwende nach Möglichkeit natives `<dialog>` mit `showModal()` und `aria-labelledby` für die sichtbare Überschrift. Ein fester, nicht scrollender Kopf enthält den lokalisierten Titel links und ein sichtbares × rechts. Das × ist eine eigene Schaltfläche, mindestens 44 × 44 CSS-Pixel groß, mit lokalisiertem zugänglichem Namen („Schließen“/„Close“). Der Kopf hält seine Position beim Scrollen und bei wechselnden Inhalten. Ein längerer Titel darf umbrechen, aber das × nicht verdrängen. Schließe auch mit Escape; eine zusätzliche Schließen-Taste am Ende des Inhalts ist nicht nötig.
- **Größe und Scrollen.** Begrenze die Höhe an der tatsächlichen Ansichtsfläche (z. B. `90vh` als Fallback, dann `90dvh`). Lasse an den Rändern Platz für kleine Displays und Safe Areas. Ein normaler Dialog ist höchstens ungefähr 40 rem breit; ein Medien- oder Arbeitsdialog darf breiter sein. Der Rahmen selbst hat `overflow: hidden`; nur der getrennte Inhalt darunter darf scrollen (`min-height: 0`, `overflow-y: auto`, `overscroll-behavior: contain`). Blockiere Scrollen und Interaktion auf der Seite dahinter.
- **Einheitliches Erscheinungsbild.** Nutze dieselbe Dialoghülle für alle Dialoge eines Projekts: Hintergrund, Text- und Rahmenfarben aus dem aktuellen Projekt-Theme, dezenter Rahmen und abgerundete Ecken, gedimmter Hintergrund sowie ein sichtbarer Tastaturfokus. Trenne Kopf und Inhalt optisch durch eine Linie. Änderungen an Bedienung oder Struktur gelten für Deutsch und Englisch und, sofern angeboten, für die Offline-Fassung.
- **Fokus und Funktion.** Setze den Fokus beim Öffnen auf eine sinnvolle, sichtbare Stelle (standardmäßig das ×; bei Eingabeaufgaben ggf. zuerst das Eingabefeld). Nutze den nativen Fokusbereich. Schließen per × oder Escape gibt den Fokus an das auslösende Element zurück, bei Direktlinks an die passende Schaltfläche. Aktionsschaltflächen, Formulare, Datenschutz-Einwilligungen und gespeicherte Einstellungen funktionieren wie zuvor.
- **Abnahme.** Teste auf schmalen Handys und Desktop, hell und dunkel, mit Tastatur sowie mit so langem Inhalt, dass gescrollt werden muss. Prüfe die feste Lage des ×, Escape, Fokus-Rückgabe, Scrollsperre der Seite dahinter und die eigentliche Aktion des Dialogs. Verlinke diesen Abschnitt aus `AGENTS.md` des jeweiligen Repositories, statt den Standard dort zu duplizieren.

## 5. Kurzer Kopierstart

In der `README.md` eines neuen Projekts sollten mindestens diese fünf Punkte beantwortet sein:

1. Was löst das Projekt und für wen?
2. Wo ist die Anwendung oder Vorschau erreichbar?
3. Wie starte und teste ich sie lokal?
4. Wie wird veröffentlicht, und aus welchem Branch oder Workflow?
5. Wo findest oder pflegst du Hilfe, Daten und Screenshots?

Wenn ein Projekt noch keine Oberfläche hat, reicht zunächst ein gut erklärter Einstieg in der README. Lege keine leeren Platzhalterseiten an, nur um die Checkliste abzuhaken.

## 6. Gemeinsame Speicherverwaltung für Spiele

- **Die öffentliche Adresse entscheidet, nicht das Repository.** Seiten unter `https://4m3projects.github.io/` teilen dieselbe Origin (Protokoll, Host und Port). Verschiedene URL-Pfade oder GitHub-Repositories trennen den Browserspeicher nicht. Andere Domains, Browserprofile, Geräte und heruntergeladene HTML-Dateien unter `file:` haben keinen Zugriff auf diese Ablage. Das ist keine Anmeldung, kein Cloud-Backup und keine Live-Synchronisation.
- **Vor dem Implementieren prüfen.** Lies die `AGENTS.md` des Unterprojekts und diesen Standard. Prüfe, welche Speichermechanismen und Schlüssel es bereits verwendet. Für Spielstände auf derselben Origin die gemeinsame IndexedDB `4m3-game-saves` (Schema-Version 1, Store `games`) nutzen. Nutze feste Repository- und Spielkürzel im Schlüssel `[project, game, id]`. Verschiedene Plätze einer Mehrgerätepartie erhalten getrennte Einträge. Kleine Einstellungen bleiben in den bestehenden projektspezifischen Schlüsseln; fremde Daten nicht anfassen. Verwende nie `localStorage.clear()` oder eine Löschung der ganzen Datenbank zum Aufräumen eines Spiels.
- **Gemeinsame Oberfläche statt Insellösungen.** Ausgangspunkt ist [Brettspiel4M3 → Einstellungen → Speicherverwaltung](https://4m3projects.github.io/brettspiel4m3/?settings=storage). Dort werden nur Spiele mit einem eingebundenen Adapter angezeigt und verwaltet. Will ein weiteres Repository Spielstände einbinden, nutze das gemeinsame Speichermodul und registriere einen Adapter mit Anzeigename, Validierung, Fortsetzen-Link und optionaler Kurzbeschreibung. Dokumentiere gespeicherte Daten, Formatversion und Tests im Unterprojekt und verlinke von dessen `AGENTS.md` hierher. [Datenvertrag und Referenzimplementierung](https://github.com/4m3projects/brettspiel4m3/blob/main/docs/spielstaende.md). Vorhandene Spielstände erst nach getesteter Migration übernehmen, nicht stillschweigend verwerfen.
- **Partien schützen, Dateien lokal verarbeiten.** Verwende versionierte JSON-Sicherungen. Prüfe Format, Projekt, Spiel, Größe und Inhalt vor dem Schreiben; unbekannte oder beschädigte Dateien ändern nichts. Importiere als Kopie statt bestehende Partien zu überschreiben. Lösche einzelne Partien erst nach Bestätigung. Räume nur abgeschlossene, nicht als wichtig markierte Partien auf; bei Brettspiel4M3 bleiben pro Spiel die letzten 20 davon erhalten. Zugangsdaten, Profilbilder und fremde Einstellungen gehören nicht in die Sicherung. Erkläre, dass eine Mehrgeräte-Sicherung den persönlichen Spielerplatz enthalten kann und Browserdaten beim Gerätewechsel nicht automatisch mitkommen.
- **Abnahme.** Prüfe Export und Import in einem frischen Browserprofil, Fortsetzen nach Tab- und Seitenwechsel, ungültige Dateien, einen zweiten Projektnamespace und laufende oder markierte Partien beim Aufräumen. Wenn ein Spiel Zugcodes nutzt, prüfe beim Fortsetzen auch Spielerplatz und noch nicht weitergegebenen Code. Halte den HTML-Download eines einzelnen Spiels unabhängig vom zentralen Speicher.

## 7. Gemeinsames Spielerprofil

- **Ein Profil für alle angeschlossenen 4M3-Spiele.** Die Hauptseite zeigt den Editor [direkt auf der Spieleübersicht](https://4m3projects.github.io/infos/projekte/spiele/#spielerprofil). Spiele können in den Einstellungen weiter auf den [eigenständigen Editor](https://4m3projects.github.io/brettspiel4m3/spielerprofil.html) verlinken. Spiele mit laufender Partie öffnen den Editor in einem eigenen Tab, wenn sie ihn nicht selbst einbetten. Kein Konto, keine Synchronisierung zwischen Geräten und keine getrennte Profilkopie pro Spiel. Deutsch und Englisch führen zum selben Editor.
- **Vertrag.** Gleiche Origin, lokaler Schlüssel `4m3-player-profile-v1`, JSON `{name, figure}`: freiwilliger Spielname (höchstens 26 Zeichen, Steuercodes entfernen) und stabile Figuren-ID aus dem zentralen 4M3-Figurenkatalog oder leer. Der Editor schreibt ein leeres Profil explizit, damit gelöschte Werte nicht aus dem alten Schlüssel wieder auftauchen. Einzelne Spiele lesen nur, was sie unterstützen, und können strengere Längenbegrenzungen anwenden. Offline-Dateien unter `file:` bleiben getrennt.
- **Voreinstellung statt Zwang.** Verwende den Namen und, sofern unterstützt, die Figur als Vorschlag für den ersten menschlichen Platz einer neuen Partie. Überschreibe keine eingegebenen Namen, Farben, laufenden Partien oder aus Einladungen geladene Rollen. Kein automatischer Export von Profilen in Sicherungsdateien oder öffentlichen Links. Profil-QR nur bewusst anzeigen; vorhandene Spiel- und Zugcodeformate nicht erweitern, nur um ein Profil zu speichern.
- **Einheitlich testen.** In der Spieleübersicht sowie an zwei unterschiedlichen Spieleinstiegen testen: speichern, aus anderem Tab übernehmen, eigenen Namen für eine Partie eingeben, leeren und erneut öffnen. Die veröffentlichte Hauptseite und beide Spielprojekte müssen denselben Editor erreichen.

## 8. Gemeinsame Spielfiguren

- **Diese Quelle gilt für alle Spiele:** Der [Figurenkatalog](../spiele-assets/figuren/katalog.json), die Bilddateien und [Anleitung zur Ergänzung](../spiele-assets/figuren/README.md) liegen im Hauptrepository. Die Galerie ist unter „Spiele → Spielfiguren“ erreichbar. Neue Kategorien und Bilder hier pflegen, nicht in Unterrepositories vervielfältigen.
- **IDs und Bild-URLs sind dauerhaft.** Partien, Einladungen und Spielerprofile speichern nur stabile Figuren-IDs. Keine IDs wiederverwenden, entfernen oder umbenennen. Zweisprachige Beschriftungen, Kategorien und Figurentyp pflegen.
- **Einbindung.** Online-Bilder kommen vom gleichen Host aus `/spiele-assets/figuren/`. Figurenbilder nur bei Bedarf laden. Spiele, die IDs zur Prüfung von Partien benötigen, lesen den zentralen Katalog beim Build ein. Bilder und Katalog nicht in die herunterladbare Offline-HTML einbetten. Spiele mit eigenen Steinen oder Kugeln dürfen diese weiterhin verwenden.

## 9. Vorgaben für lokale Spieler

- **Editor und Geltung.** Der Editor steht auf der Spieleübersicht, [Deutsch](https://4m3projects.github.io/infos/projekte/spiele/#lokale-spieler) und [Englisch](https://4m3projects.github.io/en/projects/games/#lokale-spieler). Es handelt sich nicht um das persönliche Spielerprofil. Diese Vorgaben gelten nur in diesem Browserprofil auf derselben Origin. Kein Cloud-Abgleich; eine heruntergeladene Datei kann getrennten Speicher haben. Namen und Figuren bleiben lokal, nicht in Teilen-Links, Einladungen oder Sicherungsdateien der Vorgaben übernehmen.
- **Vertrag.** Verwende den Schlüssel `4m3-local-players-v1` in `localStorage` mit `{"version":1,"players":[{"name":"","figure":""}]}`. Der Index ist der Platz ab 0 (Spieler 1 bis 8). Ein leerer Platz mitten in der Liste bleibt erhalten; rücke Einträge nie nach. Entferne Steuercodes aus Namen, trimme sie und beschränke sie auf 26 Zeichen. Speichere eine stabile Figuren-ID (Kleinbuchstaben, Zahlen und Bindestriche; höchstens 60 Zeichen) oder `""`, niemals eine URL oder Bilddaten. Ein Spiel darf nur Figuren anzeigen, die es tatsächlich unterstützt.
- **Lesen.** Bei der Einrichtung einer neuen Partie am selben Gerät die lokalen Vorgaben als Vorschlag für die menschlichen Plätze lesen. Leere Felder am ersten Sitz fallen auf das persönliche 4M3-Spielerprofil zurück, soweit das Spiel diese Felder unterstützt. Alle übrigen Felder ohne Vorgabe erhalten die normalen Standardwerte des Spiels. Manuelle Eingaben, CPU-Plätze, eingeladene Rollen und laufende Partien nie mit den Vorgaben überschreiben.
- **Schreiben.** Spiele schreiben nur beim ausdrücklich begonnenen neuen lokalen Spiel mit ausschließlich menschlichen Plätzen. Bei Computer-, Mehrgeräte-/Online- oder Einladungsmodus, beim Öffnen, Bearbeiten oder Fortsetzen einer Partie nichts in diese Vorgaben schreiben. Vor dem Schreiben den aktuellen Speicher erneut lesen; nur die tatsächlichen menschlichen Plätze und unterstützten Felder übernehmen. Unbenutzte spätere Plätze, Figuren bei Namensedits und andere Spieleinstellungen erhalten. Das persönliche Profil dabei niemals verändern.
- **Abnahme.** Prüfe Spiel A → Spiel B auf derselben Origin, einen leeren Platz zwischen belegten Plätzen, die Rückfallregel für Platz 1, verschiedene Platzanzahlen, einen konkurrierenden Wechsel in zweitem Tab sowie dass Computer-, Einladung-, Online- und Fortsetzen-Fälle den Speicher unverändert lassen. Wenn Speicher fehlt oder gesperrt ist, müssen neue Partien weiterhin starten können.
