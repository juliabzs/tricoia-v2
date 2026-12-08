import { useEffect, useState } from "react";
import Section, { Switch } from "./Section";
import { Icon } from "./Icons";
import { evaluateDomain, TONE, FT } from "../lib/engine";

const TABS = [["ext", "Extensão", "globe"], ["mobile", "App Mobile", "phone"], ["desktop", "Desktop", "laptop"], ["b2b", "Selo B2B", "shield"]];
const BADGE = { "ALTO RISCO": ["Golpe Detectado", "bg-bad text-white"], "ATENÇÃO": ["Suspeito", "bg-warn text-black"], "SEGURO": ["Seguro", "bg-ok text-white"] };
const hhmm = () => new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

/* ---------- 1. Extensão ---------- */
const SERP = [
  { t: "Mercado Livre — Ofertas do dia", u: "https://www.mercadolivre.com.br/ofertas", d: "Frete grátis em milhares de produtos." },
  { t: "iPhone 15 com 90% OFF — Últimas unidades!", u: "https://mercadolivre-ofertas-hoje.top/iphone-gratis", d: "Aproveite antes que expire. Pague no Pix." },
  { t: "Nubank — Conta digital sem tarifa", u: "https://nubank.com.br", d: "Abra sua conta pelo app, sem burocracia." },
  { t: "Nubank: sua conta foi bloqueada, resgate agora", u: "https://nubank-bloqueado-urgente.top/desbloquear", d: "Regularize seus dados com urgência." },
  { t: "Receita Federal — Consulta de restituição", u: "https://www.gov.br/receitafederal", d: "Serviços oficiais do Governo Federal." },
];
function Extensao() {
  const [on, setOn] = useState(false);
  const [blocked, setBlocked] = useState(null);
  const [bar, setBar] = useState("");
  const [verdict, setVerdict] = useState(null);
  const [opened, setOpened] = useState("");
  const rs = SERP.map((s) => ({ ...s, r: evaluateDomain(s.u) }));
  const open = (s) => { if (on && s.r.level === "ALTO RISCO") setBlocked(s); else { setBlocked(null); setOpened(s.u); } };
  const go = (e) => { e.preventDefault(); const r = evaluateDomain(bar); setVerdict(r.invalid ? { invalid: true } : r); };
  return (
    <div className="mx-auto max-w-2xl">
      <div className="overflow-hidden rounded-xl border border-line bg-card">
        <form onSubmit={go} className="flex items-center gap-2 border-b border-line bg-fg/5 p-2">
          <span className="flex gap-1.5 px-1"><i className="h-3 w-3 rounded-full bg-bad" /><i className="h-3 w-3 rounded-full bg-warn" /><i className="h-3 w-3 rounded-full bg-ok" /></span>
          <label htmlFor="bar" className="sr-only">Barra de endereço</label>
          <input id="bar" className="input !rounded-full !py-1.5 font-mono text-sm" placeholder="Digite uma URL e tecle Enter" value={bar} onChange={(e) => setBar(e.target.value)} />
          <button type="button" onClick={() => setOn(!on)} aria-pressed={on} className={`btn !rounded-full !px-3 !py-1.5 text-xs ${on ? "" : "btn-ghost"}`}><Icon n="shield" className="h-4 w-4" />{on ? "Escudo ativo" : "Ativar Escudo da Extensão"}</button>
        </form>
        {verdict && (
          <div className={`px-4 py-2 text-sm ${verdict.invalid ? "bg-warn/15 text-warn" : on ? `border-b ${TONE[verdict.level].soft}` : "bg-fg/5 text-muted"}`} role="status">
            {verdict.invalid ? "Endereço inválido." : !on ? "Ative o escudo para verificar este endereço." : <><strong className={TONE[verdict.level].t}>{BADGE[verdict.level][0]}</strong> · {verdict.host} · risco {verdict.score}/100</>}
          </div>
        )}
        <div className="relative space-y-5 p-4">
          {rs.map((s) => (
            <div key={s.u}>
              <p className="flex flex-wrap items-center gap-2 font-mono text-xs text-muted">{s.u}
                {on && <span className={`rounded-full px-2 py-0.5 font-sans text-[11px] font-bold ${BADGE[s.r.level][1]}`}>{s.r.level === "SEGURO" ? "✔ " : "⚠ "}{BADGE[s.r.level][0]}</span>}</p>
              <button onClick={() => open(s)} className={`text-left text-lg font-medium text-brand hover:underline ${on && s.r.level === "ALTO RISCO" ? "line-through opacity-70" : ""}`}>{s.t}</button>
              <p className="text-sm text-muted">{s.d}</p>
            </div>
          ))}
          {opened && !blocked && <p className="rounded-lg bg-fg/5 p-2 text-xs text-muted">Abrindo {opened}…</p>}
          {blocked && (
            <div role="alertdialog" aria-label="Acesso bloqueado" className="absolute inset-0 grid place-items-center bg-bad/95 p-6 text-center text-white">
              <div><Icon n="shield" className="mx-auto h-12 w-12" /><p className="mt-2 text-xl font-extrabold">Acesso bloqueado pela Trico.IA</p>
                <p className="mt-1 text-sm">{blocked.r.findings.find((f) => f.type === "bad")?.text}</p>
                <button className="mt-4 rounded-xl bg-white px-4 py-2 font-semibold text-black" onClick={() => setBlocked(null)}>Voltar em segurança</button></div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- 2. Mobile ---------- */
const MSGS = [
  { from: "Correios Rastreio", text: "Sua encomenda está retida. Pague a taxa urgente:", link: "https://correios-taxa-pendente.xyz/pagar" },
  { from: "Mãe", text: "Filho, olha essa promoção que achei:", link: "https://www.magazineluiza.com.br" },
];
function Mobile() {
  const [sheet, setSheet] = useState(null); // {link, step}
  useEffect(() => {
    if (sheet?.step !== "scan") return;
    const t = setTimeout(() => setSheet((s) => (s ? { ...s, step: "done" } : s)), 1500);
    return () => clearTimeout(t);
  }, [sheet?.step]);
  const r = sheet?.step === "done" ? evaluateDomain(sheet.link) : null;
  return (
    <div className="relative mx-auto h-[540px] w-[270px] overflow-hidden rounded-[2.2rem] border-[6px] border-fg/25 bg-[#0b141a] text-white">
      <div className="bg-[#1f2c34] px-4 py-3 text-sm font-semibold">WhatsApp · Conversas</div>
      <div className="space-y-4 p-3 text-[13px]">
        {MSGS.map((m) => (
          <div key={m.link} className="rounded-xl rounded-tl-none bg-[#202c33] p-3">
            <p className="text-xs font-bold text-[#53bdeb]">{m.from}</p>
            <p className="mt-1">{m.text}</p>
            <p className="break-all text-[#53bdeb] underline">{m.link}</p>
            <button onClick={() => setSheet({ link: m.link, step: "share" })} className="mt-2 flex items-center gap-1 text-xs text-white/70"><Icon n="share" className="h-3.5 w-3.5" /> Compartilhar</button>
          </div>
        ))}
        <p className="px-2 text-center text-[11px] text-white/40">Toque em “Compartilhar” em qualquer link.</p>
      </div>
      {sheet && (
        <>
          <button aria-label="Fechar" className="absolute inset-0 bg-black/60" onClick={() => setSheet(null)} />
          <div className="absolute inset-x-0 bottom-0 rounded-t-2xl bg-[#1f2c34] p-4 text-sm">
            {sheet.step === "share" && (
              <div className="space-y-2"><p className="text-xs text-white/60">Compartilhar via</p>
                <button onClick={() => setSheet({ ...sheet, step: "scan" })} className="flex w-full items-center gap-3 rounded-xl bg-white/10 p-3 text-left font-semibold"><span className="grid h-8 w-8 place-items-center rounded-lg bg-[#818cf8] text-black"><Icon n="shield" className="h-4 w-4" /></span>Verificar com Trico.IA</button>
                <p className="flex items-center gap-3 rounded-xl p-3 text-white/40"><Icon n="copy" className="h-4 w-4" /> Copiar link</p></div>
            )}
            {sheet.step === "scan" && <div className="py-6 text-center"><div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-white/20 border-t-[#818cf8]" /><p className="mt-3 text-white/70">Analisando link…</p></div>}
            {r && (
              <div aria-live="polite"><p className={`text-xl font-extrabold ${r.level === "SEGURO" ? "text-[#34d399]" : r.level === "ATENÇÃO" ? "text-[#fbbf24]" : "text-[#f87171]"}`}>{r.level}</p>
                <p className="break-all font-mono text-[11px] text-white/60">{r.host}</p>
                <ul className="mt-2 space-y-1 text-xs">{r.findings.slice(0, 3).map((f, i) => <li key={i}>{f.type === "ok" ? "✔" : f.type === "warn" ? "⚠" : "✖"} {f.text}</li>)}</ul>
                <button onClick={() => setSheet(null)} className="mt-3 w-full rounded-xl bg-white/15 py-2 font-semibold">Fechar</button></div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

/* ---------- 3. Desktop ---------- */
const NET = [["ads-track-br.xyz", "Rastreador"], ["cdn-fake-bank.top", "Phishing"], ["free-pix-premio.vip", "Golpe conhecido"]];
const CLIP = "https://nubank-bloqueado-urgente.top/desbloquear";
function Desktop() {
  const [on, setOn] = useState(true);
  const [log, setLog] = useState([{ t: "09:14:02", h: "ads-track-br.xyz", w: "Rastreador" }, { t: "09:12:47", h: "cdn-fake-bank.top", w: "Phishing" }]);
  const [toast, setToast] = useState(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!on) return;
    const id = setInterval(() => { setN((x) => x + 1); setLog((l) => { const [h, w] = NET[Math.floor(Math.random() * NET.length)]; return [{ t: hhmm(), h, w }, ...l].slice(0, 6); }); }, 4500);
    return () => clearInterval(id);
  }, [on]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 4000); return () => clearTimeout(t); }, [toast]);
  const copy = () => {
    if (on) { setLog((l) => [{ t: hhmm(), h: "nubank-bloqueado-urgente.top", w: "Área de transferência" }, ...l].slice(0, 6)); setToast({ ok: true, m: "Trico.IA bloqueou o link copiado: nubank-bloqueado-urgente.top" }); }
    else setToast({ ok: false, m: "Proteção desligada: link copiado SEM verificação." });
  };
  return (
    <div className="mx-auto max-w-2xl overflow-hidden rounded-xl border border-line bg-[#1b1d2a] text-white">
      <div className="flex items-center justify-between bg-black/30 px-3 py-2 text-xs"><span>Trico.IA — Proteção do Sistema</span><span className="text-white/50">— ▢ ✕</span></div>
      <div className="grid gap-4 p-4 sm:grid-cols-2">
        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-xl bg-white/10 p-3"><div><p className="font-semibold">Proteção de rede</p><p className={`text-xs ${on ? "text-[#34d399]" : "text-white/50"}`}>{on ? "Ativa em tempo real" : "Desligada"}</p></div><Switch on={on} onChange={setOn} label="Proteção de rede em tempo real" /></div>
          <div className="rounded-xl bg-white/10 p-3"><p className="text-xs text-white/60">Simule copiar este link (Ctrl+C):</p><p className="my-2 break-all rounded bg-black/30 p-2 font-mono text-[11px]">{CLIP}</p>
            <button onClick={copy} className="w-full rounded-lg bg-[#818cf8] py-2 text-sm font-semibold text-black">Simular Ctrl+C</button></div>
          <p className="text-xs text-white/60">{n + 214} conexões bloqueadas hoje</p>
        </div>
        <div className="rounded-xl bg-white/10 p-3"><p className="mb-2 text-sm font-semibold">Log de conexões bloqueadas</p>
          <ul className="space-y-1.5 font-mono text-[11px]" aria-live="polite">{log.map((l, i) => <li key={i} className="flex justify-between gap-2"><span className="truncate text-[#f87171]">✖ {l.h}</span><span className="shrink-0 text-white/50">{l.w} · {l.t}</span></li>)}</ul></div>
      </div>
      <div className="relative flex items-center justify-between bg-black/50 px-3 py-2 text-xs">
        <span className="text-white/60">⊞ Iniciar</span>
        <span className="flex items-center gap-3"><span className={`flex items-center gap-1 ${on ? "text-[#34d399]" : "text-[#f87171]"}`}><Icon n="shield" className="h-4 w-4" />{on ? "Protegido" : "Exposto"}</span><span className="text-white/60">{hhmm().slice(0, 5)}</span></span>
        {toast && <div role="status" className={`absolute bottom-12 right-3 w-64 rounded-lg border p-3 text-xs shadow-xl ${toast.ok ? "border-[#34d399] bg-[#10261f]" : "border-[#f87171] bg-[#2a1214]"}`}><p className="font-bold">{toast.ok ? "🛡 Trico.IA" : "⚠ Atenção"}</p><p>{toast.m}</p></div>}
      </div>
    </div>
  );
}

/* ---------- 4. Selo B2B ---------- */
function B2B() {
  const [domain, setDomain] = useState("minhaloja.com.br");
  const [open, setOpen] = useState(false);
  const [hash, setHash] = useState("");
  const [copied, setCopied] = useState(false);
  const clean = domain.trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "") || "seusite.com.br";
  const r = evaluateDomain(clean);
  const okDomain = !r.invalid && r.level === "SEGURO";
  const snippet = `<script src="https://cdn.trico.ia/seal.js" data-domain="${clean}" async></script>`;
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    const sub = globalThis.crypto?.subtle;
    if (sub) sub.digest("SHA-256", new TextEncoder().encode(`${clean}|trico-ia|${new Date().toISOString().slice(0, 10)}`)).then((b) => setHash([...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join(""))).catch(() => setHash("indisponível"));
    else setHash("indisponível neste navegador");
    return () => window.removeEventListener("keydown", onKey);
  }, [open, clean]);
  const copy = async () => { try { await navigator.clipboard.writeText(snippet); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { setCopied(false); } };
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="card">
        <label htmlFor="dom" className="text-sm text-muted">Domínio da empresa</label>
        <input id="dom" className="input mt-1 font-mono" value={domain} onChange={(e) => setDomain(e.target.value)} />
        <div className="mt-5 rounded-xl border border-dashed border-line p-6 text-center">
          <p className="mb-3 text-xs text-muted">Pré-visualização no rodapé do site de {clean}</p>
          <button onClick={() => setOpen(true)} className="inline-flex items-center gap-2 rounded-full border border-ok/50 bg-ok/10 px-4 py-2 text-sm font-semibold text-ok transition hover:scale-105"><Icon n="shield" className="h-4 w-4" /> Verificado pela Trico.IA</button>
        </div>
        <pre className="mt-4 overflow-x-auto rounded-xl bg-black/40 p-3 text-xs text-white"><code>{snippet}</code></pre>
        <button className="btn btn-ghost mt-2" onClick={copy}><Icon n="copy" className="h-4 w-4" />{copied ? "Copiado!" : "Copiar snippet HTML"}</button>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4" onClick={() => setOpen(false)}>
          <div role="dialog" aria-modal="true" aria-label="Certificado de autenticidade" className="card w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3"><span className={`grid h-12 w-12 place-items-center rounded-xl ${okDomain ? "bg-ok/15 text-ok" : "bg-bad/15 text-bad"}`}><Icon n={okDomain ? "shield" : "alert"} className="h-7 w-7" /></span>
              <div><p className="font-bold">Certificado de Autenticidade</p><p className="text-xs text-muted">Emitido pela Trico.IA</p></div></div>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between gap-3"><dt className="text-muted">Domínio</dt><dd className="font-mono">{clean}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted">Status</dt><dd className={`font-bold ${okDomain ? FT.ok : FT.bad}`}>{okDomain ? "Autêntico e verificado" : "Não verificável"}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted">Última verificação</dt><dd>{new Date().toLocaleDateString("pt-BR")}</dd></div>
              <div><dt className="text-muted">Hash SHA-256</dt><dd className="mt-1 break-all rounded bg-fg/5 p-2 font-mono text-[11px]">{hash || "calculando…"}</dd></div>
            </dl>
            <div className="mt-4 flex gap-2"><button className="btn flex-1" onClick={copy}><Icon n="copy" className="h-4 w-4" />{copied ? "Copiado!" : "Copiar snippet"}</button><button className="btn btn-ghost" onClick={() => setOpen(false)}>Fechar</button></div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Ecossistema() {
  const [tab, setTab] = useState("ext");
  const View = { ext: Extensao, mobile: Mobile, desktop: Desktop, b2b: B2B }[tab];
  return (
    <Section id="ecossistema" eyebrow="Ecossistema" title="Uma proteção. Todas as telas." sub="Teste cada plataforma funcionando de verdade, dentro da apresentação.">
      <div role="tablist" aria-label="Plataformas" className="mb-6 flex flex-wrap justify-center gap-2">
        {TABS.map(([k, l, ic]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition ${tab === k ? "border-brand bg-brand text-[var(--on-brand)]" : "border-line text-muted hover:text-fg"}`}><Icon n={ic} className="h-4 w-4" />{l}</button>
        ))}
      </div>
      <div role="tabpanel" key={tab}><View /></div>
    </Section>
  );
}
