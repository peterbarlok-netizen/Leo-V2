# LEO v2 – Arbeitsplan und Fortschritt

**Stand:** 30.12.2026  
**Leitlinie:** Funktionalität, Datenqualität und eine saubere Architektur haben Vorrang. Die optische Angleichung an LEO v1 folgt später.

## Versionsschema

LEO v2 verwendet ausschließlich reguläre Versionsnummern im Format **v2.Phase.Entwicklungsstand**.

- Erste Zahl: Hauptversion (2 = LEO v2).
- Zweite Zahl: aktuelle Phase aus diesem Arbeitsplan.
- Dritte Zahl: fortlaufender Entwicklungsstand innerhalb dieser Phase.
- Beim Wechsel in eine neue Phase wird die dritte Zahl auf 1 zurückgesetzt.
- Keine Alpha-, Beta- oder RC-Zusätze.

Aktuelle Version: **v2.2.14** (Phase 2 – Indikator-Engine).

## Änderungsprotokoll

- **v2.2.7:** Eingabefelder im Indikator-Labor behalten ihren Textzustand während der Eingabe.
- **v2.2.8:** Indikator-Katalog auf 14 erweitert, inklusive Stochastic RSI, ADX/DMI, VWAP, OBV, Stochastic, MFI und ROC.
- **v2.2.8:** Indikator-Labor mit echten Binance-Kerzen, Markt- und Zeitintervallwahl sowie grafischen Indikatorlinien ergänzt.
- **v2.2.9:** Kurs- und Indikator-Chart synchronisieren Zeitbereich, Zoom, Verschieben und Fadenkreuz.
- **v2.2.10:** Deployment-Prüfung der veröffentlichten Startseite ergänzt und `.nojekyll` ausgeliefert.
- **v2.2.11:** SPA-Fallback für direkte Aufrufe von React-Unterseiten ergänzt.
- **v2.2.12:** Markt, Zeitraum, Indikator und Parameter werden im Indikator-Labor lokal gespeichert und nach dem Neuladen wiederhergestellt.
- **v2.2.14:** Zusätzliche Zeitintervalle, TradingView-inspirierte Eingaben-/Stil-/Sichtbarkeit-Reiter und erweiterte Indikatoreinstellungen ergänzt.

- **v2.2.14:** Quelle-Auswahl unter Indikator-Auswahl verschoben; dynamische, detaillierte Erklärungen für alle 14 Indikatoren unterhalb der Charts ergänzt.
- **v2.2.15:** Stil-Einstellungen im Indikator-Labor auf jede einzelne Indikatorlinie erweitert. Jede Linie besitzt eigene Farbe und Linienstärke; Einstellungen werden lokal gespeichert und in Kurs- sowie Oszillator-Chart angewendet.\n\n## Gesamtstatus

| Bereich | Status | Ergebnis / nächster Schritt |
|---|---|---|
| Separates v2-Repository | ✅ Erledigt | `peterbarlok-netizen/Leo-V2`; v1 bleibt unangetastet |
| Technisches Grundgerüst | ✅ Erledigt | React, TypeScript, Vite, modulare Ordnerstruktur |
| GitHub-Pages-Deployment | ✅ Erledigt | Automatischer Build und Pages-Workflow eingerichtet |
| Architektur-Leitplanken | ✅ Festgelegt | Framework-unabhängiger Core, lokale Speicherung zuerst, Adapter für externe Systeme |
| Zentrales Strategie-Datenmodell | 🔄 In Arbeit | Strategie-Indikatorreferenzen unterstützen vollständige Parameter |
| Indikator-Engine | 🔄 In Arbeit | SMA, EMA, Wilder-RSI, MACD, ATR, Bollinger Bands, Volumen-SMA, Stochastic RSI, ADX/DMI, VWAP, OBV, Stochastic, MFI und ROC; mehrlinige Ausgaben und konfigurierbare Parameter |
| Bedingungs-Engine | ⬜ Offen | Verschachtelte AND-/OR-Gruppen auswerten |
| Signal-Engine | ⬜ Offen | Gemeinsame Auswertung für Backtest und virtuelle Depots |
| Marktdaten-Anbindung | ⬜ Offen | Binance-Adapter und einheitliche Candle-Daten |
| Backtest | ⬜ Offen | Historische Strategieauswertung mit Gebühren und Kennzahlen |
| Strategiebibliothek | ⬜ Offen | Strategien speichern, laden und versionieren |
| Virtuelle Depots | ⬜ Offen | Mehrere unabhängige Depots; je Depot ein Coin und eine aktive Strategieversion |
| Analysebereich | ⬜ Offen | Marktanalyse und Signale auf Basis derselben Strategie-Engine |
| Depotvergleich / Übersicht | ⬜ Offen | Depots und Ergebnisse übersichtlich vergleichen |
| Persistenz | ⬜ Offen | IndexedDB, lokale Datenhaltung und Migrationen |
| Tests / Stabilität | 🔄 Laufend | Unit- und Integrationstests mit jedem Kernmodul erweitern |
| Design-Angleichung an V1 | ⏸️ Später | Erst nach den funktionalen Kernmodulen |

## Arbeitsphasen

