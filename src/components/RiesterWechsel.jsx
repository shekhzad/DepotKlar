import { useState } from "react";
import SliderRow from "./SliderRow";
import { fmtE, calcGrundzulage, fv, nettoRendite } from "../utils";
import { useUser } from "../UserContext";

const TER_RIESTER = 0.018;
const TER_AVD = 0.002;
const TER_ETF = 0.002;
const RIESTER_ZULAGE_STUFE = 175;

export default function RiesterWechsel() {
  const { kinder } = useUser();
  const [guthaben, setGuthaben] = useState(8000);
  const [beitrag, setBeitrag] = useState(100);
  const [ter, setTer] = useState(1.8);
  const [jahre, setJahre] = useState(25);
  const [rendite, setRendite] = useState(6);

  const renditeJahr = rendite / 100;
  const jahresBeitrag = beitrag * 12;
  const riesterZulage = RIESTER_ZULAGE_STUFE + kinder * 300;
  const avdZulage = calcGrundzulage(jahresBeitrag) + kinder * 300;

  const kapHalten      = fv(guthaben, beitrag + riesterZulage / 12, nettoRendite(renditeJahr, ter / 100), jahre);
  const kapStilllegen  = fv(guthaben, 0,                             nettoRendite(renditeJahr, ter / 100), jahre);
  const kapWechsel     = fv(guthaben, beitrag + avdZulage / 12,      nettoRendite(renditeJahr, TER_AVD),   jahre);
  const kapEigenEtf    = fv(0,        beitrag,                        nettoRendite(renditeJahr, TER_ETF),   jahre);

  const best = Math.max(kapHalten, kapStilllegen, kapWechsel, kapEigenEtf);

  const scenarios = [
    {
      label: "Halten",
      sub: "Riester weiterführen",
      val: kapHalten,
      badge: kapHalten === best ? "badge--green" : "badge--neutral",
      badgeText: kapHalten === best ? "Beste Option" : "Schlechtere Option",
    },
    {
      label: "Stilllegen",
      sub: "Beiträge stoppen",
      val: kapStilllegen,
      badge: "badge--neutral",
      badgeText: "Sicherste Option",
    },
    {
      label: "Ins AVD wechseln",
      sub: "Förderunschädlich ab 2027",
      val: kapWechsel,
      badge: kapWechsel === best ? "badge--green" : "badge--purple",
      badgeText: kapWechsel === best ? "Beste Option" : "Alternative",
    },
    {
      label: "Normales ETF-Depot",
      sub: "Ohne Förderung, ohne Bindung",
      val: kapEigenEtf,
      badge: kapEigenEtf === best ? "badge--green" : "badge--neutral",
      badgeText: kapEigenEtf === best ? "Beste Option" : "Keine Bindung",
    },
  ];

  const isWechselBesser = kapWechsel > kapHalten;
  const diff = Math.abs(kapWechsel - kapHalten);

  return (
    <div>
      <div className="card">
        <div className="section-label">Ihr Riester-Vertrag</div>
        <SliderRow label="Aktuelles Guthaben"    min={0}   max={60000} step={500} value={guthaben} onChange={setGuthaben} display={fmtE(guthaben)} />
        <SliderRow label="Monatlicher Beitrag"   min={0}   max={200}   step={5}   value={beitrag}  onChange={setBeitrag}  display={`${beitrag} €`} />
        <SliderRow label="Jährliche Kosten (TER)" min={0.5} max={3.0}  step={0.1} value={ter}      onChange={setTer}      display={`${ter.toFixed(1)} %`} />
        <SliderRow label="Verbleibende Jahre"    min={5}   max={40}    step={1}   value={jahre}    onChange={setJahre}    display={`${jahre} Jahre`} />
        <SliderRow label="Erwartete Rendite p.a." min={3}  max={10}    step={0.5} value={rendite}  onChange={setRendite}  display={`${rendite} %`} />
      </div>

      <div className="section-label" style={{ marginTop: "0.25rem" }}>4 Szenarien im Vergleich</div>
      <div className="compare-grid">
        {scenarios.map((s) => (
          <div key={s.label} className={`compare-card ${s.val === best ? "compare-card--best" : ""}`}>
            <div className="compare-card__head">{s.label}</div>
            <div className="compare-card__sub">{s.sub}</div>
            <div className="compare-card__val">{fmtE(s.val)}</div>
            <span className={`badge ${s.badge}`}>{s.badgeText}</span>
          </div>
        ))}
      </div>

      {kapEigenEtf === best ? (
        <div className="tip tip--amber">
          <strong>Hinweis: Freies ETF-Depot vorne.</strong> Bei Ihrer Konstellation schlägt ein ungebundenes ETF-Depot alle geförderten Varianten — wegen geringem Guthaben und kurzem Horizont. Mit längerem Anlagehorizont oder mehr Kindern dreht sich das Bild meist zugunsten des AVD.
        </div>
      ) : isWechselBesser ? (
        <div className="tip tip--green">
          <strong>Empfehlung: AVD-Wechsel lohnt sich.</strong> Durch niedrigere Kosten ({ter.toFixed(1)} % → 0,2 %) und höhere AVD-Zulage ergibt der Wechsel ~{fmtE(diff)} mehr Endkapital gegenüber dem Weiterführen des Riester-Vertrags.
        </div>
      ) : (
        <div className="tip tip--amber">
          <strong>Ihr Riester-Vertrag ist konkurrenzfähig.</strong> Bei Ihrer Konstellation (Kinder + Beitragsniveau) lohnt sich der Wechsel nicht zwingend. Bei TER über 2,5 % lohnt er jedoch fast immer — prüfen Sie Ihren tatsächlichen Kostensatz.
        </div>
      )}

      <div className="tip tip--info">
        <strong>Steuervergleich bei Auszahlung:</strong> Normales ETF-Depot → 26,375 % Abgeltungssteuer auf Gewinne. <em>Ausnahme:</em> Nach ≥ 12 Jahren Laufzeit und ab 62 Jahren greift das <strong>Halbeinkünfteverfahren</strong> — nur 50 % der Gewinne sind steuerpflichtig, das ergibt effektiv ~13–21 % Steuerlast. AVD → voller persönlicher Einkommensteuersatz, im Ruhestand jedoch typisch 15–25 %. Kein frühestes Auszahlungsalter, keine Bindung beim freien Depot. Der obige Vergleich zeigt Vorsteuerkapital.
      </div>

      <div className="card" style={{ marginTop: "1rem" }}>
        <div className="section-label">Wichtige Regeln beim Wechsel</div>
        <ul className="steps">
          {[
            ["Übertragen statt kündigen", "Förderunschädlicher Wechsel: alle erhaltenen Zulagen bleiben erhalten. Bei Kündigung müssen sämtliche Zulagen + Steuervorteile zurückgezahlt werden."],
            ["Wechselgebühr prüfen", "In den ersten 5 Jahren nach Vertragsabschluss max. 150 € Wechselgebühr erlaubt. Danach ist der Wechsel kostenlos — gesetzlich garantiert."],
            ["Geringverdiener mit Kindern: genau rechnen", "Für manche Haushalte kann das alte Riester-System durch günstigere Kinderzulagen besser sein. Dieser Rechner zeigt es Ihnen oben."],
            ["Timing: ab 1. Januar 2027", "Riester-Neuverträge sind bis 31.12.2026 noch möglich, aber kaum sinnvoll. Der Wechsel ins AVD ist frühestens ab Januar 2027 möglich."],
            ["Bestandsschutz gilt", "Bestehende Riester-Verträge können unbegrenzt mit der alten Fördersystematik weitergeführt werden. Es besteht kein Zwang zum Wechsel."],
          ].map(([title, body], i) => (
            <li key={i} className="step">
              <div className="step__num">{i + 1}</div>
              <div>
                <div className="step__title">{title}</div>
                <div className="step__body">{body}</div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
