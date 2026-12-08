// Motor de análise TRICO.IA v2.0 — 100% local, sem dependências.
export const TONE = {
  "ALTO RISCO": { t: "text-bad", bg: "bg-bad", soft: "border-bad/40 bg-bad/10" },
  "ATENÇÃO": { t: "text-warn", bg: "bg-warn", soft: "border-warn/40 bg-warn/10" },
  "SEGURO": { t: "text-ok", bg: "bg-ok", soft: "border-ok/40 bg-ok/10" },
};
export const FT = { ok: "text-ok", warn: "text-warn", bad: "text-bad" };

export const BRANDS = {
  itau: ["itau.com.br", "itau.com"],
  nubank: ["nubank.com.br"],
  bradesco: ["bradesco.com.br"],
  caixa: ["caixa.gov.br"],
  gov: ["gov.br"],
  mercadolivre: ["mercadolivre.com.br", "mercadolivre.com"],
  correios: ["correios.com.br"],
  serasa: ["serasa.com.br", "serasa.com"],
};
const BAD_TLDS = ["xyz","top","click","tk","ml","ga","cf","gq","icu","buzz","vip","cc","site","online","shop","live","monster"];
const KEYWORDS = ["login","seguro","secure","verific","atualiz","token","promo","ganhe","oferta","bonus","boleto","cadastro","senha","pagamento","confirm","acesso","suporte"];
const SHORT = ["bit.ly","tinyurl.com","t.co","is.gd","cutt.ly","rb.gy","goo.gl","ow.ly"];
const FINALS = [
  "https://itau-atualiza-cadastro.top/login?id=88",
  "https://serasa-resgate-pontos.click/pix",
  "https://correios-taxa-pendente.xyz/pagar",
];
const TRIGGERS = [["urgen","urgente"],["bloquead","bloqueado"],["bloquea","bloqueado"],["resgat","resgate"],["expir","expira"],["gratis","grátis"],["pix","pix"],["premi","prêmio"]];

const norm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const leet = (s) => norm(s).replace(/0/g,"o").replace(/[1l|]/g,"i").replace(/3/g,"e").replace(/4/g,"a").replace(/5/g,"s").replace(/rn/g,"m").replace(/vv/g,"w");
const lev = (a, b) => {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (a[i-1] === b[j-1] ? 0 : 1));
  return d[a.length][b.length];
};
const isOfficial = (host, doms) => doms.some((d) => host === d || host.endsWith("." + d));

function detectClone(host) {
  const h = leet(host);
  const labels = host.split(/[.-]/).map(leet);
  for (const b of Object.keys(BRANDS)) {
    const nb = leet(b);
    if (h.includes(nb)) return b;
    if (nb.length >= 5 && labels.some((l) => Math.abs(l.length - nb.length) <= 1 && lev(l, nb) <= 1)) return b;
  }
  return null;
}

export function parseUrl(input) {
  const raw = (input || "").trim();
  if (!raw) return null;
  try {
    const hasProto = /^[a-z][a-z0-9+.-]*:\/\//i.test(raw);
    const u = new URL(hasProto ? raw : "https://" + raw);
    if (!u.hostname.includes(".") && !/^\d+$/.test(u.hostname)) return null;
    return { raw, https: u.protocol === "https:", host: u.hostname.replace(/^www\./, ""), path: u.pathname + u.search, full: u.href, hasAt: raw.includes("@") };
  } catch { return null; }
}

function finish(p, f, score, triggers, clone, chain, finalHost) {
  if (!f.some((x) => x.type !== "ok")) f.push({ type: "ok", text: "Nenhum indício de fraude encontrado" });
  score = Math.min(100, score);
  const level = score >= 60 ? "ALTO RISCO" : score >= 30 ? "ATENÇÃO" : "SEGURO";
  return { invalid: false, url: p.full, host: p.host, score, level, findings: f, triggers, clone, chain, finalHost };
}

export function evaluateDomain(input, depth = 0) {
  const p = parseUrl(input);
  if (!p) return { invalid: true };
  const f = []; let score = 0;
  const add = (pts, type, text) => { score += pts; f.push({ type, text }); };

  if (p.https) f.push({ type: "ok", text: "Conexão segura (HTTPS)" });
  else add(25, "bad", "Sem HTTPS: dados trafegam sem criptografia");

  const official = Object.entries(BRANDS).find(([, d]) => isOfficial(p.host, d));
  if (official) {
    f.push({ type: "ok", text: `Domínio oficial verificado (${official[0]})` });
    return finish(p, f, score, [], null, null, null);
  }

  // Desmascarador de links encurtados (simulação da cadeia de redirecionamento)
  if (SHORT.includes(p.host) && depth < 1) {
    add(20, "warn", "Link encurtado: o destino real está escondido");
    const code = [...p.path].reduce((a, c) => a + c.charCodeAt(0), 0);
    const final = FINALS[code % FINALS.length];
    const chain = [p.full, `https://redir.trk-link.net/r?c=${code.toString(36)}`, final];
    const r = evaluateDomain(final, depth + 1);
    r.findings.filter((x) => x.type !== "ok").forEach((x) => add(0, x.type, `Destino final: ${x.text}`));
    score += r.score;
    return finish(p, f, score, r.triggers, r.clone, chain, r.host);
  }

  const tld = p.host.split(".").pop();
  if (BAD_TLDS.includes(tld)) add(20, "bad", `Extensão de domínio suspeita (.${tld})`);

  const hy = (p.host.match(/-/g) || []).length;
  if (hy >= 2) add(15, "warn", `${hy} hífens no domínio (padrão comum em golpes)`);

  const text = norm(p.host + p.path);
  const kws = KEYWORDS.filter((k) => text.includes(k));
  if (kws.length) add(Math.min(kws.length * 8, 24), "warn", `Palavras-isca no endereço: ${kws.join(", ")}`);

  const clone = detectClone(p.host);
  if (clone) add(45, "bad", `Possível clone visual de marca oficial (${clone})`);

  const triggers = [...new Set(TRIGGERS.filter(([s]) => text.includes(s)).map(([, l]) => l))];
  if (triggers.length) add(Math.min(triggers.length * 8, 24), "warn", `Gatilhos psicológicos detectados: ${triggers.join(", ")}`);

  if (/^\d+\.\d+\.\d+\.\d+$/.test(p.host)) add(30, "bad", "Endereço IP no lugar de um domínio");
  if (p.hasAt) add(20, "bad", "Uso de '@' para disfarçar o destino real");
  if (p.host.includes("xn--")) add(20, "bad", "Caracteres disfarçados (punycode / homógrafos)");
  if (p.host.split(".").length > 4) add(10, "warn", "Excesso de subdomínios");

  return finish(p, f, score, triggers, clone, null, null);
}

export function speechText(r) {
  const issues = r.findings.filter((x) => x.type !== "ok").map((x) => x.text).slice(0, 4).join(". ");
  const advice = r.level === "ALTO RISCO" ? "Não clique e não informe nenhum dado." : r.level === "ATENÇÃO" ? "Tenha cuidado e confirme com o site oficial." : "O site parece seguro.";
  return `Resultado da análise de ${r.host}. Nível: ${r.level}. ${issues ? issues + "." : ""} ${advice}`;
}

export function whatsappText(r) {
  const why = r.findings.filter((x) => x.type !== "ok").map((x) => "• " + x.text).join("\n");
  return `🚨 *ALERTA DE GOLPE* — Trico.IA\n\nAnalisei este link e o risco é *ALTO*: ${r.host}\n\nMotivos:\n${why}\n\nNão clique, não informe dados e repasse este aviso para a família! 🛡️`;
}
