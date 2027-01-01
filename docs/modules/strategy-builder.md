# LEO v2 – Modul: Strategie-Builder

**Status:** Architekturentscheidung bestätigt; Detailplanung vor Implementierung.
**Priorität:** Funktionalität und korrekte Core-Anbindung vor finalem Design.

## Ziel

Der Strategie-Builder ist ein eigenständiges Modul bzw. eine eigenständige Entwicklungsseite. Er ermöglicht das Erstellen, Konfigurieren, Prüfen, Visualisieren, Speichern und spätere Bearbeiten von Handelsstrategien.

Der Builder besitzt keine eigene, vom Core abweichende Strategie- oder Indikatorlogik. Er verwendet die gemeinsamen Core-Datenmodelle und Services.

## Bestätigte Anforderungen

### 1. Indikator-Bausteine
- Eine Strategie kann mehrere Indikatorinstanzen enthalten.
- Derselbe Indikatortyp darf mehrfach vorkommen, auch mit unterschiedlichen Parametern, Quellen und Zeitintervallen.
- Jede Indikatorinstanz erhält eine eindeutige Instanz-ID.
- Bedingungen müssen auf konkrete Ausgaben einer Instanz verweisen können (z. B. RSI-Wert oder RSI-Glättungslinie; obere, mittlere und untere Bollinger-Linie).

### 2. Zwei Konfigurationswege

**Import aus dem Indikator-Labor**
- Eine im Indikator-Labor konfigurierte Indikatoreinstellung kann in den Strategie-Builder übernommen werden.
- Vollständige relevante Konfiguration übernehmen, nicht nur den Indikatornamen.
- Die importierte Konfiguration wird im Builder als eigene Strategie-Indikatorinstanz abgelegt.
- Spätere Änderungen im Indikator-Labor verändern die bereits gespeicherte Strategie nicht unbemerkt.

**Direkte Konfiguration im Strategie-Builder**
- Indikator auswählen und vollständig konfigurieren.
- Die verfügbaren Parameter, Datenquelle, Zeitintervall und Ausgabeserien kommen aus dem gemeinsamen Core-Vertrag.
- Importierte und direkt angelegte Indikatoren verwenden dasselbe Datenformat.

### 3. Bedingungen und Regeln
- Bedingungen bestehen mindestens aus linker Referenz, Vergleichsoperator und rechter Referenz bzw. festem Wert.
- Vergleichsoperatoren umfassen mindestens größer/kleiner, gleich/ungleich und Kreuzen nach oben/unten.
- Bedingungen können in Gruppen kombiniert werden.
- Verschachtelte AND-/OR-Gruppen werden unterstützt.
- Kauf- und Verkaufsregeln werden getrennt definiert.
- Stop-Loss- und Take-Profit-Regeln sind als eigene Regelbereiche vorzusehen; genaue fachliche Varianten noch festzulegen.

### 4. Visuelle Darstellung
- Strategie soll neben der bearbeitbaren Regelansicht auch als automatisch erzeugtes Flussdiagramm bzw. logischer Baum darstellbar sein.
- Visualisierung wird aus denselben gespeicherten Strategiedaten erzeugt.
- Diagramm ist keine zweite, unabhängige Logik.
- Design und optische Angleichung an LEO werden erst nach Fertigstellung der Kernfunktionen priorisiert.

### 5. Speichern und Wiederverwenden
- Strategie wird über den Core in der zentralen Strategiebibliothek gespeichert.
- Builder ist Bedienoberfläche; die Bibliothek ist Core-Fähigkeit.
- Strategie erhält eindeutige ID und unveränderliche Versionen.
- Backtest, Analyse und virtuelle Depots verwenden dieselben gespeicherten Strategiedefinitionen.
- Ein Depot oder Backtest referenziert eine konkrete Strategieversion.
- Spätere Bearbeitung erzeugt eine neue Version und verändert bestehende Backtest-Ergebnisse oder bereits zugewiesene Depotversionen nicht stillschweigend.

## Bestätigte Architekturentscheidung: Hybridmodell (Option C)

