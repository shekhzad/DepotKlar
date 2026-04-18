import { useState, useEffect, useRef } from "react";
import SliderRow from "./SliderRow";
import { fmt, fmtE, fv, nettoRendite } from "../utils";

const ANBIETER = [
  { name: "Selbst-ETF (0,2 %)", ter: 0.002, color: "#2a4d3e" },
  { name: "Neobroker AVD (0,5 %)", ter: 0.005, color: "#4a7c63" },
  { name: "Standarddepot (1,0 %)", ter: 0.01, color: "#c8872a" },
  { name: "Aktiver Fonds (1,8 %)", ter: 0.018, color: "#c04040" },
  { name: "Versicherungs-AVD (2,5 %)", ter: 0.025, color: "#8b2a2a" },
];

export default function KostenFalle() {
  const [beitrag, setBeitrag] = useState(150);
  const [jahre, setJahre] = useState(30);
  const [rendite, setRendite] = useState(6);
  const chartRef = useRef(null);
  const chartInst = useRef(null);

  const r = rendite / 100;
  const vals = ANBIETER.map((a) => ({ ...a, val: fv(0, beitrag, nettoRendite(r, a.ter), jahre) }));
  const best = vals[0].val;

  useEffect(() => {
    const canvas = chartRef.current;
    if (!canvas || typeof window.Chart === "undefined") return;

    const labels = [];
    const steps = Math.min(jahre, 8);
    for (let s = 1; s <= steps; s++) {
      labels.push(Math.round((jahre / steps) * s) + " J.");
    }

    const datasets = ANBIETER.map((a) => ({
      label: a.name,
      data: labels.map((_, i) => {
        const y = Math.round((jahre / steps) * (i + 1));
        return fv(0, beitrag, nettoRendite(r, a.ter), y);
      }),
      borderColor: a.color,
      backgroundColor: "transparent",
      borderWidth: a.ter === 0.002 ? 2.5 : 1.5,
      pointRadius: 0,
      tension: 0.35,
    }));

    if (chartInst.current) chartInst.current.destroy();
    const instance = new window.Chart(canvas, {
      type: "line",
      data: { labels, datasets },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: (d) => d.dataset.label + ": " + fmtE(d.raw) } } },
        scales: {
          x: { grid: { color: "rgba(0,0,0,0.05)" }, ticks: { color: "#88877f", font: { size: 11, family: "DM Sans" } } },
          y: { grid: { color: "rgba(0,0,0,0.05)" }, ticks: { color: "#88877f", font: { size: 11, family: "DM Sans" }, callback: (v) => fmt(v) + " €" } },
        },
      },
    });
    chartInst.current = instance;
    return () => { instance.destroy(); };
  }, [beitrag, jahre, rendite]);

  return (
    <div>
      <div className="card">
        <div className="section-label">Parameter</div>
        <SliderRow label="Monatlicher Beitrag" min={25} max={200} step={5} value={beitrag} onChange={setBeitrag} display={`${beitrag} €`} />
        <SliderRow label="Anlagehorizont" min={10} max={40} step={1} value={jahre} onChange={setJahre} display={`${jahre} Jahre`} />
        <SliderRow label="Rendite p.a. (vor Kosten)" min={3} max={9} step={0.5} value={rendite} onChange={setRendite} display={`${rendite} %`} />
      </div>

      <div className="metrics">
        <div className="metric">
          <div className="metric__num metric__num--accent">{fmtE(vals[0].val)}</div>
          <div className="metric__label">Selbst-ETF (0,2 % Kosten)</div>
        </div>
        <div className="metric">
          <div className="metric__num">{fmtE(vals[2].val)}</div>
          <div className="metric__label">Standarddepot (1,0 % Kosten)</div>
        </div>
        <div className="metric">
          <div className="metric__num metric__num--red">{fmtE(vals[0].val - vals[2].val)}</div>
          <div className="metric__label">Unterschied Selbst-ETF vs. Standard</div>
        </div>
        <div className="metric">
          <div className="metric__num metric__num--red">{fmtE(vals[0].val - vals[4].val)}</div>
          <div className="metric__label">vs. teuerstem Anbieter</div>
        </div>
      </div>

      <div className="card">
        <div className="section-label">Anbieter-Vergleich nach {jahre} Jahren</div>
        {vals.map((a) => {
          const pct = Math.round((a.val / best) * 100);
          const badge = a.ter <= 0.005 ? "badge--green" : a.ter <= 0.01 ? "badge--amber" : "badge--red";
          const label = a.ter <= 0.005 ? "Empfohlen" : a.ter <= 0.01 ? "Akzeptabel" : "Teuer";
          return (
            <div key={a.name} className="anbieter-row">
              <div className="anbieter-name">{a.name}</div>
              <div className="anbieter-bars">
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", color: "var(--ink-3)", marginBottom: "3px" }}>
                  <span>{(a.ter * 100).toFixed(1)} % TER</span>
                  <span>{fmtE(a.val)}</span>
                </div>
                <div className="mini-bar-wrap">
                  <div className="mini-bar" style={{ width: `${pct}%`, background: a.color }} />
                </div>
              </div>
              <span className={`badge ${badge}`}>{label}</span>
            </div>
          );
        })}
      </div>

      <div className="card">
        <div className="section-label">Kapitalentwicklung nach Anbietertyp</div>
        <div className="chart-wrap" style={{ height: "220px" }}>
          <canvas ref={chartRef} />
        </div>
        <div className="chart-legend">
          {ANBIETER.map((a) => (
            <span key={a.name} className="legend-item">
              <span className="legend-line" style={{ background: a.color }} />
              {a.name}
            </span>
          ))}
        </div>
      </div>

      <div className="tip tip--info">
        <strong>Empfehlung:</strong> Wählen Sie die Selbstentscheider-Variante mit einem breit gestreuten ETF (MSCI World oder FTSE All World). Die staatliche Förderung erhalten Sie in allen Varianten identisch — nur die Kosten unterscheiden sich. Das Standarddepot mit 1 % Kostendeckel schützt Einsteiger, ist aber kein Schnäppchen.
      </div>

      <div className="card" style={{ marginTop: "1rem" }}>
        <div className="section-label">Gesetzlicher Kostenrahmen</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 8, marginBottom: "1rem" }}>
          <div className="metric">
            <div className="metric__num metric__num--accent">1,0 %</div>
            <div className="metric__label">Max. TER — Standardprodukt (gesetzl. Deckel)</div>
          </div>
          <div className="metric">
            <div className="metric__num">150 €</div>
            <div className="metric__label">Max. Wechselgebühr in ersten 5 Jahren</div>
          </div>
          <div className="metric">
            <div className="metric__num metric__num--accent">0 €</div>
            <div className="metric__label">Wechselgebühr ab Jahr 6 (gesetzl. garantiert)</div>
          </div>
        </div>
        <div className="tip tip--green" style={{ margin: 0 }}>
          <strong>Gesetz schützt Verbraucher:</strong> Der 1 %-Kostendeckel gilt nur für das staatliche Standardprodukt. Selbstentscheider-ETF-Varianten können günstiger sein — prüfen Sie immer die tatsächliche TER Ihres gewählten ETFs.
        </div>
      </div>

      <div className="card" style={{ marginTop: "1rem" }}>
        <div className="section-label">Konkrete Anbieter ab 1.1.2027</div>
        <ul className="steps">
          {[
            ["Neobroker (günstigste Option)", "Trade Republic, Scalable Capital, finanzen.net Zero und Bitpanda planen AVD-Angebote. Sparplan-Kosten oft 0 €, TER des ETFs typisch 0,2 %. Scalable Capital und finanzen.net Zero ermöglichen bereits Vorregistrierung — empfehlenswert um ab Tag 1 dabei zu sein.", "badge--green", "~0,2 % TER"],
            ["Direktbanken", "DKB und ING werden voraussichtlich AVD anbieten. Günstige Konditionen, bewährte Plattformen, keine Beratungskosten. TER 0,2–0,5 % je nach ETF-Wahl.", "badge--amber", "~0,2–0,5 % TER"],
            ["Filialbanken & Versicherungen", "Commerzbank, Sparkassen, Volksbanken und Versicherungsgesellschaften. Beratungsleistung inbegriffen, aber deutlich höhere Kosten. Oft nah am 1 %-Deckel oder darüber (als Versicherungs-AVD).", "badge--red", "1,0–2,5 % TER"],
          ].map(([title, body, badge, cost], i) => (
            <li key={i} className="step" style={{ alignItems: "flex-start" }}>
              <div className="step__num">{i + 1}</div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 3 }}>
                  <div className="step__title">{title}</div>
                  <span className={`badge ${badge}`}>{cost}</span>
                </div>
                <div className="step__body">{body}</div>
              </div>
            </li>
          ))}
        </ul>
        <div className="tip tip--amber" style={{ marginTop: "0.75rem", marginBottom: 0 }}>
          <strong>Frühzeitig vorregistrieren:</strong> Scalable Capital und finanzen.net Zero nehmen bereits Vorregistrierungen entgegen. Wer sich jetzt einträgt, vermeidet Warteschlangen zum Start am 1.1.2027 und verschenkt keine Fördermonate.
        </div>
      </div>
    </div>
  );
}
