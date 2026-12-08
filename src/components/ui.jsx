export function Switch({ checked, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 cursor-pointer rounded-full border transition ${checked ? 'border-ok bg-ok' : 'border-line bg-surface2'}`}>
      <span className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-5' : ''}`} />
    </button>
  );
}

export function Section({ id, title, intro, children }) {
  return (
    <section id={id} className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-14 sm:py-20">
      <div className="mb-8 max-w-2xl">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>
        {intro && <p className="mt-2 text-muted">{intro}</p>}
      </div>
      {children}
    </section>
  );
}

export const levelStyle = (level) =>
  level === 'ALTO RISCO' ? { c: 'text-bad', box: 'border-bad/40 bg-bad/10' }
  : level === 'ATENÇÃO' ? { c: 'text-warn', box: 'border-warn/40 bg-warn/10' }
  : { c: 'text-ok', box: 'border-ok/40 bg-ok/10' };
