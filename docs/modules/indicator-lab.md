# LEO v2 – Modul: Indikator-Labor

**Status:** Funktional eingefroren auf **v2.2.15**.  
**Regel:** Keine aktive Erweiterung während der Entwicklung anderer Module. Fehlerkorrekturen oder unvermeidbare Anpassungen an gemeinsam genutzte Core-Verträge nur kontrolliert und mit Regressionstests.

## Bestätigter Funktionsumfang

- 14 Indikatoren: SMA, EMA, RSI, MACD, ATR, Bollinger Bands, Volume SMA, Stochastic RSI, ADX/DMI, VWAP, OBV, Stochastic, MFI und ROC.
- Reale Binance-Spot-Kerzen für SOLUSDT, BTCUSDT und ETHUSDT.
- Zeitintervalle: 1m, 5m, 10m, 15m, 30m, 45m, 1h, 2h, 4h, 1d, 1w und 1M.
- 10m- und 45m-Kerzen werden aus verfügbaren kleineren Intervallen aggregiert.
- Kerzenchart mit Preis-Overlays für SMA, EMA, Bollinger Bands und VWAP.
- Separater Oszillatorbereich für weitere Indikatoren.
- Synchronisierte Zeitachse, Zoom, Verschieben und Fadenkreuz.
- Lokale Speicherung von Markt, Zeitintervall, Indikatorauswahl und Parametern.
- Einstellungsbereiche Eingaben, Stil und Sichtbarkeit.
- Individuelle Farbe und Linienstärke pro Indikatorlinie.
- RSI-Glättung und konfigurierbare Datenquellen.

## Architekturbezug

- Das Modul bleibt ein eigenständiges Feature.
- Für Strategie-Builder-Import muss eine gemeinsame, versionierte Core-Konfiguration verwendet werden.
- Der Import darf keine direkte Abhängigkeit des Strategie-Builders von privaten UI-Komponenten oder internem localStorage-Format des Indikator-Labors schaffen.
- Bestehende Indikatorberechnungen und Parameter dürfen bei der Integration nicht unbemerkt verändert werden.

## Release-Referenz

- Letzter bestätigter Release: **v2.2.15**.
- Die Roadmap und der tatsächliche Quellcode bleiben für Details und Regressionen maßgeblich.
