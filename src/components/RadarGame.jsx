import { useEffect, useRef, useState } from "react";
import Section from "./Section";
import { Icon } from "./Icons";

const POOL = [
  { title: "Falso Resgate de Pontos Serasa", stat: "+420% hoje", url: "serasa-resgate-pontos.click/pix" },
  { title: "Clone Loja Oficial Black Friday", stat: "Bloqueado em 1.4s", url: "loja-oficial-blackfriday-magalu.shop/oferta-urgente" },
  { title: "Taxa Falsa dos Correios", stat: "+180% nas últimas 3h", url: "correios-taxa-pendente.xyz/pagar" },
  { title: "Conta Nubank Bloqueada", stat: "+95% hoje", url: "nubank-bloqueado-urgente.top/desbloquear" },
  { title: "Restituição Falsa do Gov.br", stat: "Bloqueado em 0.9s", url: "gov-restituicao-ir.online/consulta" },
  { title: "Prêmio Pix Falso", stat: "+310% hoje", url: "premio-pix-gratis.vip/resgate" },
];
const ROUNDS = [
  { real: "https://www.nubank.com.br", fake: "https://www.nubamk.com.br", why: "O link falso troca uma letra: 'nubamk' em vez de 'nubank'. Typosquatting clássico, que passa batido em uma leitura rápida." },
  { real: "https://www.mercadolivre.com.br", fake: "https://www.mercad0livre.com.br", why: "No link falso a letra 'o' foi trocada pelo número zero ('mercad0livre'). Visualmente quase idêntico, mas é outro domínio." },
  { real: "https://www.caixa.gov.br", fake: "https://caixa.gov.br.fgts-saque.top", why: "O domínio real é sempre o final, antes da primeira barra. No falso, quem manda é 'fgts-saque.top'; 'caixa.gov.br' é só um enfeite no início." },
];
const ago = (now, at) => { const s = Math.max(0, Math.floor((now - at) / 1000)); return s < 8 ? "agora" : s < 60 ? `há ${s}s` : `há ${Math.floor(s / 60)} min`; };

function Radar({ onTest }) {
  const [now, setNow] = useState(Date.now());
  const [items, setItems] = useState(() => POOL.slice(0, 4).map((p, i) => ({ ...p, id: i, at: Date.now() - (i * 4 + 2) * 60000 })));
  const [count, setCount] = useState(12840);
  const next = useRef(4);
  useEffect(() => {
    const a = setInterval(() => { setNow(Date.now()); setCount((c) => c + Math.floor(Math.random() * 7) + 1); }, 1000);
    const b = setInterval(() => { const n = next.current++; setItems((it) => [{ ...POOL[n % POOL.length], id: n, at: Date.now() }, ...it].slice(0, 5)); }, 6000);
    return () => { clearInterval(a); clearInterval(b); };
  }, []);
  return (
    <div className="card">
      <div className="flex items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 font-bold"><span className="relative flex h-3 w-3"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-bad opacity-75" /><span className="relative inline-flex h-3 w-3 rounded-full bg-bad" /></span> Radar de Golpes · Brasil</h3>
        <span className="font-mono text-xs text-muted">{count.toLocaleString("pt-BR")} bloqueios hoje</span>
      </div>
      <ul className="mt-4 space-y-3" aria-live="polite">
        {items.map((it) => (
          <li key={it.id} className="rounded-xl border border-line p-3">
            <div className="flex items-start justify-between gap-2"><p className="text-sm font-semibold">{it.title}</p><span className="shrink-0 text-xs text-muted">{ago(now, it.at)}</span></div>
            <p className="mt-0.5 text-xs font-bold text-bad">{it.stat}</p>
            <button className="btn btn-ghost mt-2 !px-3 !py-1.5 text-xs" onClick={() => onTest(it.url)}><Icon n="shield" className="h-3.5 w-3.5" /> Testar esse link no Auditor</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

const flips = () => ROUNDS.map(() => Math.random() < 0.5);

function Game() {
  const [order, setOrder] = useState(flips);
  const [i, setI] = useState(0);
  const [pick, setPick] = useState(null); // "real" | "fake"
  const [score, setScore] = useState(0);
  const done = i >= ROUNDS.length;
  const r = ROUNDS[i];
  const sides = r ? (order[i] ? ["fake", "real"] : ["real", "fake"]) : [];
  const choose = (k) => { if (pick) return; setPick(k); if (k === "real") setScore((s) => s + 1); };
  const reset = () => { setOrder(flips()); setI(0); setPick(null); setScore(0); };
  return (
    <div className="card">
      <h3 className="font-bold">Você cairia nesse golpe?</h3>
      {!done ? (
        <>
          <p className="mt-1 text-sm text-muted">Rodada {i + 1} de {ROUNDS.length} · Clique no link <strong className="text-fg">seguro</strong>.</p>
          <div className="mt-4 grid gap-3">
            {sides.map((k) => {
              const shown = !!pick;
              const good = k === "real";
              return (
                <button key={k} onClick={() => choose(k)} disabled={shown}
                  className={`rounded-xl border p-4 text-left font-mono text-sm break-all transition ${shown ? (good ? "border-ok bg-ok/10" : "border-bad bg-bad/10") : "border-line hover:border-brand"} ${shown && pick === k ? "ring-2 ring-brand" : ""}`}>
                  {r[k]}
                  {shown && <span className={`mt-1 block font-sans text-xs font-bold ${good ? "text-ok" : "text-bad"}`}>{good ? "✔ Link legítimo" : "✖ Link falso"}</span>}
                </button>
              );
            })}
          </div>
          {pick && (
            <div className="mt-4 rounded-xl bg-brand/10 p-3 text-sm" aria-live="polite">
              <p className="font-bold">{pick === "real" ? "Acertou!" : "Quase! Esse era o golpe."}</p>
              <p className="mt-1 text-muted"><span className="font-semibold text-brand">Trico.IA:</span> {r.why}</p>
              <button className="btn mt-3" onClick={() => { setI(i + 1); setPick(null); }}>{i + 1 < ROUNDS.length ? "Próxima rodada" : "Ver resultado"}</button>
            </div>
          )}
        </>
      ) : (
        <div className="mt-4 text-center">
          <p className="text-5xl font-extrabold text-brand">{score}/{ROUNDS.length}</p>
          <p className="mt-2 text-muted">{score === 3 ? "Olho de águia! Você é um guardião digital." : score === 2 ? "Muito bom, mas um detalhe passou. Deixe a Trico.IA conferir por você." : "Esses golpes enganam muita gente. Por isso a Trico.IA existe."}</p>
          <button className="btn mt-4" onClick={reset}>Jogar de novo</button>
        </div>
      )}
    </div>
  );
}

export default function RadarGame({ onTest }) {
  return (
    <Section id="radar" eyebrow="Prevenção ativa" title="Veja o perigo. Treine o olhar." sub="O que está circulando agora no Brasil e um desafio rápido para testar sua atenção.">
      <div className="grid gap-6 lg:grid-cols-2"><Radar onTest={onTest} /><Game /></div>
    </Section>
  );
}
