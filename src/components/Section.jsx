export default function Section({ id, eyebrow, title, sub, children }) {
  return (
    <section id={id} className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
      <p className="text-xs font-semibold uppercase tracking-widest text-brand">{eyebrow}</p>
      <h2 className="mt-1 text-2xl font-bold sm:text-3xl">{title}</h2>
      {sub && <p className="mt-2 max-w-2xl text-muted">{sub}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

export function Switch({ on, onChange, label, disabled }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={() => onChange(!on)}
      className={`relative h-7 w-12 shrink-0 rounded-full border border-line transition disabled:opacity-40 ${on ? "bg-ok" : "bg-fg/20"}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? "left-6" : "left-0.5"}`} />
    </button>
  );
}
