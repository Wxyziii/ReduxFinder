interface ConfidenceBarProps {
  value: number;
}

function getShade(value: number) {
  if (value >= 90) return "var(--conf-90)";
  if (value >= 80) return "var(--conf-80)";
  if (value >= 70) return "var(--conf-70)";
  if (value >= 50) return "var(--conf-50)";
  return "var(--conf-low)";
}

export function ConfidenceBar({ value }: ConfidenceBarProps) {
  const shade = getShade(value);

  return (
    <div className="conf-bar-group">
      <div className="conf-bar">
        <div className="conf-fill" style={{ width: `${value}%`, background: shade }} />
      </div>
      <div className="conf-label" style={{ color: shade }}>
        {value}%
      </div>
    </div>
  );
}