| Phase | Arbeitspaket | Inhalt | Abnahmekriterium | Status |
|---:|---|---|---|---|
| 0 | Fundament | Repository, React/TS/Vite, Grundnavigation, CI und Pages | Build und Tests laufen; v2 separat online | ✅ Erledigt |
| 1 | Strategie-Datenmodell | Einheitliches Schema für Strategie, Regeln, Parameter und Versionen | Strategie ist eindeutig serialisierbar, validierbar und versionierbar | 🔄 In Arbeit |
| 2 | Indikator-Engine | Registry, Definitionen, vollständige Parameter und Testoberfläche | Indikatoren lassen sich konfigurieren, registrieren, berechnen und in der App prüfen | 🔄 In Arbeit |
| 3 | Bedingungs-Engine | Vergleichsoperatoren sowie beliebig verschachtelte AND-/OR-Gruppen | Komplexe Regelbäume werden korrekt ausgewertet | ⬜ Offen |
| 4 | Signal-Engine | Einheitliche Buy-/Sell-/Wait-Auswertung mit Zeitbezug | Gleiche Eingaben ergeben in Backtest und Depot dieselben Signale | ⬜ Offen |
| 5 | Marktdaten | Candle-Modell, Binance-Adapter, Zeitintervalle und Datenprüfung | Historische und aktuelle Marktdaten erfüllen denselben Vertrag | ⬜ Offen |
| 6 | Backtest | Strategie gegen historische Daten testen; Gebühren, Kennzahlen und Trades | Reproduzierbare Ergebnisse und nachvollziehbare Trades | ⬜ Offen |
| 7 | Strategiebibliothek | Strategien speichern, laden, kopieren und versionieren | Getestete Strategie kann unverändert wiederverwendet werden | ⬜ Offen |
| 8 | Virtuelle Depots | Mehrere unabhängige Depots mit je einem Coin und einer Strategieversion | Signale und virtuelle Trades werden zuverlässig fortgeschrieben | ⬜ Offen |
| 9 | Analyse | Chart, Indikatoren und Signale aus zentralen Modulen | Analyse verwendet dieselben Strategie-Definitionen wie Backtest/Depot | ⬜ Offen |
| 10 | Depotübersicht | Depotvergleich, Performance, offene Positionen und Historie | Mehrere Depots lassen sich zentral vergleichen | ⬜ Offen |
| 11 | Datenhaltung | IndexedDB, Schema-Versionen, Import/Export und Wiederherstellung | Daten bleiben nach Neustart erhalten und sind migrierbar | ⬜ Offen |
| 12 | Qualität / Ausbau | Integrationstests, Fehlerfälle, Performance und Sicherheitsprüfungen | Kernabläufe sind automatisiert getestet und stabil | ⬜ Offen |
| 13 | Oberfläche | Design an V1 annähern und UX verfeinern | Einheitliches, responsives LEO-Erscheinungsbild | ⏸️ Später |

## Verbindliche Architekturregeln

1. **Eine Strategie-Definition für alles:** Analyse, Backtest und virtuelle Depots dürfen keine getrennten Regelinterpretationen entwickeln.
2. **Core unabhängig halten:** Keine React-, DOM-, Binance-, IndexedDB- oder Charting-Abhängigkeiten im Core.
3. **Features entkoppeln:** Features greifen nicht direkt auf interne Implementierungen anderer Features zu.
4. **Strategien versionieren:** Änderungen an einer Strategie dürfen laufende oder historische Tests nicht rückwirkend verändern.
5. **Virtuelle Depots isolieren:** Jedes Depot besitzt genau einen Coin und eine aktive Strategieversion; Depots beeinflussen einander nicht.
6. **Local-first:** Zunächst lokal zuverlässig arbeiten; Backend und Synchronisierung bleiben spätere Erweiterungen.
7. **Keine Änderungen an V1:** Das bestehende LEO-v1-Repository und dessen Backup bleiben unangetastet.

## So rufen wir den Plan ab

In einem beliebigen späteren Chat genügt: **„LEO v2 Arbeitsplan“**.  
Dann wird dieser Plan als gemeinsame Fortschrittsreferenz verwendet und nach abgeschlossenen Arbeitspaketen aktualisiert.

## Änderungsprotokoll

| Datum | Änderung |
|---|---|
| 30.12.2026 | Arbeitsplan angelegt; Fundament als erledigt markiert; Strategie-Datenmodell als nächster Arbeitsschritt festgelegt. |
| 30.12.2026 | Strategie-Grundtypen, Indikator-Typen, Registry, SMA/EMA/RSI-Berechnungen und erste Unit-Tests hinzugefügt. |
| 30.12.2026 | Interaktives Indikator-Labor mit Demo-Kursdaten, Indikator-/Periodenwahl und Close/HLCC4-Quelle ergänzt. |
| 30.12.2026 | Versionsschema v2.Phase.Entwicklungsstand festgelegt; aktuelle Version auf v2.2.1 umgestellt. |
| 30.12.2026 | MACD, ATR, Bollinger Bands und Volumen-SMA samt Testfällen in Core und Indikator-Labor ergänzt. |
| 30.12.2026 | MACD fast/slow/signal-Perioden und Bollinger-Standardabweichung konfigurierbar gemacht; Strategie-Indikatorreferenzen um vollständige Parameter erweitert; Version auf v2.2.6 erhöht. |

