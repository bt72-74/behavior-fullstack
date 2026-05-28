/**
 * Horizontal bar chart
 * data: Array<{ label: string, value: number }>
 * color: 'green' | 'blue' | 'warn' | 'red'
 */
export default function BarChart({ data, color = 'green' }) {
  const max = Math.max(...data.map((d) => d.value), 1)

  return (
    <div className="bar-chart">
      {data.map((d, i) => (
        <div key={i} className="bar-row">
          <div className="bar-label" title={d.label}>{d.label}</div>
          <div className="bar-track">
            <div
              className={`bar-fill ${color}`}
              style={{ width: `${(d.value / max) * 100}%` }}
            />
          </div>
          <div className="bar-val">
            {d.value > 100
              ? Number(d.value).toLocaleString()
              : Number(d.value).toFixed(1)}
          </div>
        </div>
      ))}
    </div>
  )
}
