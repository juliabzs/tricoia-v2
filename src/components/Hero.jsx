import { Icon } from "./Icons";

const STATS = [["< 2.5s", "para analisar qualquer link"], ["8+", "marcas brasileiras monitoradas"], ["4", "plataformas: web, extensão, mobile, desktop"]];

export default function Hero() {
  return (
    <div id="top" style={{ background: "radial-gradient(ellipse at top, color-mix(in oklab, var(--brand) 22%, transparent), transparent 65%)" }}>
      <div className="mx-auto max-w-6xl px-4 py-16 text-center sm:py-24">
        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-3 py-1 text-xs font-medium text-muted">
          <span className="h-2 w-2 animate-pulse rounded-full bg-ok" /> Versão 2.0 · Ecossistema completo
        </span>
        <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-extrabold leading-tight sm:text-6xl">
          Antes do clique, <span className="bg-gradient-to-r from-brand to-ok bg-clip-text text-transparent">a Trico.IA já checou.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-muted">
          Inteligência Artificial que detecta golpes, clones de bancos e links disfarçados, e protege você e a sua família em qualquer dispositivo.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href="#auditor" className="btn"><Icon n="shield" className="h-4 w-4" /> Analisar um link agora</a>
          <a href="#ecossistema" className="btn btn-ghost">Ver o ecossistema</a>
        </div>
        <dl className="mx-auto mt-12 grid max-w-3xl gap-3 sm:grid-cols-3">
          {STATS.map(([n, l]) => (
            <div key={n} className="card !p-4"><dt className="text-2xl font-extrabold text-brand">{n}</dt><dd className="text-sm text-muted">{l}</dd></div>
          ))}
        </dl>
        <p className="mt-6 text-xs text-muted">Tech &amp; Studio TechLab · Ideathon FIAP + Start by Alura 2026</p>
      </div>
    </div>
  );
}
