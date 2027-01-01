# LEO v2 – Strategie-Builder Prototype 0.1

Eigenständiger HTML/CSS/JavaScript-Prototyp zur Erprobung der Bedienung und des Regelaufbaus.

## Lokal starten
Einfach `index.html` im Browser öffnen. Es werden keine Pakete benötigt. Google Fonts werden optional extern geladen; System-Fallbacks sind vorhanden.

## Enthalten
- Vier unabhängige Regelbereiche: BUY, SELL, STOP-LOSS, TAKE-PROFIT.
- Root-Regelgruppe je Bereich mit UND/ODER.
- Verschachtelte UND-/ODER-Untergruppen.
- Bedingungen mit linker Referenz, Operator und rechter Referenz/Festwert.
- Mehrere Indikatorinstanzen, Metadaten und Regelübersicht.
- Lokales Speichern im Browser und JSON-Export.

## Abgrenzung
Dies ist ein UI-/Interaktionsprototyp, keine Trading-Engine. Er verwendet Demo-Indikatoren und Demo-Regeln, keine Marktdaten und keine LEO-Core-Services. Die Datenstruktur ist ein Diskussions- und UX-Modell, noch kein freigegebener Core-Vertrag. Vor der Integration sind Modellmapping, Validierung, Cross-Operator-Semantik, Positionskontext und Risikoauswertung mit dem Core abzustimmen.

## Geplanter Integrationspfad
1. UX und Bedienlogik fachlich abnehmen.
2. Komponenten nach React/TypeScript übertragen.
3. Prototypzustand auf Core-Strategie-/Condition-Verträge mappen.
4. Core-Validierung und gemeinsame Condition Engine anbinden.
5. Tests ergänzen und als Feature in die Hauptnavigation integrieren.
