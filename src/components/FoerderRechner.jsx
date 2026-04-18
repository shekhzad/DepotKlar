import { useState, useEffect, useRef } from "react";
import SliderRow from "./SliderRow";
import {
  fmt, fmtE, calcGrundzulage, grenzsteuer, fv, nettoRendite,
} from "../utils";
import { useUser } from "../UserContext";
import { useCountUp } from "../hooks/useCountUp";

const TER_EIGEN = 0.002;
const CURRENT_YEAR = 2026;
const MAX_GRUNDZULAGE = 540;
const MAX_FOERDER_MONAT = 150;
const INFLATION_RATE = 0.02;

const GEBURTSJAHRE = Array.from({ length: 47 }, (_, i) => 1962 + i);

const PRESETS = [
  { label: "Berufseinsteiger", icon: "🎓", geburtsjahr: 2004, einkommen: 28000, beitrag: 30,  kinder: 0, status: "an",    familienstand: "ledig",      rente: 67, rendite: 6 },
  { label: "Junge Familie",    icon: "👨‍👩‍👧", geburtsjahr: 1993, einkommen: 55000, beitrag: 100, kinder: 2, status: "an",    familienstand: "verheiratet", rente: 67, rendite: 6 },
  { label: "Gutverdiener",     icon: "💼", geburtsjahr: 1981, einkommen: 85000, beitrag: 150, kinder: 1, status: "an",    familienstand: "ledig",      rente: 65, rendite: 6 },
  { label: "Kurz vor Rente",   icon: "⌛", geburtsjahr: 1967, einkommen: 45000, beitrag: 150, kinder: 0, status: "an",    familienstand: "ledig",      rente: 63, rendite: 5 },
  { label: "Selbstständige/r", icon: "🔧", geburtsjahr: 1986, einkommen: 70000, beitrag: 100, kinder: 0, status: "selbst", familienstand: "ledig",      rente: 67, rendite: 6 },
];

