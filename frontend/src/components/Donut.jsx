/**
 * Donut / Ring chart component
 */
export default function Donut({ value, max = 100, color, size = 80, stroke = 7 }) {
  const r      = (size - stroke) / 2
  const circ   = 2 * Math.PI * r
  const filled = (Math.min(value, max) / max) * circ

  return (
    <svg width={size} height={size}>
      <circle
        cx={size / 2} cy={size / 2} r={r}
        fill="none" stroke="var(--border)" strokeWidth={stroke}
      />
      <circle
        cx={size / 2} cy={size / 2} r={r}
        fill="none" stroke={color} strokeWidth={stroke}
        strokeDasharray={`${filled} ${circ}`}
        strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        style={{ transition: 'stroke-dasharray 1s ease' }}
      />
    </svg>
  )
}
