# LEO v2 – Zentrale Projektübersicht

**Zweck:** Dieses Dokument ist der gemeinsame Einstiegspunkt für alle LEO-v2-Entwicklungschats. Vor Änderungen an einem Modul ist es zusammen mit der Roadmap und den jeweils relevanten Modul-/Core-Dokumenten zu prüfen.

## Verbindliche Quellen

1. [Roadmap und Gesamtfortschritt](roadmap.md) – Phasen, Meilensteine und Release-Stand.
2. [Architekturregeln](architecture/README.md) – Schichten, Abhängigkeiten und technische Leitplanken.
3. [Core-Status und Schnittstellen](core-status.md) – gemeinsame Domain-Funktionen und Verträge.
4. [Strategie-Builder](modules/strategy-builder.md) – Anforderungen und Modulstatus.
5. [Indikator-Labor](modules/indicator-lab.md) – eingefrorener Funktionsstand.

Neue Module erhalten jeweils eine eigene Datei unter `docs/modules/`.

## Modulübersicht

| Modul / Bereich | Status | Verantwortliche Dokumentation |
|---|---|---|
| LEO Core | In gemeinsamer Entwicklung; wächst mit den Modulen | [Core-Status](core-status.md) |
| Indikator-Labor | Funktional eingefroren auf v2.2.15 | [Indikator-Labor](modules/indicator-lab.md) |
| Strategie-Builder | Anforderungs- und Entwurfsphase | [Strategie-Builder](modules/strategy-builder.md) |
| Backtest | Noch nicht gestartet | folgt |
| Virtuelle Depots | Noch nicht gestartet | folgt |
| Analyse | Noch nicht gestartet | folgt |
| Gesamtintegration | Laufende Querschnittsaufgabe | Roadmap und Architektur |

## Chat-Aufteilung

- **LEO v2 – Core:** Core-Datenmodelle, gemeinsame Schnittstellen, Registry, Condition-/Signal-Engine, zentrale Strategiebibliothek und technische Querschnittsthemen.
- **LEO v2 – Strategie-Builder:** Anforderungen, Funktionsplanung und Implementierung des Strategie-Builder-Moduls.
- **LEO v2 – Indikator-Labor:** Nur Dokumentation, Regression und ausdrücklich notwendige Fehlerkorrekturen am eingefrorenen Modul.
- **Weitere Modul-Chats:** Je Modul ein eigener Chat mit eigener Statusdatei.
- **LEO v2 – Gesamtintegration:** Zusammenspiel der Module, Integrationsprüfungen und Releases.

Chats sind Arbeitsräume, keine getrennten Wahrheiten. Die Dokumente in diesem Repository sind die verbindliche gemeinsame Projektbasis.

## Verbindlicher Ablauf bei modulübergreifenden Änderungen

1. Das Modul beschreibt die benötigte Fähigkeit und den Grund in seiner eigenen Statusdatei.
2. Prüfen, ob diese Fähigkeit bereits im Core oder als öffentlicher Vertrag existiert.
3. Fehlt sie, wird die Core-Anforderung in `core-status.md` dokumentiert und im Core-Arbeitschat geplant.
4. Core-Änderungen werden kontrolliert implementiert und getestet. Das Modul verwendet anschließend den freigegebenen Vertrag.
5. Betroffene Module werden gegen die Änderung geprüft; keine parallelen, abweichenden Geschäftslogiken in Modulen einführen.
6. Status, Entscheidungen, Schnittstellen und offene Punkte in den betroffenen Dokumenten aktualisieren.
7. Vor Merge nach `main` relevante Modul-, Integrations- und Regressionstests ausführen.

## Branch- und Release-Regeln

- `main` bleibt stabil und veröffentlichbar.
- Jedes Modul entwickelt grundsätzlich in einem eigenen Feature-Branch.
- Gemeinsame Core-Erweiterungen erhalten kontrollierte Core-Branches.
- Bei Bedarf werden Modul- und Core-Branches in einem Integrations-Branch zusammengeführt und getestet.
- Nur geprüfte Änderungen gelangen nach `main`.
- Die bestehende manuelle Backup-Branch `manueller-backup` bleibt unangetastet.
- Versionsnummern in `package.json`, App-Kopfzeile und `docs/roadmap.md` müssen übereinstimmen.
- Eine Veröffentlichung wird erst nach erfolgreichen CI-, Build-, Test- und Deployment-Prüfungen als live gemeldet.

## Regeln für jeden Entwicklungschat

Zu Beginn einer Arbeit:
- Projekt-Hub, Roadmap, Architektur und relevante Modul-/Core-Datei lesen.
- Branch, App-Version und letzten bestätigten Test-/Release-Stand prüfen.
- Vor Änderungen Auswirkungen auf Core-Verträge, Datenmodelle, abhängige Module und Tests beurteilen.

Nach einer Arbeit:
- Implementierungsstand und offene Punkte dokumentieren.
- Betroffene Schnittstellen und Abhängigkeiten aktualisieren.
- Tests und deren tatsächliches Ergebnis festhalten.
- Keine nicht verifizierten Arbeiten als fertig oder live bezeichnen.

## Gemeinsame Architekturprinzipien

- Ein gemeinsamer, versionierter Strategie-Vertrag für Strategie-Builder, Backtest, Analyse und virtuelle Depots.
- Der Core enthält gemeinsame Geschäftslogik; Module enthalten ihre jeweilige Bedien- und Anwendungslogik.
- Module kommunizieren über explizite öffentliche Schnittstellen, nicht über private Implementierungen anderer Module.
- Das Indikator-Labor und der Strategie-Builder verwenden dieselben Core-Indikatordefinitionen und Konfigurationsverträge.
- Die zentrale Strategiebibliothek ist eine Core-Fähigkeit und die maßgebliche Datenquelle für gespeicherte Strategien.
- Backtests und Depots referenzieren eine konkrete unveränderliche Strategieversion.
- Funktionalität, Datenqualität und Systemstabilität haben Vorrang vor finaler visueller Gestaltung.
