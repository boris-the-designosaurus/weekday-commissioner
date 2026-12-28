import './summary.css'

type Metric = { label: string; value: string | number; prefix?: string; detail?: string }

export function SummaryCard({ title = 'Summary', metrics }: { title?: string; metrics: Metric[] }) {
  return <section className="wc-summary">
    <h2>{title}</h2>
    <dl>{metrics.map(({ label, value, detail, prefix }) =>
      <div key={label}>
        <dt title={label}>{label}</dt>
        <dd>{prefix && <span className="wc-metric-prefix">{prefix}</span>}{value}</dd>
        {detail && <dd className="wc-summary-detail">{detail}</dd>}
      </div>
    )}</dl>
  </section>
}
