# 4M3-Projektstandard: Repository und Hilfe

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
- **Hilfe-Pop-ups einheitlich aufbauen.** Nutze einen festen Kopf mit dem Titel „Hilfe“ und einem sichtbaren × oben rechts. Halte die Position beim Themenwechsel und Scrollen stabil. Nur der Inhalt unter dem Kopf scrollt, nicht der Dialog oder die Seite dahinter. Die ×-Schaltfläche ist mindestens 44 × 44 CSS-Pixel groß und heißt für Screenreader „Schließen“. Escape schließt ebenfalls und der Fokus kehrt zur auslösenden Schaltfläche zurück. Prüfe beides auf schmalen Handys und Desktop, auch mit langem Text.
- **Schnell und zugänglich halten.** Hilfetexte erst bei Bedarf laden. Bilder lokal, komprimiert und mit festen Abmessungen sowie verzögertem Laden ausliefern. Die vorhandene Offline-Hilfe weiter nutzbar halten.
- **Mit dem Code pflegen.** Wenn sich Bezeichnungen, Navigation oder Verhalten ändern, aktualisiere Hilfe, Direktlinks und betroffene Bilder im selben Pull Request. Prüfe mindestens eine schmale mobile Ansicht sowie Desktop, den Dialog, die Rückkehr zum Werkzeug und die Hilfe-Direktlinks. Vermerke, was nicht geprüft wurde.

## 4. Kurzer Kopierstart

In der `README.md` eines neuen Projekts sollten mindestens diese fünf Punkte beantwortet sein:

1. Was löst das Projekt und für wen?
2. Wo ist die Anwendung oder Vorschau erreichbar?
3. Wie starte und teste ich sie lokal?
4. Wie wird veröffentlicht, und aus welchem Branch oder Workflow?
5. Wo findest oder pflegst du Hilfe, Daten und Screenshots?

Wenn ein Projekt noch keine Oberfläche hat, reicht zunächst ein gut erklärter Einstieg in der README. Lege keine leeren Platzhalterseiten an, nur um die Checkliste abzuhaken.
