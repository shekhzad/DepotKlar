export default function SliderRow({ label, min, max, step, value, onChange, display }) {
  const fillPct = ((value - min) / (max - min)) * 100;
  const trackStyle = {
    background: `linear-gradient(to right, var(--accent) ${fillPct}%, var(--surface-3) ${fillPct}%)`,
  };

  return (
    <div className="slider-row">
      <span className="slider-label">{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={trackStyle}
      />
      <span className="slider-val">{display ?? value}</span>
    </div>
  );
}