Die Strategie besitzt vier fachlich getrennte Regelbereiche:

1. **BUY / Entry:** Bedingungen für das Öffnen einer Position.
2. **SELL / Exit:** reguläre Bedingungen für das Schließen einer Position.
3. **STOP-LOSS:** eigenständige Regeln zur Verlustbegrenzung.
4. **TAKE-PROFIT:** eigenständige Regeln zur Gewinnsicherung.

Jeder Regelbereich besitzt eine eigene Root-Gruppe. Innerhalb dieser Gruppe können Bedingungen und weitere Gruppen beliebig mit **AND** und **OR** verschachtelt werden. Damit bleiben die vier fachlichen Verantwortlichkeiten sichtbar getrennt, während die Ausdrucksstärke innerhalb jedes Bereichs gleich bleibt.

### Fachliche Trennung und gemeinsame Auswertung
- Der Strategie-Builder verwaltet die vier Bereiche als getrennte Editoren; er implementiert keine eigene Auswertungslogik.
- Der Core stellt ein gemeinsames, rekursives Condition-Group-Modell und einen zentralen Evaluator bereit.
- Die Signal-Engine wertet BUY und SELL im jeweiligen Positionskontext aus.
- STOP-LOSS und TAKE-PROFIT werden nur ausgewertet, wenn eine offene Position besteht; ihre Auswertung muss positionsbezogene Daten wie Einstiegspreis und aktuelle/ausführbare Preise erhalten.
- Alle vier Bereiche verwenden dieselben Indikatorreferenzen, Ausgabeserien, Operatoren, Validierungs- und Serialisierungsregeln.
- Gleichzeitige Exit-Auslöser müssen zu genau einer Exit-Entscheidung und einer Ausführung führen. Die konkrete Prioritäts- und Konfliktregel sowie die Behandlung mehrerer Auslöser innerhalb derselben historischen Kerze werden vor der Implementierung der Signal-/Execution-Engine fachlich spezifiziert und getestet.
- Stop-Loss-/Take-Profit-Varianten (fixer Betrag, Prozent, ATR/Trailing etc.) bleiben bis zu einer separaten fachlichen Entscheidung offen. Die Architektur muss Erweiterungen ermöglichen, ohne den Condition-Group-Vertrag zu duplizieren.

### Vorgeschlagenes logisches Datenmodell

    interface StrategyRuleSet {
      entry: ConditionGroup;
      exit: ConditionGroup;
      risk: {
        stopLoss?: RiskRule;
        takeProfit?: RiskRule;
      };
    }

    interface ConditionGroup {
      kind: "group";
      operator: "and" | "or";
      conditions: readonly StrategyCondition[];
    }

Dies ist ein Architekturentwurf, kein bereits implementierter oder freigegebener TypeScript-Vertrag. Bestehende StrategyDefinition.entry und exit sollen bei der Core-Überarbeitung berücksichtigt und kompatibel migriert werden. Die konkrete Form von RiskRule, Schema-Version und Migrationsstrategie ist im Core-Design festzulegen.

## Vorgeschlagene funktionale Bereiche
1. Strategie-Grunddaten: Name, Beschreibung, optionale Markt-/Coin-Voreinstellung.
2. Indikatoren: hinzufügen, importieren, konfigurieren, duplizieren und entfernen.
3. Kaufregeln: Bedingungen und Gruppen erstellen.
4. Verkaufsregeln: Bedingungen und Gruppen erstellen.
5. Risikoregeln: Stop-Loss und Take-Profit; genaue Regeltypen werden gesondert spezifiziert.
6. Regelprüfung: fehlende Referenzen, ungültige Parameter und logische Konfigurationsfehler erkennen.
7. Visualisierung: Regelbaum und Flussdiagramm aus dem Strategiemodell.
8. Speichern/Laden: Core-Bibliothek verwenden, Versionen und Metadaten anzeigen.

