import { useState } from "react";
import FoerderRechner from "./components/FoerderRechner";
import RiesterWechsel from "./components/RiesterWechsel";
import KostenFalle from "./components/KostenFalle";
import Selbststaendige from "./components/Selbststaendige";
import { UserProvider } from "./UserContext";

const TABS = [
  { id: "foerder", label: "Förder-Rechner" },
  { id: "riester", label: "Riester-Wechsel" },
  { id: "kosten", label: "Kosten-Falle" },
  { id: "selbst", label: "Selbstständige" },
];

const AVD_START = new Date("2027-01-01");
const daysUntilAvd = Math.ceil((AVD_START - new Date()) / (1000 * 60 * 60 * 24));

export default function App() {
  const [activeTab, setActiveTab] = useState("foerder");

  return (
    <UserProvider>
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-depot">Depot</span>
            <span className="logo-klar">Klar</span>
          </div>
          <p className="tagline">
            Unabhängiger Förder-Optimierer für das neue Altersvorsorgedepot ab 2027
          </p>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "0.4rem" }}>
          <div className="law-badge">AVRG · Bundestag 27.3.2026</div>
          <div className="countdown-badge">
            <span className="countdown-num">{daysUntilAvd}</span>
            <span className="countdown-label"> Tage bis AVD-Start</span>
          </div>
        </div>
      </header>

      <main className="main">
        <nav className="tab-nav" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={activeTab === t.id}
              className={`tab-btn ${activeTab === t.id ? "tab-btn--active" : ""}`}
              onClick={() => setActiveTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <div className="panel-wrap">
          {activeTab === "foerder" && <FoerderRechner />}
          {activeTab === "riester" && <RiesterWechsel />}
          {activeTab === "kosten" && <KostenFalle />}
          {activeTab === "selbst" && <Selbststaendige />}
        </div>
      </main>

      <footer className="footer">
        <p>DepotKlar · Kein Anlageprodukt, keine Beratung · Alle Angaben ohne Gewähr</p>
        <p>Berechnungen basieren auf AVRG (BGBl. 2026) · Renditeprognosen sind nicht garantiert</p>
      </footer>
    </div>
    </UserProvider>
  );
}