export default function FoerderRechner() {
  const { geburtsjahr, setGeburtsjahr, einkommen, setEinkommen, kinder, setKinder } = useUser();
  const [beitrag, setBeitrag] = useState(100);
  const [status, setStatus] = useState("an");
  const [familienstand, setFamilienstand] = useState("ledig");
  const [rente, setRente] = useState(67);
  const [rendite, setRendite] = useState(6);
  const [inflation, setInflation] = useState(false);
  const [activePreset, setActivePreset] = useState(null);
  const chartRef = useRef(null);
  const chartInst = useRef(null);

  const applyPreset = (p, idx) => {
    setGeburtsjahr(p.geburtsjahr);
    setEinkommen(p.einkommen);
    setKinder(p.kinder);
    setBeitrag(p.beitrag);
    setStatus(p.status);
    setFamilienstand(p.familienstand);
    setRente(p.rente);
    setRendite(p.rendite);
    setActivePreset(idx);
  };

  const alter = CURRENT_YEAR - geburtsjahr;
  const renditeJahr = rendite / 100;
  const jahresBeitrag = beitrag * 12;
  const grundzulage = calcGrundzulage(jahresBeitrag);
  const kinderZulage = kinder * 300;
  const einsteiger = alter < 25 ? 200 : 0;
  const gesamtZulage = grundzulage + kinderZulage + einsteiger;
  const jahre = Math.max(1, rente - alter);
  const gs = grenzsteuer(einkommen);
  const steuerBasis = Math.max(0, Math.min(jahresBeitrag, 2100) - gesamtZulage);
  const steuerVorteil = steuerBasis * gs;
  const gesamtVorteil = gesamtZulage + steuerVorteil;

  const foerderAusschoepfung = Math.min(100, Math.round((grundzulage / MAX_GRUNDZULAGE) * 100));
  const fehlbetragMax = Math.max(0, MAX_FOERDER_MONAT - beitrag);
  const nettoEigenbeitrag = Math.max(0, beitrag - gesamtZulage / 12);

  const monatFoerder = beitrag + gesamtZulage / 12;
  const kapMitFoerder = fv(0, monatFoerder, nettoRendite(renditeJahr, TER_EIGEN), jahre);
  const kapOhneFoerder = fv(0, beitrag, nettoRendite(renditeJahr, TER_EIGEN), jahre);

  const monatMaxFoerder = MAX_FOERDER_MONAT + (calcGrundzulage(MAX_FOERDER_MONAT * 12) + kinderZulage + einsteiger) / 12;
  const kapBeiMax = fv(0, monatMaxFoerder, nettoRendite(renditeJahr, TER_EIGEN), jahre);

  // Inflationsbereinigung: Kaufkraft in heutigen Euros
  const deflator = inflation ? 1 / Math.pow(1 + INFLATION_RATE, jahre) : 1;
  const kapMitFoerderAnz = Math.round(kapMitFoerder * deflator);
  const kapOhneFoerderAnz = Math.round(kapOhneFoerder * deflator);
  const kapBeiMaxAnz = Math.round(kapBeiMax * deflator);

  // Animierte Counters
  const animGrundzulage    = useCountUp(grundzulage);
  const animKinderZulage   = useCountUp(kinderZulage);
  const animGesamtVorteil  = useCountUp(gesamtVorteil);
  const animSteuerVorteil  = useCountUp(steuerVorteil);
  const animKapital        = useCountUp(kapMitFoerderAnz);
  const animKapBeiMax      = useCountUp(kapBeiMaxAnz);
  const animKapOhne        = useCountUp(kapOhneFoerderAnz);

  const verheiratet = familienstand === "verheiratet" || familienstand === "partner";

  // Tips
  const tips = [];
  if (jahresBeitrag < 360) {
    tips.push({ cls: "tip--amber", text: `Noch ${30 - beitrag} €/Monat mehr → Sie erreichen Förderstufe 1 (50 Ct/€). Aktuell ${foerderAusschoepfung} % der maximalen Grundzulage.` });
  } else if (jahresBeitrag < 1800) {
    tips.push({ cls: "tip--green", text: `Noch ${fehlbetragMax} €/Monat bis zur maximalen Grundzulage von 540 €/Jahr (bei 150 €/Monat).` });
  } else {
    tips.push({ cls: "tip--green", text: `Optimal: Sie schöpfen die maximale Grundzulage von 540 €/Jahr vollständig aus.` });
  }
  if (jahresBeitrag > 1800)
    tips.push({ cls: "tip--amber", text: `Ihr Beitrag liegt über 150 €/Monat. Mehreinzahlungen erhalten keine zusätzliche staatliche Zulage.` });
  if (einsteiger > 0)
    tips.push({ cls: "tip--info", text: `Berufseinsteiger-Bonus: 200 € einmalig — nur wenn Sie den Vertrag vor Ihrem 25. Geburtstag abschließen!` });
  if (kinder > 0 && beitrag < kinder * 25)
    tips.push({ cls: "tip--amber", text: `Für die volle Kinderzulage (${fmtE(kinder * 300)}/Jahr) sind mindestens ${kinder * 25} €/Monat Eigenbeitrag erforderlich (25 €/Monat je Kind).` });
  if (verheiratet)
    tips.push({ cls: "tip--info", text: `Als Ehepaar / eingetragene Partnerschaft können beide Partner jeweils ein AVD eröffnen — gemeinsam bis zu 1.080 €/Jahr Grundzulage.` });
  if (status === "selbst")
    tips.push({ cls: "tip--info", text: `Als Selbstständige/r Zulage jährlich selbst beim Bundeszentralamt für Steuern beantragen. Details im Tab "Selbstständige".` });

  useEffect(() => {
    const canvas = chartRef.current;
    if (!canvas) return;
    if (typeof window.Chart === "undefined") return;

    const labels = [];
    const dEigen = [], dFoerder = [];
    const steps = Math.min(jahre, 8);
    for (let s = 1; s <= steps; s++) {
      const y = Math.round((jahre / steps) * s);
      labels.push((alter + y) + " J.");
      const df = inflation ? 1 / Math.pow(1 + INFLATION_RATE, y) : 1;
      dEigen.push(Math.round(fv(0, beitrag, nettoRendite(renditeJahr, TER_EIGEN), y) * df));
      dFoerder.push(Math.round(fv(0, monatFoerder, nettoRendite(renditeJahr, TER_EIGEN), y) * df));
    }

    if (chartInst.current) chartInst.current.destroy();
    chartInst.current = new window.Chart(canvas, {
      type: "bar",
      data: {
        labels,
        datasets: [
          { label: "Ohne Förderung", data: dEigen, backgroundColor: "rgba(136,135,128,0.3)", borderRadius: 4 },
          { label: "Mit AVD-Förderung", data: dFoerder, backgroundColor: "rgba(42,77,62,0.75)", borderRadius: 4 },
        ],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        animation: { duration: 400, easing: "easeOutQuart" },
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: (d) => d.dataset.label + ": " + fmtE(d.raw) } } },
        scales: {
          x: { grid: { color: "rgba(0,0,0,0.05)" }, ticks: { color: "#88877f", font: { size: 11, family: "DM Sans" } } },
          y: { grid: { color: "rgba(0,0,0,0.05)" }, ticks: { color: "#88877f", font: { size: 11, family: "DM Sans" }, callback: (v) => fmt(v) + " €" } },
        },
      },
    });
    const inst = chartInst.current;
    return () => { inst.destroy(); };
  }, [alter, beitrag, kinder, status, rente, einkommen, renditeJahr, inflation]);

  return (
    <div>
      {/* Preset-Szenarien */}
      <div className="preset-row">
        <span className="preset-label">Schnellstart:</span>
        {PRESETS.map((p, i) => (
          <button
            key={p.label}
            className={`preset-btn ${activePreset === i ? "preset-btn--active" : ""}`}
            onClick={() => applyPreset(p, i)}
          >
            {p.icon} {p.label}
          </button>
        ))}
      </div>

      <div className="card">
        <div className="section-label">Ihre Angaben</div>

        <div className="slider-row">
          <span className="slider-label">Geburtsjahr</span>
          <select
            value={geburtsjahr}
            onChange={(e) => { setGeburtsjahr(Number(e.target.value)); setActivePreset(null); }}
            style={{ flex: 1 }}
            aria-label="Geburtsjahr"
          >
            {GEBURTSJAHRE.map(y => (
              <option key={y} value={y}>{y} · {CURRENT_YEAR - y} Jahre</option>
            ))}
          </select>
        </div>

        <SliderRow label="Vorjahreseinkommen (brutto)" min={12000} max={120000} step={1000} value={einkommen} onChange={(v) => { setEinkommen(v); setActivePreset(null); }} display={fmtE(einkommen)} />
        <SliderRow label="Monatlicher Eigenbeitrag" min={10} max={200} step={5} value={beitrag} onChange={(v) => { setBeitrag(v); setActivePreset(null); }} display={`${beitrag} €/Monat`} />
        <SliderRow label="Kinder mit Kindergeld-Berechtigung" min={0} max={6} step={1} value={kinder} onChange={(v) => { setKinder(v); setActivePreset(null); }} />

        <div className="slider-row">
          <span className="slider-label">Beschäftigungsstatus</span>
          <select value={status} onChange={(e) => { setStatus(e.target.value); setActivePreset(null); }} style={{ flex: 1 }} aria-label="Beschäftigungsstatus">
            <option value="an">Angestellte/r</option>
            <option value="selbst">Selbstständige/r / Freiberufler/in</option>
            <option value="beamter">Beamter / Beamtin</option>
          </select>
        </div>

        <div className="slider-row">
          <span className="slider-label">Familienstand</span>
          <select value={familienstand} onChange={(e) => { setFamilienstand(e.target.value); setActivePreset(null); }} style={{ flex: 1 }} aria-label="Familienstand">
            <option value="ledig">Ledig / geschieden / verwitwet</option>
            <option value="verheiratet">Verheiratet</option>
            <option value="partner">Eingetragene Lebenspartnerschaft</option>
          </select>
        </div>

        <SliderRow label="Renteneintritt" min={60} max={70} step={1} value={rente} onChange={(v) => { setRente(v); setActivePreset(null); }} display={`${rente} Jahre`} />
        <SliderRow label="Erwartete Rendite (p.a.)" min={3} max={10} step={0.5} value={rendite} onChange={(v) => { setRendite(v); setActivePreset(null); }} display={`${rendite} % p.a.`} />
      </div>

      <div className="metrics">
        <div className="metric">
          <div className="metric__num metric__num--accent">{fmtE(animGrundzulage)}</div>
          <div className="metric__label">Grundzulage / Jahr</div>
        </div>
        <div className="metric">
          <div className="metric__num">{fmtE(animKinderZulage)}</div>
          <div className="metric__label">Kinderzulage / Jahr</div>
        </div>
        <div className="metric">
          <div className="metric__num metric__num--accent">{fmtE(animGesamtVorteil)}</div>
          <div className="metric__label">Gesamtvorteil / Jahr</div>
        </div>
        <div className="metric">
          <div className="metric__num">{fmtE(animSteuerVorteil)}</div>
          <div className="metric__label">Steuerersparnis / Jahr</div>
        </div>
        <div className="metric">
          <div className="metric__num">{foerderAusschoepfung} %</div>
          <div className="metric__label">Grundzulage ausgeschöpft</div>
        </div>
        <div className="metric">
          <div className="metric__num metric__num--accent">{fmtE(animKapital)}</div>
          <div className="metric__label">Proj. Kapital bei {rente} J.{inflation ? " (real)" : ""}</div>
        </div>
      </div>

      {/* Förder-Ausschöpfungsbalken */}
      <div className="card" style={{ padding: "0.85rem 1rem", marginTop: "0.75rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.78rem", color: "#88877f", marginBottom: "0.4rem" }}>
          <span>Grundzulage-Ausschöpfung</span>
          <span>{fmtE(grundzulage)} von max. {fmtE(MAX_GRUNDZULAGE)}/Jahr</span>
        </div>
        <div style={{ background: "#f0f0ec", borderRadius: 6, height: 10, overflow: "hidden" }}>
          <div style={{ background: foerderAusschoepfung === 100 ? "#2a4d3e" : "#e09900", borderRadius: 6, height: 10, width: `${foerderAusschoepfung}%`, transition: "width 0.35s ease" }} />
        </div>
        {fehlbetragMax > 0 && (
          <div style={{ fontSize: "0.78rem", color: "#88877f", marginTop: "0.4rem" }}>
            Noch <strong>{fehlbetragMax} €/Monat</strong> mehr für 100 % · Netto-Eigenbeitrag heute: <strong>{fmtE(nettoEigenbeitrag)}/Monat</strong>
          </div>
        )}
      </div>

      {/* Strategie-Empfehlung */}
      {fehlbetragMax > 0 && (
        <div className="card" style={{ marginTop: "0.75rem", borderLeft: "3px solid #2a4d3e", padding: "0.85rem 1rem" }}>
          <div className="section-label" style={{ marginBottom: "0.5rem" }}>Ihre optimale Strategie</div>
          <div style={{ fontSize: "0.88rem", lineHeight: 1.6, color: "#3a3a36" }}>
            Mit <strong>{MAX_FOERDER_MONAT} €/Monat</strong> (+{fehlbetragMax} €) erhalten Sie die volle Grundzulage von{" "}
            <strong>540 €/Jahr</strong> und erreichen bei Renteneintritt{" "}
            <strong>{fmtE(animKapBeiMax)}{inflation ? " (real)" : ""}</strong>{" "}
            statt {fmtE(animKapital)} — ein Unterschied von{" "}
            <strong>{fmtE(animKapBeiMax - animKapital)}</strong>.
          </div>
        </div>
      )}

      {tips.map((t, i) => (
        <div key={i} className={`tip ${t.cls}`}>{t.text}</div>
      ))}

      <div className="card" style={{ marginTop: "1rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
          <div className="section-label" style={{ marginBottom: 0 }}>Kapital-Projektion — mit vs. ohne staatliche Förderung</div>
          <label className="inflation-toggle">
            <input
              type="checkbox"
              checked={inflation}
              onChange={(e) => setInflation(e.target.checked)}
              style={{ accentColor: "var(--accent)", cursor: "pointer" }}
            />
            <span>Inflationsbereinigt (2 % p.a.)</span>
          </label>
        </div>
        <div className="chart-wrap">
          <canvas ref={chartRef} />
        </div>
        <div className="chart-legend">
          <span className="legend-item">
            <span className="legend-dot" style={{ background: "rgba(42,77,62,0.75)" }} />
            Mit AVD-Förderung: {fmtE(animKapital)}{inflation ? " real" : ""}
          </span>
          <span className="legend-item">
            <span className="legend-dot" style={{ background: "rgba(136,135,128,0.3)" }} />
            Ohne Förderung: {fmtE(animKapOhne)}{inflation ? " real" : ""}
          </span>
        </div>
        {inflation && (
          <div className="tip tip--info" style={{ marginTop: "0.75rem", marginBottom: 0 }}>
            Kaufkraft in heutigen Euros bei angenommener Inflation von 2 % p.a. über {jahre} Jahre. Nominalwert: <strong>{fmtE(kapMitFoerder)}</strong>.
          </div>
        )}
      </div>

      <div className="card" style={{ marginTop: "1rem" }}>
        <div className="section-label">Auszahlungsoptionen ab {rente} Jahren</div>
        <ul className="steps">
          <li className="step">
            <div className="step__num">A</div>
            <div>
              <div className="step__title">Lebenslange Rente</div>
              <div className="step__body">Monatliche Auszahlung bis zum Tod — mit optionaler Garantiezeit von 10 oder 20 Jahren. Hinterbliebene erhalten Zahlungen für die verbleibende Garantiezeit. Besteuerung: persönlicher Einkommensteuersatz (im Ruhestand typisch 15–25 %).</div>
            </div>
          </li>
          <li className="step">
            <div className="step__num">B</div>
            <div>
              <div className="step__title">Auszahlungsplan bis mindestens 85 Jahre</div>
              <div className="step__body">Regelmäßige Entnahmen bis spätestens zum 85. Lebensjahr. Bonus: <strong>bis zu 30 % des Kapitals</strong> können einmalig zu Beginn der Auszahlungsphase entnommen werden — z.B. für größere Anschaffungen.</div>
            </div>
          </li>
          <li className="step">
            <div className="step__num">W</div>
            <div>
              <div className="step__title">Wohnentnahme (Eigenheimkauf)</div>
              <div className="step__body">Entnahme des AVD-Kapitals für selbstgenutztes Wohneigentum — ohne Förderschaden. Entspricht dem bisherigen „Wohnriester". Zulagen bleiben erhalten.</div>
            </div>
          </li>
          <li className="step">
            <div className="step__num">!</div>
            <div>
              <div className="step__title">Vorzeitige Entnahme — Förderschaden</div>
              <div className="step__body">Entnahmen vor dem 65. Lebensjahr (außer Wohnentnahme) sind <strong>förderschädlich</strong>: alle Zulagen und Steuervorteile müssen vollständig zurückgezahlt werden.</div>
            </div>
          </li>
        </ul>
      </div>
    </div>
  );
}
