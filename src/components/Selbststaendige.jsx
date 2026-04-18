import { useState } from "react";
import SliderRow from "./SliderRow";
import { fmtE, calcGrundzulage, grenzsteuer } from "../utils";
import { useUser } from "../UserContext";

const OPTIONEN = [
  {
    value: "gew",
    label: "Gewerbetreibende/r (§15 EStG)",
    sub: "Handel, Handwerk, GmbH-Geschäftsführer, Online-Business",
    ok: true,
    msg: "Förderberechtigt. Als Gewerbetreibende/r nach §15 EStG sind Sie seit der Koalitionseinigung März 2026 erstmals direkt förderberechtigt. Voraussetzung: Steuererklärung des Vorjahres muss eingereicht sein.",
  },
  {
    value: "frei",
    label: "Freiberufler/in (§18 EStG)",
    sub: "Arzt, Anwalt, Ingenieur, IT-Berater, Journalist, Steuerberater, Therapeut",
    ok: true,
    msg: "Förderberechtigt. Als Freiberufler/in nach §18 EStG sind Sie seit März 2026 erstmals direkt förderberechtigt. Gilt für alle klassischen freien Berufe mit Steuererklärung.",
  },
  {
    value: "vw",
    label: "Pflichtmitglied Versorgungswerk",
    sub: "Ärztekammer, Rechtsanwaltsversorgung, Architektenkammer, Notare",
    ok: true,
    msg: "Förderberechtigt. Pflichtmitglieder berufsständischer Versorgungswerke sind direkt förderberechtigt — auch ohne gesetzliche Rentenversicherungspflicht.",
  },
  {
    value: "frei_gkv",
    label: "Freiwillig gesetzlich versichert (ohne RV-Pflicht)",
    sub: "Kein Pflichtmitglied in RV oder Versorgungswerk",
    ok: false,
    msg: "Leider nicht direkt förderberechtigt. Freiwillig gesetzlich Versicherte ohne Rentenversicherungspflicht sind ausdrücklich ausgeschlossen. Tipp: Prüfen Sie, ob Sie über einen förderberechtigten Ehepartner mittelbar Anspruch haben.",
  },
  {
    value: "mini",
    label: "Minijob (von Versicherungspflicht befreit)",
    sub: "Befreiung von der Rentenversicherungspflicht beantragt",
    ok: false,
    msg: "Nicht förderberechtigt. Minijobber mit beantragter Befreiung von der RV-Pflicht haben keinen Anspruch. Ohne Befreiung wären Sie als Pflichtversicherter berechtigt.",
  },
];

const STEPS = [
  ["AVD-Vertrag ab 1.1.2027 eröffnen", "Bei einem zertifizierten Anbieter (Bank, Broker). Achtung: Es gibt kein Arbeitgeber-Meldeverfahren — Sie handeln selbst."],
  ["Anbieter zur Zulagebeantragung bevollmächtigen", "Empfohlen: Erteilen Sie Ihrem Anbieter eine Dauervollmacht, damit er jährlich automatisch die Zulage beim Bundeszentralamt für Steuern beantragt."],
  ["Alternativ: Selbst beantragen", "Jährlich beim Bundeszentralamt für Steuern (BZSt) beantragen. Ausschlussfrist: 2 Jahre nach Ende des Beitragsjahres. Frist verpassen = Zulage verloren."],
  ["Steuererklärung: Anlage AV ausfüllen", "Eigenbeiträge als Sonderausgaben nach §10a EStG eintragen. Das Finanzamt führt automatisch eine Günstigerprüfung durch: Zulage oder Steuererstattung — was ist mehr?"],
  ["Nachweis der Förderberechtigung", "Eingereichte Steuererklärung des Vorjahres genügt. Als Gewerbetreibende/r empfiehlt sich die Vorlage des aktuellen Gewerbescheins."],
  ["Jährliche Erinnerung setzen", "Die Zulage fließt nicht automatisch. Stellen Sie eine Jahreserinnerung — entweder für den Eigenantrag oder zur Kontrolle, ob Ihr Anbieter die Vollmacht genutzt hat."],
];

