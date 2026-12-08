import { useEffect, useRef, useState } from "react";
import Section, { Switch } from "./Section";
import { Icon } from "./Icons";

const SAFE = ["google.com","youtube.com","github.com","gov.br","globo.com","uol.com.br","nubank.com.br","itau.com.br","mercadolivre.com.br","wikipedia.org","linkedin.com","fiap.com.br","alura.com.br","netflix.com","spotify.com","correios.com.br","magazineluiza.com.br","americanas.com.br","olx.com.br","ifood.com.br","instagram.com","whatsapp.com"];
const SITES = [{ host: "itau-atualiza-cadastro.top", s: "bad" }, { host: "clube-do-bem-descontos.com.br", s: "warn" }, ...SAFE.map((host) => ({ host, s: "ok" }))];
const FILTERS = [["all", "Todos (24)"], ["ok", "Seguros (22)"], ["warn", "Cert. expirado (1)"], ["bad", "Phishing (1)"]];
const PERMS = [["hist", "Histórico de navegação", "Audita os sites visitados nas últimas 24h"], ["sms", "Links de SMS/WhatsApp", "Verifica links recebidos em mensagens"], ["block", "Bloqueio preventivo", "Bloqueia golpes sem pedir confirmação"]];
const ST = { ok: ["text-ok", "check"], warn: ["text-warn", "alert"], bad: ["text-bad", "x"] };

export default function Sentinela() {
  const [on, setOn] = useState(true);
  const [perms, setPerms] = useState({ hist: true, sms: true, block: true });
  const [time, setTime] = useState("21:00");
  const [phase, setPhase] = useState("idle");
  const [pct, setPct] = useState(0);
  const [filter, setFilter] = useState("all");
  const timer = useRef(null);
  useEffect(() => () => clearInterval(timer.current), []);

  const simulate = () => {
    clearInterval(timer.current);
    setPhase("scan"); setPct(0); setFilter("all");
    const t0 = Date.now();
    timer.current = setInterval(() => {
      const p = Math.min(100, ((Date.now() - t0) / 2500) * 100);
      setPct(p);
      if (p >= 100) { clearInterval(timer.current); setPhase("done"); }
    }, 50);
  };
  const note = (s) => s === "ok" ? "Certificado válido · reputação limpa" : s === "warn" ? "Certificado TLS expirou há 3 dias" : perms.block ? "Phishing bloqueado silenciosamente às 14:32" : "Phishing detectado (bloqueio preventivo desligado)";
  const list = SITES.filter((x) => filter === "all" || x.s === filter);

  return (
    <Section id="sentinela" eyebrow="Modo Sentinela" title="Proteção automática, em segundo plano." sub="A Trico.IA audita seus acessos todos os dias, sem você precisar lembrar.">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div><p className="font-semibold">Monitoramento automático</p><p className={`text-sm ${on ? "text-ok" : "text-muted"}`}>{on ? "Ativo · protegendo em segundo plano" : "Desativado"}</p></div>
            <Switch on={on} onChange={setOn} label="Ativar monitoramento automático" />
          </div>
          <fieldset className="space-y-3" disabled={!on}>
            <legend className="mb-1 text-sm font-semibold text-muted">Permissões</legend>
            {PERMS.map(([k, t, d]) => (
              <div key={k} className={`flex items-center justify-between gap-4 rounded-xl border border-line p-3 ${on ? "" : "opacity-50"}`}>
                <div><p className="text-sm font-medium">{t}</p><p className="text-xs text-muted">{d}</p></div>
                <Switch on={perms[k]} disabled={!on} onChange={(v) => setPerms((p) => ({ ...p, [k]: v }))} label={t} />
              </div>
            ))}
          </fieldset>
          <div>
            <label htmlFor="hora" className="text-sm font-semibold text-muted">Horário da auditoria diária</label>
            <div className="mt-1 flex items-center gap-3"><Icon n="clock" className="h-5 w-5 text-brand" /><input id="hora" type="time" value={time} onChange={(e) => setTime(e.target.value)} disabled={!on} className="input !w-36" /></div>
          </div>
          <button className="btn w-full" disabled={!on || phase === "scan"} onClick={simulate}><Icon n="radar" className="h-4 w-4" /> Simular Auditoria Automática Agora</button>
          {!on && <p className="text-center text-xs text-muted">Ative o monitoramento para rodar a auditoria.</p>}
        </div>

        <div className="card min-h-72">
          {phase === "idle" && <div className="grid h-full place-items-center text-center text-muted"><div><Icon n="shield" className="mx-auto h-10 w-10" /><p className="mt-2">O relatório da auditoria aparece aqui.</p></div></div>}
          {phase === "scan" && (
            <div className="grid h-full place-items-center"><div className="w-full" aria-live="polite">
              <p className="mb-2 font-mono text-sm text-muted">Varrendo sites visitados… {Math.round((pct / 100) * 24)}/24</p>
              <div className="h-3 overflow-hidden rounded-full bg-fg/10"><div className="h-full bg-gradient-to-r from-brand to-ok" style={{ width: `${pct}%` }} /></div>
            </div></div>
          )}
          {phase === "done" && (
            <div>
              <p className="text-sm text-muted">Relatório das últimas 24h · próxima auditoria hoje às {time}</p>
              {!perms.hist && <p className="mt-2 rounded-lg bg-warn/15 p-2 text-xs text-warn">Sem permissão de histórico: no uso real, só links de mensagens seriam auditados.</p>}
              <div className="mt-3 flex flex-wrap gap-2">
                {FILTERS.map(([k, l]) => (
                  <button key={k} onClick={() => setFilter(k)} aria-pressed={filter === k} className={`rounded-full border px-3 py-1 text-xs font-semibold ${filter === k ? "border-brand bg-brand text-[var(--on-brand)]" : "border-line text-muted"}`}>{l}</button>
                ))}
              </div>
              <ul className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-1">
                {list.map((x) => (
                  <li key={x.host} className="flex items-start gap-3 rounded-xl border border-line p-3">
                    <Icon n={ST[x.s][1]} className={`mt-0.5 h-4 w-4 shrink-0 ${ST[x.s][0]}`} />
                    <div className="min-w-0"><p className="truncate font-mono text-sm">{x.host}</p><p className={`text-xs ${ST[x.s][0]}`}>{note(x.s)}</p></div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </Section>
  );
}