## Abhängigkeiten zum Core
- Indikator-Registry und vollständige Indikatorkonfiguration.
- Einheitliche Referenzen auf Indikatorinstanzen und Ausgabeserien.
- Strategie-Datenmodell und Versionierung.
- Condition-Modell mit verschachtelten AND-/OR-Gruppen.
- Validierungs- und Serialisierungsservices.
- Strategiebibliothek-Repository bzw. Service.
- Positions- und Marktkontext für Stop-Loss-/Take-Profit-Auswertung.
- Deterministische Exit-Konflikt- und Intrabar-Regeln für Backtest und virtuelle Depots.

Fehlt ein Vertrag, wird er als Core-Anforderung dokumentiert und kontrolliert im Core entwickelt. Der Builder soll keine Ersatzimplementierung oder doppelte Geschäftslogik einführen.

## Vorgeschlagene Umsetzungsreihenfolge
1. **SB-1 – Core-Vertragsaudit:** vorhandene Strategie- und Indikatortypen, Registry-Ausgaben und Kompatibilitätsbedarf prüfen.
2. **SB-2 – Strategie-/Regelmodell:** vier Regelbereiche, rekursive Gruppen, Referenzen auf Indikator-Ausgabeserien und Schema-Version entwerfen.
3. **SB-3 – Validierung und Serialisierung:** Referenzintegrität, Parameter, Operatoren und Migrationen absichern.
4. **SB-4 – Condition Engine:** rekursive AND-/OR-Auswertung, einschließlich Cross-Operatoren mit Vorher-/Aktuell-Werten.
5. **SB-5 – Signal-/Risk-Integration:** BUY/SELL und positionsabhängige Risikoauslöser deterministisch verbinden.
6. **SB-6 – Builder-Funktionalität:** Indikatoren und vier Regelbereiche bearbeiten; danach Visualisierung.
7. **SB-7 – Bibliothek und Modul-Integration:** unveränderliche Versionen speichern und konkrete Versionen für Backtest/Depots bereitstellen.

Die Reihenfolge ist ein Plan. Sie markiert keine bereits abgeschlossene Implementierung.

## Offene fachliche Fragen
- Darf die Anzahl der Indikatorinstanzen unbegrenzt sein? (Nutzerpräferenz noch zu bestätigen.)
- Genaue Semantik und Parameter für Stop-Loss und Take-Profit.
- Regeln für Markt-/Coin-Bindung: Strategie global wiederverwendbar oder optional auf Markt voreinstellbar?
- Verhalten bei unvollständigen Entwürfen und Entwurfsstatus.
- Importverhalten bei später geänderten Indikatordefinitionen oder inkompatiblen Konfigurationsversionen.
- Export/Import von Strategien zwischen Installationen.
- Priorität, wenn SELL, Stop-Loss und Take-Profit gleichzeitig auslösen.
- Intrabar-Auswertung, wenn mehrere Risikogrenzen innerhalb derselben historischen Kerze berührt werden.

## Abnahmekriterien (später zu konkretisieren)
- Indikator-Lab-Konfiguration kann vollständig übernommen werden.
- Ein Indikatortyp kann mehrfach mit unterschiedlichen Konfigurationen vorkommen.
- Indikatoren können direkt im Builder konfiguriert werden.
- BUY, SELL, Stop-Loss und Take-Profit sind getrennte Regelbereiche.
- Jeder Regelbereich unterstützt verschachtelte AND-/OR-Gruppen.
- Cross-Bedingungen berücksichtigen korrekt vorherige und aktuelle Werte.
- Gleichzeitige Exit-Auslöser erzeugen keine doppelten Trades und sind deterministisch spezifiziert.
- Visuelle Darstellung entspricht exakt der gespeicherten Regelstruktur.
- Strategie wird zentral im Core gespeichert und versioniert.
- Backtest und Depot können dieselbe konkrete Version auswählen und verwenden.
- Unit-, Integrations- und End-to-End-Tests decken die wesentlichen Abläufe ab.

## Arbeitsstand

Architekturentscheidung Hybridmodell bestätigt und dokumentiert. Noch keine Implementierung freigegeben. Vor dem Start Core-Verträge und bestehende Strategie-/Indikatortypen im Quellcode auditieren.
