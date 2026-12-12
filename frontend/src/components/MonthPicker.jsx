import { MONTHS } from '../utils';

export default function MonthPicker({ value, onChange }) {
  const shift = (d) => {
    let m = value.month + d, y = value.year;
    if (m < 1) { m = 12; y--; } else if (m > 12) { m = 1; y++; }
    onChange({ year: y, month: m });
  };
  return (
    <div className="monthpick">
      <button className="btn ghost sm" onClick={() => shift(-1)} aria-label="Previous month">‹</button>
      <span>{MONTHS[value.month - 1]} {value.year}</span>
      <button className="btn ghost sm" onClick={() => shift(1)} aria-label="Next month">›</button>
    </div>
  );
}
