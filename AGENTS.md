# Hilfe auf der 4M3-Übersichtsseite

- Zeige oben rechts auf Seiten mit Hilfetext ein gut sichtbares **?**. Die Schaltfläche soll auch auf einem schmalen Handy erreichbar sein und mit Tastatur und Screenreader funktionieren.
- Öffne zuerst die Hilfe zur aktuellen Seite. Lade die Texte aus der zur Seitensprache passenden `help-topics.json` erst beim Öffnen, nicht beim normalen Seitenaufruf. Schließe das Fenster mit Escape und über die sichtbare Schaltfläche. Setze den Tastaturfokus beim Schließen zum Ausgangspunkt zurück.
- Halte die Texte kurz und in der Sprache der jeweiligen Seite; auf Deutsch in der Du-Form. Nenne die sichtbaren Schaltflächen so, wie sie auf der Seite heißen. Erkläre zuerst, was man tun kann, dann wie. Ein optionales Beispiel ist besser als mehrere Absätze Hintergrund.
- Verlinke die zentrale Übersicht `/infos/projekte/hilfe/` aus „Projekte“, „Tools“ und dem Hilfefenster. Verweise aus der Übersicht auf den passenden Hilfeeinstieg im jeweiligen Tool, statt dessen Texte hier zu kopieren. Prüfe neue Links im tatsächlichen Tool.
- Verwende Text vor Video. Falls später ein Video ergänzt wird, halte die Erklärung auch ohne Video verständlich. Lade YouTube-Inhalte nicht ohne die dafür nötige ausdrückliche Freigabe.
- Teste neue oder veränderte Hilfe in der passenden Ansicht auf Handy und Desktop, mit Tastatur und ohne Netzzugriff auf den Hilfetext. Links in der Übersicht müssen auch ohne JavaScript sichtbar bleiben.

## Gemeinsamer Projektstandard

- Bei neuen 4M3-Repositories und größeren Änderungen den [4M3-Projektstandard](docs/4m3-projektstandard.md) anwenden: Zweck und Sichtbarkeit klären, README und KI-Anweisungen pflegen, Tests dokumentieren und den vereinbarten Veröffentlichungsweg prüfen.
- Hilfe bei neuen Bedienfunktionen gleich mitliefern und bei Änderungen im selben Pull Request aktualisieren. Nutze aktuelle, lokal gespeicherte Screenshots mit Beispieldaten, wenn sie einen Handgriff klarer machen. Gib Alternativtext und Bildunterschrift an; der Text muss auch ohne Bilder verständlich sein.

- Die zentrale Hilfeübersicht verlinkt auf die Tools. Ausführliche Tool-Beispiele und Screenshots liegen im jeweiligen Repository und werden im passenden Hilfe-Pop-up gezeigt, nicht im zentralen Katalog.

## Aufbau aller Dialoge

