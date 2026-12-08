import { useEffect, useRef, useState } from "react";
import Section from "./Section";
import { Icon } from "./Icons";
import { evaluateDomain, speechText, whatsappText, TONE, FT } from "../lib/engine";

const SCAN_MS = 2500; // varredura de 2.5s, sem cooldown
const STEPS = [[0, "Resolvendo DNS e WHOIS…"], [20, "Validando certificado TLS…"], [40, "Rastreando cadeia de redirecionamentos…"], [60, "Comparando com marcas oficiais (anti-typosquatting)…"], [80, "Analisando gatilhos psicológicos (NLP)…"], [95, "Gerando veredito…"]];
const EXAMPLES = ["itau-seguranca-app.top/login", "bit.ly/promo-pix", "nubank-bloqueado-urgente.top", "https://www.nubank.com.br"];
const FICON = { ok: "check", warn: "alert", bad: "x" };

export default function TricoAI({ senior, pending, onPendingDone }) {
  const [url, setUrl] = useState("");
  const [progress, setProgress] = useState(0);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const timer = useRef(null);

  useEffect(() => () => { clearInterval(timer.current); window.speechSynthesis?.cancel(); }, []);

  const run = (value) => {
    const v = (value ?? url).trim();
    clearInterval(timer.current);
    window.speechSynthesis?.cancel();
    if (!v) { setError("Digite um endereço para analisar."); return; }
    const r = evaluateDomain(v);
    if (r.invalid) { setError("Endereço inválido. Exemplo: banco-seguro.com.br/login"); setResult(null); return; }
    setError(""); setResult(null); setScanning(true); setProgress(0);
    const t0 = Date.now();
    timer.current = setInterval(() => {
      const p = Math.min(100, ((Date.now() - t0) / SCAN_MS) * 100);
      setProgress(p);
      if (p >= 100) { clearInterval(timer.current); setScanning(false); setResult(r); }
    }, 50);
  };

  // Radar -> Auditor com 1 clique
  useEffect(() => {
    if (pending) { setUrl(pending); run(pending); onPendingDone?.(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pending]);

  const speak = (txt) => {
    const s = window.speechSynthesis;
    if (!s) { setError("Seu navegador não suporta leitura em voz alta."); return; }
    s.cancel();
    const u = new SpeechSynthesisUtterance(txt);
    u.lang = "pt-BR"; u.rate = 0.9;
    s.speak(u);
  };

  const step = [...STEPS].reverse().find(([t]) => progress >= t)?.[1];
  const tn = result && TONE[result.level];

  return (
    <Section id="auditor" eyebrow="Auditor com IA" title="Cole o link. Receba o veredito." sub="Typosquatting, links encurtados, gatilhos psicológicos e mais, em menos de 3 segundos.">
      <div className="card">
        <form onSubmit={(e) => { e.preventDefault(); run(); }} className="flex flex-col gap-3 sm:flex-row">
          <label htmlFor="url" className="sr-only">Endereço do site</label>
          <input id="url" className="input font-mono" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="ex.: itau-seguranca-app.top/login" autoComplete="off" />
          <button className="btn sm:w-48" disabled={scanning}><Icon n="shield" className="h-4 w-4" /> {scanning ? "Analisando…" : "Auditar link"}</button>
        </form>
        <div className="mt-3 flex flex-wrap gap-2">
          {EXAMPLES.map((e) => (
            <button key={e} type="button" disabled={scanning} onClick={() => { setUrl(e); run(e); }} className="rounded-full border border-line px-3 py-1 font-mono text-xs text-muted transition hover:text-fg disabled:opacity-50">{e}</button>
          ))}
        </div>
        {error && <p role="alert" className="mt-3 text-sm text-bad">{error}</p>}

        {scanning && (
          <div className="mt-6" aria-live="polite">
            <div className="h-3 overflow-hidden rounded-full bg-fg/10"><div className="h-full rounded-full bg-gradient-to-r from-brand to-ok" style={{ width: `${progress}%` }} /></div>
            <p className="mt-2 flex justify-between font-mono text-sm text-muted"><span>{step}</span><span>{Math.round(progress)}%</span></p>
          </div>
        )}

        {result && (
          <div className={`mt-6 rounded-2xl border p-5 ${tn.soft}`} aria-live="polite">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div><p className="text-xs uppercase tracking-widest text-muted">Veredito para</p><p className="break-all font-mono text-sm">{result.host}</p></div>
              <div className="text-right"><p className={`text-2xl font-extrabold ${tn.t}`}>{result.level}</p><p className="text-sm text-muted">Risco {result.score}/100</p></div>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-fg/10"><div className={`h-full ${tn.bg}`} style={{ width: `${Math.max(result.score, 4)}%` }} /></div>

            {result.chain && (
              <div className="mt-4 rounded-xl border border-line bg-bg p-3">
                <p className="text-sm font-semibold"><Icon n="link" className="mr-1 inline h-4 w-4" />Cadeia de redirecionamento (simulada)</p>
                <ol className="mt-2 space-y-1 font-mono text-xs">
                  {result.chain.map((h, i) => (
                    <li key={i} className={`break-all ${i === result.chain.length - 1 ? "font-bold text-bad" : "text-muted"}`}>
                      {i + 1}. {h}{i === result.chain.length - 1 && "  ← destino oculto"}
                    </li>
                  ))}
                </ol>
              </div>
            )}

            <ul className="mt-4 space-y-2">
              {result.findings.map((f, i) => (
                <li key={i} className={`flex items-start gap-2 text-sm ${FT[f.type]}`}><Icon n={FICON[f.type]} className="mt-0.5 h-4 w-4 shrink-0" /><span className="text-fg">{f.text}</span></li>
              ))}
            </ul>

            {result.triggers.length > 0 && (
              <div className="mt-4"><p className="text-sm font-semibold">Gatilhos de urgência artificial:</p>
                <div className="mt-1 flex flex-wrap gap-2">{result.triggers.map((t) => <span key={t} className="rounded-full bg-warn/20 px-3 py-1 text-xs font-bold uppercase text-warn">{t}</span>)}</div>
              </div>
            )}

            <div className="mt-5 flex flex-wrap gap-3">
              {result.level === "ALTO RISCO" && (
                <a className="btn" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(whatsappText(result))}`}>
                  <Icon n="chat" className="h-4 w-4" /> Alertar a família no WhatsApp
                </a>
              )}
              {senior && <button className="btn btn-ghost" onClick={() => speak(speechText(result))}><Icon n="speaker" className="h-4 w-4" /> Ouvir Diagnóstico (Áudio)</button>}
            </div>
          </div>
        )}
      </div>
    </Section>
  );
}
