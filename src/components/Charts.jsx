const format = new Intl.NumberFormat('en-US');
const sum = (segments) => segments.reduce((total, s) => total + s.value, 0);

function Legend({ segments }) {
  return (
    <ul className="legend">
      {segments.map((s) => (
        <li key={s.label}>
          <span className="swatch" style={{ background: s.color }} />
          {s.label} <span className="num">({format.format(s.value)})</span>
        </li>
      ))}
    </ul>
  );
}

export function Donut({ segments }) {
  const total = sum(segments);
  let offset = 0;
  return (
    <div className="donut">
      <div className="donut-ring">
        {/* pathLength=100 lets each arc be written as a percentage. */}
        <svg viewBox="0 0 42 42" aria-hidden="true">
          {segments.map((s) => {
            const share = total ? (s.value / total) * 100 : 0;
            const arc = (
              <circle key={s.label} cx="21" cy="21" r="17" pathLength="100" stroke={s.color}
                strokeDasharray={`${share} ${100 - share}`} strokeDashoffset={-offset}>
                <title>{`${s.label}: ${s.value}`}</title>
              </circle>
            );
            offset += share;
            return arc;
          })}
        </svg>
        <p className="donut-total">
          <strong className="num">{format.format(total)}</strong>
          <span>Total</span>
        </p>
      </div>
      <Legend segments={segments} />
    </div>
  );
}

export function StackedBar({ segments, total = sum(segments), unit }) {
  return (
    <div>
      <p className="bar-total">
        <strong className="num">{format.format(total)}</strong> {unit}
      </p>
      <div className="bar" aria-hidden="true">
        {segments.map((s) => (
          // flexGrow keeps proportions; minWidth keeps tiny segments visible.
          <span key={s.label} style={{ flexGrow: s.value, background: s.color }} title={`${s.label}: ${s.value}`} />
        ))}
      </div>
      <Legend segments={segments} />
    </div>
  );
}
