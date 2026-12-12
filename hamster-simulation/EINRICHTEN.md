# Hamsterheim: das Gehege einrichten

1. **Laden:** Wähle die Hamsterart und öffne einen Artikel mit „Ansehen“. Die drehbare Vorschau und Andys Hinweise zeigen, ob er passt. Bei schweren Teilen kannst du die Stützen ein- und ausblenden.
2. **Warenkorb:** „In den Warenkorb“ reserviert den Artikel nur. Erst „Bestellen“ öffnet den Gehegeplan oder legt Zubehör in den Hamsterschrank. Geld und Punkte gibt es dafür nicht.
3. **Hamsterschrank:** „Ins Gehege stellen“ wählen, dann die gewünschte Stelle auf dem Boden antippen. „3D“ benutzt dieselben räumlichen Modelle wie das bewohnte Gehege. Ziehe einen freien Bereich zum Drehen, oder wechsle zu „Verschieben“. Zoomen geht mit Mausrad, zwei Fingern oder +/−. Ohne WebGL bleibt die echte 2D-Draufsicht verfügbar. Später kannst du ein Teil direkt ziehen oder erst antippen und die Optionen öffnen.
4. **Gehege:** Bei Bedarf Stützen setzen, dann Einstreu verteilen und den Hamster einziehen lassen. Möbel bleiben an ihren gewählten Zentimeterkoordinaten, auch in der WebGL-Ansicht nach dem Einzug. Futter und Kühlbox sind schon Vorratsartikel, aber noch keine tägliche Pflegefunktion.

**Tastatur:** Nach „Ins Gehege stellen“ springt der Fokus in den Bauplan. Pfeiltasten bewegen die Vorschau, Enter platziert, Esc bricht ab. Ein vorhandenes Teil lässt sich fokussieren und dann per Pfeiltasten um 1 cm (mit Umschalt um 5 cm) verschieben. Enter öffnet seine Optionen. Im 3D-Plan öffnet Enter ohne gewähltes Teil eine Liste der eingerichteten Teile.

**Für die Entwicklung:** `model.js` verwaltet eigenständige Platzierungen in `free` (Mittelpunkt in Zentimetern); alte Slot-Spielstände bleiben lesbar und behalten ihre Positionen. `rects()` ist die gemeinsame Geometrie für Plan, Seitenansicht und bewohntes Gehege. `product-preview.js` rendert die Produktmodelle ohne externe Dateien oder eigenen WebGL-Kontext. Modelltests: `node --test hamster-simulation/tests/free-layout.cjs` im Repository-Stamm.

**Sandbäder:** Unter „Sandbäder“ kannst du bis zu drei Schalen jeweils in einer eigenen Größe bestellen. Ein großes Bad oder mehrere nutzbare Innenflächen können das Spielziel erreichen. Warenkorb und Schrank zählen noch nicht als aufgestellt. Ein optionaler Halbdeckel deckt die hintere Hälfte ab; die andere Hälfte braucht einen freien Zugang von vorne oder seitlich. Die Spielwerte sind keine allgemeingültigen Mindestmaße. [Hamsterrettung Nord erklärt den geschützten Bereich](https://hamsterrettung-nord.jimdofree.com/ratgeber/sandbad/).

**Große Einrichtungsansicht:** Ab „Einrichten“ nutzt das Gehege die gesamte verfügbare Spielfläche, auch vor der Einstreu. In 3D siehst du vor dem Einstreuen den leeren Boden und die Stützen; erst beim Einzug erscheint die Hamsterfigur. „Hamsterschrank“ öffnet die Seitenleiste. Am Handy ein Teil antippen und danach seinen Platz im Gehege wählen; am Rechner kannst du es bei offener Seitenleiste auch ins Gehege oder zurück ziehen. Über die Optionen eines eingerichteten Teils geht „Zurück in den Hamsterschrank“ ebenfalls. Einkäufe bleiben erhalten. Die Prüfliste und später die Einstreu lassen sich separat einblenden. Der Vollbildknopf des Browsers ist optional.

## Spiel-Pflegestellen und Hilfe beim Weitergehen

Die erste Auswahl zeigt fiktive Pflegestellen mit einzelnen Hamsterprofilen,
keine echten Vermittlungsanzeigen. Das gewählte Profil übernimmt die Tierart
für Gehege und Ausstattung. Bestehende Spielstände ohne Profil bleiben gültig.

„Als Nächstes“ nennt den ersten offenen Punkt und bietet die passende Aktion:
Warenkorb öffnen, fehlendes Zubehör holen oder aufstellen, Stützen setzen,
Sandbadzugang freimachen, Streutiefe ändern oder Einstreu verteilen. Auch
frühere offene Punkte werden angezeigt, ohne Spieler ungefragt aus der Ansicht
zu werfen. Im Einrichtungsvollbild liegt die Erklärung in der Prüfliste,
nicht über dem 3D-Gehege. Die Prüfliste gruppiert ältere und aktuelle Hürden.

`node --test hamster-simulation/tests/*.cjs` prüft auch
Spielstand-Kompatibilität, profilabhängige Auswahl und konkrete Hinweise
zu Einkaufs-, Kollisions-, Stützen- und Einstreufehlern.