- Für Hilfe, Einstellungen, Teilen, Medien und alle weiteren modalen Pop-ups gilt der [gemeinsame 4M3-Dialogstandard](docs/4m3-projektstandard.md#4-gemeinsamer-dialogstandard-für-alle-4m3-seiten). Verwende hier `dialogHead` und `openSiteDialog` aus `site.js` sowie die gemeinsame Dialoghülle in `site.css`.
- Prüfe bei Änderungen den festen Kopf mit ×, das Scrollen nur im Inhalt, Escape und Fokus-Rückgabe. Teste auch die eigentliche Aktion (z. B. Teilen oder die Einwilligung in die Video-Einbettung).

## Sprachen auf der Hauptseite

Deutsch bleibt auf den bisherigen URLs; Englisch beginnt unter /en/. Führe für übersetzte Seiten gegenseitige Sprachlinks und hreflang nach. Pflege Bedienelemente und Hilfetexte passend zur gewählten Sprache. Zeige keine nicht verfügbaren Kanal-, Video- oder Projektangebote als englische Version. Siehe [Sprachen auf der 4M3-Hauptseite](docs/sprachen.md).

## Gemeinsamer Spielaufbau

- Für neue oder geänderte 4M3-Spiele gilt der [gemeinsame Spielaufbau](docs/4m3-projektstandard.md#11-gemeinsamer-spielaufbau). Verlinke ihn auch aus der `AGENTS.md` des Spiels. Nutze vorhandene Leisten und Spielerfelder als gemeinsame Bausteine und halte die Regeln im Hauptprojekt zentral. Die praktische Referenz ist [Brettspiel4M3](https://github.com/4m3projects/brettspiel4m3/blob/main/AGENTS.md#verbindlicher-abgleich-vor-einem-neuen-brettspiel).

## Gemeinsame Spielstände

- Bevor du in einem 4M3-Unterrepository Spielstände oder Sicherungsdateien einbaust, lies den [zentralen Speicherstandard](docs/4m3-projektstandard.md#6-gemeinsame-speicherverwaltung-für-spiele). Repositories auf derselben 4M3-Adresse teilen den Browserspeicher. Verwende die gemeinsame Ablage mit getrennten Repository- und Spielkürzeln und einem eigenen Adapter. Übernimm den Link in die `AGENTS.md` des neuen oder angebundenen Projekts; kopiere den Standard nicht in jedes Repository.

## Gemeinsames 4M3-Spielerprofil

- Die Hauptseite und alle angeschlossenen Spiel-Repositories verlinken in den Einstellungen auf denselben Editor. Bei Anpassungen und beim Anlegen eines Spiels zuerst den [Profilstandard](docs/4m3-projektstandard.md#7-gemeinsames-spielerprofil) lesen und aus der lokalen `AGENTS.md` darauf verweisen. Auf der Spieleübersicht ist das Profil direkt bearbeitbar; keine separate Profilkopie anlegen. Die Einstellungen verlinken auf das Inline-Profil, die eigenständige Figurengalerie und die gemeinsame Speicherverwaltung.

## Gemeinsame Spielfiguren

- Figurenkatalog und Bilder nur unter `spiele-assets/figuren/` pflegen. Neue Spiele verweisen auf den [Figurenstandard](docs/4m3-projektstandard.md#8-gemeinsame-spielfiguren).

## Vorgaben für lokale Spieler

- Für neue lokale Runden den [gemeinsamen Standard für Spielervorgaben](docs/4m3-projektstandard.md#9-vorgaben-für-lokale-spieler) lesen und aus den KI-Anweisungen jedes Spiels verlinken. Der Editor bleibt auf der Spieleübersicht neben dem getrennten persönlichen Spielerprofil. Nie Namen aus Computer-, Mehrgeräte-, Einladungs- oder fortgesetzten Partien als lokale Vorgaben speichern.

## Lokale Mitspielerprofile

- Für wiederverwendbare Profile mit eigenem Namen und eigener Figur den [gemeinsamen Profilstandard](docs/4m3-projektstandard.md#10-lokale-mitspielerprofile) lesen und aus den KI-Anweisungen jedes Spiels verlinken. Diese Profile sind getrennt von persönlichen Profilen und von Platzvorgaben. Der Editor bleibt auf der Spieleübersicht; Spiele lesen Profile nur bei der Einrichtung und verändern sie nicht.

## Online-Partien über Game4M3

- Vor jeder Game4M3-Anbindung den [zentralen Spiel- und Prüfstandard](docs/game4m3-spielintegration.md) und die [Vorgaben für Datenschutzhinweis und Startdialog](docs/game4m3-datenschutz.md) lesen. Repositories der Spiele verlinken diese Vorgaben aus ihrer eigenen `AGENTS.md`. Nur die öffentliche Schnittstelle dokumentieren; Servercode, interne Einstellungen und Zugangsdaten bleiben privat.

## Geteilte Links
- Für alle öffentlichen Spiele und Tools gilt der [Open-Graph-Standard](docs/4m3-projektstandard.md#12-vorschaubilder-beim-teilen). Neue Seiten und Weiterleitungen gleich mit einer passenden Vorschau ausstatten.

## Mobiles Spiellayout

Für Gestaltung und Abnahme gilt ergänzend der [Standard für Handys im Hoch- und Querformat](docs/4m3-projektstandard.md#handy-im-hochformat-und-querformat). Änderungen erst nach dem mobilen Spieltest freigeben.

## Kleine Handys und Desktop bei allen sichtbaren Projekten

Für öffentliche Spiele, Tools, Galerien und Projektseiten gilt der Grundsatz auch außerhalb der Spielregeln: Inhalte und Aktionen sollen auf kleinen Handys ebenso gut lesbar, sichtbar und benutzbar bleiben wie auf dem Rechner. Prüfe bei UI-Änderungen **320 × 480** und **480 × 320 CSS-Pixel**, ein übliches größeres Handyformat und einen Desktop (z. B. **1280 × 800**). Gehe mindestens die geänderten Kernaktionen durch: Navigation und Bedienung, Bilder, längere Texte, geöffnete Dialoge und ihr Schließen. Vermeide abgeschnittene Inhalte, überlappende Knöpfe und horizontales Scrollen der ganzen Seite. Wichtige Aktionen müssen per Touch und Tastatur erreichbar sein. Halte fest, wenn der Test nur im Browser simuliert wurde. Für Spiele bleiben die zusätzlichen [Abnahmeregeln im Projektstandard](docs/4m3-projektstandard.md#handy-im-hochformat-und-querformat) verbindlich.
