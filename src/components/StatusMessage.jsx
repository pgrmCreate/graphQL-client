export function StatusMessage({ title, description, action }) {
  return (
    <section className="status-panel" aria-live="polite">
      <h2>{title}</h2>
      {description ? <p>{description}</p> : null}
      {action ? <div className="status-action">{action}</div> : null}
    </section>
  )
}
