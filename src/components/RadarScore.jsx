import { useEffect, useRef, useState } from 'react';
import Icon from './Icons';
import { Section } from './ui';

const POOL = [
  { title: 'Falso resgate de pontos Serasa', meta: '+420% hoje', url: 'serasa-resgate-pontos.click/premio' },
  { title: 'Clone da loja oficial na Black Friday', meta: 'Bloqueado em 1,4 s', url: 'mercado-livre-blackfriday.top/oferta' },
  { title: '“Pix enviado por engano, devolva”', meta: '+180% na última hora', url: 'bit.ly/devolve-pix-3xk' },
  { title: 'Taxa pendente dos Correios', meta: '+95% hoje', url: 'correios-taxa-pendente.online/pagar' },
  { title: 'Falso app Nubank pedindo atualização', meta: 'Bloqueado em 0,9 s', url: 'nubank-atualizar-app.xyz/login' },
  { title: 'Restituição do IR “liberada”', meta: '+310% hoje', url: 'gov-restituicao-irpf.click/consulta' },
  { title: 'FGTS bloqueado, urgente', meta: '+140% hoje', url: 'caixa-fgts-liberacao.top/urgente' },
  { title: 'Token do Itaú expira hoje', meta: 'Bloqueado em 1,1 s', url: 'itau-token-seguranca.icu/validar' },
];
const LEVELS = [['Aprendiz', 0], ['Vigilante', 300], ['Guardião', 800], ['Protetor', 1500], ['Lenda', 3000]];
const ago = ['agora', 'há 1 min', 'há 3 min', 'há 6 min', 'há 9 min'];

export default function RadarScore({ stats, onTest }) {
  const [feed, setFeed] = useState(() => POOL.slice(0, 4).map((x, i) => ({ ...x, id: i })));
  const [blocked, setBlocked] = useState(18420);
  const next = useRef(4);
  useEffect(() => {
    const id = setInterval(() => {
      const n = next.current++;
      const item = { ...POOL[n % POOL.length], id: n };
      setFeed((f) => [item, ...f].slice(0, 5));
      setBlocked((b) => b + 3 + Math.floor(Math.random() * 12));
    }, 4500);
    return () => clearInterval(id);
  }, []);

  const li = LEVELS.reduce((a, [, min], i) => (stats.xp >= min ? i : a), 0);
  const [name, min] = LEVELS[li];
  const nextLv = LEVELS[li + 1];
  const pct = nextLv ? ((stats.xp - min) / (nextLv[1] - min)) * 100 : 100;
  const prev = useRef(li);
  const [up, setUp] = useState('');
  useEffect(() => { if (li > prev.current) setUp(`Você subiu para o nível ${name}!`); prev.current = li; }, [li, name]);

  const badges = [
    ['Primeiro golpe farejado', stats.scams >= 1],
    ['Auditor ativo (3 links)', stats.audits >= 3],
    ['Olho de águia (5 links)', stats.audits >= 5],
  ];

  return (
    <Section id="radar" title="Radar de golpes e higiene digital" intro="O que está circulando no Brasil agora e o quanto você está protegido.">
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="card p-5 lg:col-span-3">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-2 font-bold"><span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-bad opacity-75" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-bad" /></span> Radar ao vivo · Brasil</p>
            <p className="text-sm text-muted"><b className="text-fg">{blocked.toLocaleString('pt-BR')}</b> bloqueios hoje</p>
          </div>
          <ul className="mt-4 space-y-3">
            {feed.map((x, i) => (
              <li key={x.id} className={`${i === 0 ? 'enter' : ''} flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface2 p-4`}>
                <div className="min-w-0">
                  <p className="font-semibold">{x.title}</p>
                  <p className="text-sm text-muted"><span className="font-semibold text-bad">{x.meta}</span> · {ago[i]}</p>
                </div>
                <button className="btn" onClick={() => onTest(x.url)}><Icon name="search" className="h-4 w-4" /> Testar no Auditor</button>
              </li>
            ))}
          </ul>
        </div>

        <div className="card p-5 lg:col-span-2">
          <p className="flex items-center gap-2 font-bold"><Icon name="trophy" className="text-brand-text" /> Meu score de higiene digital</p>
          <p className="mt-4 text-3xl font-extrabold">Nível {name}</p>
          <p className="text-muted"><b className="text-fg">{stats.xp} XP</b>{stats.gain > 0 && <span className="enter ml-2 font-semibold text-ok" key={stats.xp}>+{stats.gain} XP</span>}</p>
          <div className="mt-4 h-3 overflow-hidden rounded-full bg-surface2" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label="Progresso para o próximo nível">
            <div className="h-full rounded-full bg-brand transition-all duration-700" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-2 text-sm text-muted">{nextLv ? `${nextLv[1] - stats.xp} XP para o nível ${nextLv[0]}` : 'Nível máximo alcançado'}</p>
          {up && <p role="status" className="enter mt-3 rounded-lg bg-ok/10 p-2 text-sm font-semibold text-ok">{up}</p>}
          <div className="mt-5 grid grid-cols-2 gap-3 text-center">
            <div className="rounded-xl bg-surface2 p-3"><p className="text-2xl font-extrabold">{stats.streak}</p><p className="text-sm text-muted">dias sem cair em golpes</p></div>
            <div className="rounded-xl bg-surface2 p-3"><p className="text-2xl font-extrabold">{stats.audits}</p><p className="text-sm text-muted">links auditados na sessão</p></div>
          </div>
          <ul className="mt-5 space-y-2 text-sm">
            {badges.map(([t, got]) => (
              <li key={t} className={`flex items-center gap-2 ${got ? 'text-fg' : 'text-muted'}`}>
                <Icon name={got ? 'check' : 'lock'} className={`h-4 w-4 ${got ? 'text-ok' : ''}`} /> {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
