# LEO v2 – Core-Status und Schnittstellen

**Status:** Lebendes Architektur- und Fortschrittsdokument. Wird bei jeder gemeinsam genutzten Core-Funktion aktualisiert.

## Rolle des Core

Der Core stellt die gemeinsamen fachlichen Datenmodelle, Regeln und Services für alle LEO-v2-Module bereit. Er ist nicht mit einem einzelnen Reiter gleichzusetzen und wird zusammen mit den Modulen weiterentwickelt.

## Verbindliche Verantwortlichkeiten

- Gemeinsame Strategie-Datenmodelle und Versionierung.
- Indikator-Definitionen, Parameter, Ausgaben und Berechnungs-Registry.
- Bedingungen, Operatoren und verschachtelte AND-/OR-Gruppen.
- Gemeinsame Signal-Auswertung.
- Zentrale Strategiebibliothek als maßgebliche Datenquelle.
- Gemeinsame Validierungs- und Serialisierungsregeln.
- Verträge für lokale Speicherung und spätere Backend-Erweiterung.

## Modulgrenzen

| Modul | Darf den Core verwenden für | Eigene Verantwortung |
|---|---|---|
| Indikator-Labor | Indikator-Registry, Konfigurationen, Berechnungen | Interaktive Erprobung und Darstellung von Indikatoren |
| Strategie-Builder | Indikatoren, Strategie-/Bedingungsmodelle, Validierung, Bibliothek | Strategien zusammenstellen, bearbeiten und visualisieren |
| Backtest | Strategieversion, Indikator- und Signal-Engine | Historische Daten abspielen, Trades und Kennzahlen berechnen |
| Virtuelle Depots | Strategieversion und gemeinsame Signal-Engine | Depotzustand, Positionen und simulierte Ausführung verwalten |
| Analyse | Indikator- und Signalverträge | Marktdarstellung und aktuelle Auswertung |

## Schnittstellenprinzipien

1. Schnittstellen und Datenverträge werden im Core definiert und gehören fachlich dem Core.
2. Module konsumieren öffentliche Verträge und kapseln ihre UI-/Anwendungslogik.
3. Core darf nicht von React, DOM, Binance, IndexedDB oder Charting-Bibliotheken abhängen.
4. Austauschbare Infrastruktur wird über Adapter angebunden.
5. Gemeinsame Berechnungen und Geschäftsregeln werden nicht in Modulen dupliziert.
6. Strategie-Instanzen erhalten eindeutige IDs. Dieselbe Indikatordefinition darf mehrfach mit unterschiedlichen Parametern oder Zeitintervallen instanziiert werden.
7. Eine gespeicherte Strategieversion ist unveränderlich. Änderungen erzeugen eine neue Version.
8. Backtest, Analyse und Depot beziehen sich auf dieselbe Strategie-Definition und dokumentieren die verwendete Version.

## Bestätigte Strategie-Regelarchitektur: Hybridmodell

Für den Strategie-Builder ist Option C bestätigt: Eine Strategie besitzt vier fachlich getrennte Regelbereiche: BUY/Entry, SELL/Exit, Stop-Loss und Take-Profit.

- Jeder Bereich besitzt eine eigene Root-ConditionGroup.
- Innerhalb jeder Root-Gruppe sind rekursiv verschachtelte AND-/OR-Gruppen und Bedingungen möglich.
- Alle Bereiche verwenden denselben Core-Condition-Vertrag, dieselben Vergleichsoperatoren und dieselbe Validierung/Serialisierung.
- BUY/SELL und positionsabhängige Risikoauslöser werden über gemeinsame Core-Auswertungs- und Signalverträge integriert; die fachlichen Bereiche bleiben im Modell getrennt.
- Stop-Loss und Take-Profit benötigen einen expliziten Positions-/Marktkontext. Ihre genaue Regelrepräsentation wird im Core-Design festgelegt.
- Gleichzeitige Exit-Auslöser müssen deterministisch zu höchstens einer Exit-Ausführung führen. Priorität und Intrabar-Verhalten sind vor der Implementierung festzulegen.

Dies ist eine bestätigte Architekturentscheidung, noch kein implementierter Vertrag. Das bestehende StrategyDefinition-Modell mit entry/exit ist vor einer Änderung zu auditieren und kompatibel zu migrieren. Ein vorgeschlagenes risk-Objekt mit optionalen stopLoss-/takeProfit-Regeln ist noch Entwurf.

## Strategiebibliothek

Die Strategiebibliothek ist eine zentrale Core-Fähigkeit, kein separates Modul mit eigener Geschäftslogik und keine bloße Builder-Funktion.

- Strategie-Builder erstellt und bearbeitet Strategien über Core-Services.
- Backtest lädt eine konkrete gespeicherte Strategieversion.
- Virtuelle Depots wählen eine konkrete gespeicherte Strategieversion.
- Analyse verwendet dieselbe Strategie-Definition.
- Backtest-Ergebnisse und Depot-Ausführungen speichern Referenzen auf Strategie-ID und Versions-ID.
- Eine spätere Änderung darf bereits gespeicherte Backtests oder laufende Depots nicht stillschweigend verändern.

## Aktueller Status

| Fähigkeit | Status | Hinweis |
|---|---|---|
| Grundlegende Strategie-Datentypen | Teilweise vorhanden | Bestehende Umsetzung vor Erweiterung auditieren |
| Indikator-Registry / Indikatordefinitionen | Teilweise vorhanden | 14 Indikatoren im Indikator-Labor verfügbar; Core-Verträge prüfen |
| Vollständige Indikator-Konfiguration | Teilweise vorhanden | Parameter, Quelle, Zeitintervall und Ausgabeserien müssen einheitlich vertraglich abgebildet werden |
| Mehrfachinstanzen desselben Indikators | Anforderung bestätigt | Eindeutige Instanz-ID plus eigene Konfiguration |
| Condition Engine | Offen | Rekursive AND-/OR-Gruppen für alle vier Regelbereiche |
| Signal Engine | Offen | Gemeinsame, deterministische Auswertung |
| Strategiebibliothek | Offen | Zentrale Core-Fähigkeit, local-first |
| Unveränderliche Strategieversionen | Architekturentscheidung bestätigt | Umsetzung noch offen |
| Persistenzabstraktion | Vorbereitet / zu prüfen | Local-first, später Backend möglich |

## Arbeitsregel für neue Core-Anforderungen

Jede neue Anforderung aus einem Modul wird hier mit folgenden Angaben ergänzt:
- Anforderndes Modul und Anwendungsfall.
- Benötigter Vertrag bzw. Core-Service.
- Betroffene bestehende Verträge und Module.
- Migrations-/Kompatibilitätsauswirkungen.
- Tests und Abnahmekriterien.
- Umsetzungsstatus und Branch/Commit, sobald vorhanden.

**Wichtig:** Statusangaben sind keine Behauptung über den aktuellen Quellcode. Vor einer Implementierung muss der tatsächliche Stand im Repository geprüft werden.
