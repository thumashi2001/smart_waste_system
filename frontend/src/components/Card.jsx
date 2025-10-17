export default function Card({ title, action, className = "", children }) {
  return (
    <section className={`card ${className}`}>
      {(title || action) && (
        <div className="card-head">
          {title ? <h3>{title}</h3> : <div />}
          {action ? <div className="card-action">{action}</div> : null}
        </div>
      )}
      <div className="card-body">{children}</div>
    </section>
  );
}
