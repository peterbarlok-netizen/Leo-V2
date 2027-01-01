# LEO v2 – Modul: Strategie-Builder

**Status:** Anforderungs- und Entwurfsphase. Noch keine Implementierung freigegeben.  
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
- Stop-Loss- und Take-Profit-Regeln sind als eigene Regelbereiche im Entwurf vorzusehen; genaue fachliche Varianten noch festzulegen.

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

## Vorgeschlagene funktionale Bereiche

1. Strategie-Grunddaten: Name, Beschreibung, optionale Markt-/Coin-Voreinstellung.
2. Indikatoren: hinzufügen, importieren, konfigurieren, duplizieren und entfernen.
3. Kaufregeln: Bedingungen und Gruppen erstellen.
4. Verkaufsregeln: Bedingungen und Gruppen erstellen.
5. Risikoregeln: Stop-Loss und Take-Profit; genaue Regeln werden gesondert spezifiziert.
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

Fehlt ein Vertrag, wird er als Core-Anforderung dokumentiert und kontrolliert im Core entwickelt. Der Builder soll keine Ersatzimplementierung oder doppelte Geschäftslogik einführen.

## Offene fachliche Fragen

- Darf die Anzahl der Indikatorinstanzen unbegrenzt sein? (Nutzerpräferenz noch zu bestätigen.)
- Genaue Semantik und Parameter für Stop-Loss und Take-Profit.
- Regeln für Markt-/Coin-Bindung: Strategie global wiederverwendbar oder optional auf Markt voreinstellbar?
- Verhalten bei unvollständigen Entwürfen und Entwurfsstatus.
- Importverhalten bei später geänderten Indikatordefinitionen oder inkompatiblen Konfigurationsversionen.
- Export/Import von Strategien zwischen Installationen.

## Abnahmekriterien (später zu konkretisieren)

- Indikator-Lab-Konfiguration kann vollständig übernommen werden.
- Ein Indikatortyp kann mehrfach mit unterschiedlichen Konfigurationen vorkommen.
- Indikatoren können direkt im Builder konfiguriert werden.
- Komplexe verschachtelte Regeln lassen sich eindeutig erstellen und validieren.
- Visuelle Darstellung entspricht exakt der gespeicherten Regelstruktur.
- Strategie wird zentral im Core gespeichert und versioniert.
- Backtest und Depot können dieselbe konkrete Version auswählen und verwenden.
- Unit-, Integrations- und End-to-End-Tests decken die wesentlichen Abläufe ab.

## Arbeitsstand

Nur Anforderungen und erster Funktionsentwurf dokumentiert. Vor dem Start der Implementierung Core-Verträge und bestehende Strategie-/Indikatortypen im Quellcode auditieren.