export default function Selbststaendige() {
  const { einkommen, setEinkommen, kinder, setKinder } = useUser();
  const [selected, setSelected] = useState(null);
  const [beitrag, setBeitrag] = useState(150);

  const jahresBeitrag = beitrag * 12;
  const grundzulage = calcGrundzulage(jahresBeitrag);
  const kinderZulage = kinder * 300;
  const gesamtZulage = grundzulage + kinderZulage;
  const gs = grenzsteuer(einkommen);
  // Korrekte Berechnung: Zulage wird vom Sonderausgaben-Abzugsbetrag abgezogen
  const steuerBasis = Math.max(0, Math.min(jahresBeitrag, 2100) - gesamtZulage);
  const steuerVorteil = steuerBasis * gs;
  const gesamtFoerderung = gesamtZulage + steuerVorteil;
  const foerderquote = Math.round((gesamtFoerderung / Math.max(jahresBeitrag, 1)) * 100);

  const opt = OPTIONEN.find((o) => o.value === selected);

  return (
    <div>
      <div className="card">
        <div className="section-label">Förderberechtigungs-Check</div>
        <div className="radio-group">
          {OPTIONEN.map((o) => (
            <label key={o.value} className="radio-opt">
              <input
                type="radio"
                name="einkunft"
                value={o.value}
                checked={selected === o.value}
                onChange={() => setSelected(o.value)}
              />
              <div>
                <span className="radio-opt-label">{o.label}</span>
                <span className="radio-opt-sub">{o.sub}</span>
              </div>
            </label>
          ))}
        </div>

        {opt && (
          <div className={`tip ${opt.ok ? "tip--green" : "tip--red"}`} style={{ marginTop: "1rem" }}>
            {opt.msg}
          </div>
        )}
      </div>

      {opt?.ok && (
        <div className="card">
          <div className="section-label">Ihre persönliche Förderung berechnen</div>
          <SliderRow label="Jahresgewinn (Schätzung)" min={15000} max={150000} step={1000} value={einkommen} onChange={setEinkommen} display={fmtE(einkommen)} />
          <SliderRow label="Monatlicher AVD-Beitrag" min={10} max={200} step={5} value={beitrag} onChange={setBeitrag} display={`${beitrag} €`} />
          <SliderRow label="Kinder mit Kindergeld-Berechtigung" min={0} max={6} step={1} value={kinder} onChange={setKinder} />
          <div className="metrics" style={{ marginTop: "1rem" }}>
            <div className="metric">
              <div className="metric__num metric__num--accent">{fmtE(grundzulage)}</div>
              <div className="metric__label">Grundzulage / Jahr</div>
            </div>
            <div className="metric">
              <div className="metric__num">{fmtE(kinderZulage)}</div>
              <div className="metric__label">Kinderzulage / Jahr</div>
            </div>
            <div className="metric">
              <div className="metric__num">{fmtE(steuerVorteil)}</div>
              <div className="metric__label">Steuerersparnis (§10a EStG)</div>
            </div>
            <div className="metric">
              <div className="metric__num metric__num--accent">{fmtE(gesamtFoerderung)}</div>
              <div className="metric__label">Effektive Gesamtförderung</div>
            </div>
            <div className="metric">
              <div className="metric__num">{foerderquote} %</div>
              <div className="metric__label">Effektive Förderquote</div>
            </div>
            <div className="metric">
              <div className="metric__num">{fmtE(Math.max(0, beitrag - gesamtZulage / 12))} / Mo.</div>
              <div className="metric__label">Netto-Eigenbeitrag</div>
            </div>
          </div>
          <div className="tip tip--info" style={{ marginTop: "0.5rem" }}>
            <strong>Günstigerprüfung:</strong> Das Finanzamt berechnet automatisch, ob der Sonderausgabenabzug oder die Zulage günstiger ist und erstattet die Differenz. Bei höherem Einkommen lohnt sich meist der Steuerabzug mehr.
          </div>
        </div>
      )}

      <div className="card">
        <div className="section-label">Schritt-für-Schritt: So beantragen Selbstständige die Zulage</div>
        <ul className="steps">
          {STEPS.map(([title, body], i) => (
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

      <div className="tip tip--amber">
        <strong>Wichtig:</strong> Im ersten Entwurf des AVRG waren Selbstständige noch vollständig ausgeschlossen. Erst durch die Koalitionseinigung vom März 2026 wurde die Gruppe aufgenommen. Beobachten Sie die finale Bundesrats-Zustimmung und prüfen Sie Ihren genauen Status beim Steuerberater.
      </div>
    </div>
  );
}
