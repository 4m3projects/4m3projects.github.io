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

## Aufbau der Hilfe-Pop-ups

- Nutze einen festen Kopf mit dem Titel „Hilfe“ und einem sichtbaren × oben rechts. Halte die Position beim Themenwechsel und Scrollen stabil. Nur der Inhalt unter dem Kopf scrollt, nicht der Dialog oder die Seite dahinter. Die ×-Schaltfläche ist mindestens 44 × 44 CSS-Pixel groß und heißt für Screenreader „Schließen“. Escape schließt ebenfalls und der Fokus kehrt zur auslösenden Schaltfläche zurück. Prüfe beides auf schmalen Handys und Desktop, auch mit langem Text. Die Details stehen im [gemeinsamen Projektstandard](docs/4m3-projektstandard.md).

## Sprachen auf der Hauptseite

Deutsch bleibt auf den bisherigen URLs; Englisch beginnt unter /en/. Führe für übersetzte Seiten gegenseitige Sprachlinks und hreflang nach. Pflege Bedienelemente und Hilfetexte passend zur gewählten Sprache. Zeige keine nicht verfügbaren Kanal-, Video- oder Projektangebote als englische Version. Siehe [Sprachen auf der 4M3-Hauptseite](docs/sprachen.md).
