import { Icon } from "./Icons";

const LINKS = [["auditor", "Auditor"], ["sentinela", "Sentinela"], ["radar", "Radar & Jogo"], ["familia", "Família"], ["ecossistema", "Ecossistema"]];
const THEMES = [["dark", "Escuro", "moon"], ["light", "Claro", "sun"], ["senior", "Sênior", "eye"]];

export default function Navbar({ theme, setTheme }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3">
        <a href="#top" className="flex items-center gap-2 text-lg font-bold">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-[var(--on-brand)]"><Icon n="shield" /></span>
          <span>TRICO<span className="text-brand">.IA</span></span>
        </a>
        <div role="radiogroup" aria-label="Tema da interface" className="flex rounded-xl border border-line p-1 md:order-3">
          {THEMES.map(([k, label, ic]) => (
            <button key={k} role="radio" aria-checked={theme === k} onClick={() => setTheme(k)} title={`Modo ${label}`}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${theme === k ? "bg-brand text-[var(--on-brand)]" : "text-muted hover:text-fg"}`}>
              <Icon n={ic} className="h-4 w-4" /> <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>
        <nav aria-label="Seções" className="flex w-full gap-1 overflow-x-auto md:order-2 md:w-auto">
          {LINKS.map(([id, label]) => (
            <a key={id} href={`#${id}`} className="whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium text-muted transition hover:bg-fg/5 hover:text-fg">{label}</a>
          ))}
        </nav>
      </div>
    </header>
  );
}
