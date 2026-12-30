import { NavLink, Route, Routes } from "react-router-dom";
import { IndicatorLab } from "../features/indicators/IndicatorLab";

const sections = [
  { to: "/", label: "Dashboard" },
  { to: "/analysis", label: "Analyse" },
  { to: "/indicators", label: "Indikator-Test" },
  { to: "/strategy-builder", label: "Strategie-Builder" },
  { to: "/strategy-library", label: "Strategiebibliothek" },
  { to: "/backtest", label: "Backtest" },
  { to: "/depots", label: "Virtuelle Depots" },
  { to: "/settings", label: "Einstellungen" }
];

function Placeholder({ title }: { title: string }) {
  return <section className="panel"><p className="eyebrow">LEO V2 · FUNDAMENT</p><h2>{title}</h2><p className="muted">Dieser Bereich ist im Architektur-Grundgerüst vorbereitet.</p></section>;
}

export function App() {
  return <main className="shell">
    <header className="topbar">
      <div className="brand"><span className="brand-mark">L</span><div><strong>LEO</strong><small>TRADING ASSISTANT · V2</small></div></div>
      <span className="version">v2.0.0-alpha.2</span>
    </header>
    <nav className="navigation" aria-label="Hauptnavigation">
      {sections.map((section) => <NavLink key={section.to} to={section.to} end={section.to === "/"}>{section.label}</NavLink>)}
    </nav>
    <div className="content">
      <Routes>
        <Route path="/" element={<Placeholder title="Dashboard" />} />
        <Route path="/analysis" element={<Placeholder title="Analyse" />} />
        <Route path="/indicators" element={<IndicatorLab />} />
        <Route path="/strategy-builder" element={<Placeholder title="Strategie-Builder" />} />
        <Route path="/strategy-library" element={<Placeholder title="Strategiebibliothek" />} />
        <Route path="/backtest" element={<Placeholder title="Backtest" />} />
        <Route path="/depots" element={<Placeholder title="Virtuelle Depots" />} />
        <Route path="/settings" element={<Placeholder title="Einstellungen" />} />
        <Route path="*" element={<Placeholder title="Seite nicht gefunden" />} />
      </Routes>
    </div>
    <footer>LEO v2 · Eigenständige Entwicklungsumgebung</footer>
  </main>;
}
