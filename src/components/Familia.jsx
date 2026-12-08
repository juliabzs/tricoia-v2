import { useEffect, useRef, useState } from "react";
import Section, { Switch } from "./Section";
import { Icon } from "./Icons";

const TYPES = { Smartphone: "phone", Notebook: "laptop", Tablet: "tablet" };
const THREATS = ["itau-atualiza-cadastro.top/login", "correios-taxa-pendente.xyz/pagar", "premio-pix-gratis.vip/resgate"];

function Qr({ pin }) {
  let s = Number(pin);
  const rnd = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
  const N = 11, cells = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const cx = x < 3 ? 0 : x >= N - 3 ? 1 : -1, cy = y < 3 ? 0 : y >= N - 3 ? 1 : -1;
    const corner = (cx === 0 && cy === 0) || (cx === 1 && cy === 0) || (cx === 0 && cy === 1);
    cells.push(corner ? !((x % (N - 3)) % 3 === 1 && (y % (N - 3)) % 3 === 1) : rnd() > 0.5);
  }
  return (
    <div role="img" aria-label="QR Code simulado de pareamento" className="inline-grid rounded-lg bg-white p-2" style={{ gridTemplateColumns: `repeat(${N},0.5rem)` }}>
      {cells.map((on, i) => <span key={i} className={`h-2 w-2 ${on ? "bg-black" : "bg-white"}`} />)}
    </div>
  );
}

export default function Familia() {
  const idRef = useRef(2);
  const [devices, setDevices] = useState([{ id: 1, name: "Celular da Mãe", type: "Smartphone", status: "online", block: true, wa: true, threat: null }]);
  const [name, setName] = useState("");
  const [type, setType] = useState("Smartphone");
  const [pair, setPair] = useState(null);
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  const patch = (id, o) => setDevices((d) => d.map((x) => (x.id === id ? { ...x, ...o } : x)));

  const add = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const id = idRef.current++;
    const pin = String(Math.floor(100000 + Math.random() * 900000));
    setDevices((d) => [...d, { id, name: name.trim(), type, status: "pairing", block: true, wa: true, threat: null }]);
    setPair({ name: name.trim(), pin });
    setName("");
    later(() => patch(id, { status: "online" }), 1800);
  };
  const threat = (d) => {
    const url = THREATS[Math.floor(Math.random() * THREATS.length)];
    patch(d.id, { threat: { url } });
    later(() => setDevices((all) => all.map((x) => (x.id === d.id && x.threat?.url === url ? { ...x, threat: null } : x))), 6000);
  };

  return (
    <Section id="familia" eyebrow="Modo Família" title="Escudo compartilhado." sub="Proteja quem você ama: vincule os aparelhos da família e controle tudo de um só lugar.">
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-2">
          <form onSubmit={add} className="card space-y-3">
            <h3 className="font-bold">Adicionar novo dispositivo</h3>
            <div><label htmlFor="dn" className="text-sm text-muted">Nome do familiar / aparelho</label><input id="dn" className="input mt-1" placeholder="ex.: iPhone da Mãe" value={name} onChange={(e) => setName(e.target.value)} maxLength={30} /></div>
            <div><label htmlFor="dt" className="text-sm text-muted">Tipo de dispositivo</label>
              <select id="dt" className="input mt-1" value={type} onChange={(e) => setType(e.target.value)}>{Object.keys(TYPES).map((t) => <option key={t}>{t}</option>)}</select></div>
            <button className="btn w-full" disabled={!name.trim()}><Icon n="plus" className="h-4 w-4" /> Gerar código de pareamento</button>
          </form>
          {pair && (
            <div className="card text-center" aria-live="polite">
              <p className="text-sm text-muted">Pareando <strong className="text-fg">{pair.name}</strong></p>
              <p className="mt-2 font-mono text-4xl font-extrabold tracking-[0.3em] text-brand">{pair.pin}</p>
              <p className="mb-3 mt-1 text-xs text-muted">Digite o PIN no app da Trico.IA ou escaneie o QR Code</p>
              <Qr pin={pair.pin} />
            </div>
          )}
        </div>

        <div className="space-y-4 lg:col-span-3">
          {devices.length === 0 && <p className="card text-center text-muted">Nenhum dispositivo vinculado ainda.</p>}
          {devices.map((d) => (
            <div key={d.id} className="card">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand/15 text-brand"><Icon n={TYPES[d.type]} /></span>
                  <div><p className="font-semibold">{d.name}</p>
                    <p className={`text-xs font-medium ${d.status === "online" ? "text-ok" : "text-warn"}`}>{d.status === "online" ? "● Protegido · Online agora" : "◌ Pareando…"}</p></div>
                </div>
                <button className="btn btn-ghost !p-2" aria-label={`Remover ${d.name}`} onClick={() => setDevices((a) => a.filter((x) => x.id !== d.id))}><Icon n="trash" className="h-4 w-4" /></button>
              </div>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <div className="flex items-center justify-between gap-3 rounded-xl border border-line p-3"><span className="text-sm">Bloqueio remoto de phishing</span><Switch on={d.block} onChange={(v) => patch(d.id, { block: v })} label="Bloqueio remoto de phishing" /></div>
                <div className="flex items-center justify-between gap-3 rounded-xl border border-line p-3"><span className="text-sm">Alertas no WhatsApp do admin</span><Switch on={d.wa} onChange={(v) => patch(d.id, { wa: v })} label="Alertas no WhatsApp do administrador" /></div>
              </div>
              <button className="btn btn-ghost mt-3 w-full" disabled={d.status !== "online" || !!d.threat} onClick={() => threat(d)}><Icon n="alert" className="h-4 w-4" /> Simular Ameaça neste Dispositivo</button>
              {d.threat && (
                <div role="alert" className={`mt-3 rounded-xl border p-3 text-sm ${d.block ? "border-ok/40 bg-ok/10" : "border-bad/40 bg-bad/10"}`}>
                  {d.block ? <p className="font-bold text-ok">🛡 Trico.IA bloqueou um link malicioso em “{d.name}”</p> : <p className="font-bold text-bad">⚠ Bloqueio desligado: o link abriu em “{d.name}”. Ative o bloqueio remoto!</p>}
                  <p className="mt-1 break-all font-mono text-xs text-muted">{d.threat.url}</p>
                  {d.wa && <p className="mt-1 text-xs"><Icon n="chat" className="mr-1 inline h-3.5 w-3.5" />Alerta enviado ao WhatsApp do administrador</p>}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
