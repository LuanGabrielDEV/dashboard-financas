/* Meu Plano 2027 — painel financeiro pessoal (PWA, dados só no aparelho) */
(() => {
  "use strict";

  const KEY = "fin2027.v1";
  const ANO = 2027;
  const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
  const MES_CURTO = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  const CATS = [
    { id: "transporte", label: "Transporte", ico: "🚌", color: "#5ECBB9" },
    { id: "alimentacao", label: "Alimentação", ico: "🍽️", color: "#FF8F6B" },
    { id: "faculdade", label: "Faculdade", ico: "🎓", color: "#8FB8FF" },
    { id: "celular", label: "Celular e internet", ico: "📱", color: "#F5C35B" },
    { id: "lazer", label: "Lazer", ico: "🎉", color: "#E58BD4" },
    { id: "outros", label: "Outros", ico: "📦", color: "#93A39A" },
  ];
  const catById = (id) => CATS.find((c) => c.id === id) || CATS[CATS.length - 1];

  const DEFAULTS = {
    settings: {
      salario: 1411, notebook: 375, notebookTotal: 12, notebookAntes: 0,
      matricula: 722, matriculaMeses: [6],
      motoMes: 400, meta: 3000, inicial: 0,
      diaSalario: 5, diaNotebook: 10, diaMatricula: 10,
    },
    sim: { preco: 11800, entrada: null, juros: 2.5, prazo: 48, gasolina: 80, ipva: 240, seguro: 0, manutencao: 50 },
    real: {},
    gastos: [],
    rendas: [],
    fixos: [{ id: "fx-celular", desc: "Celular", valor: 35, cat: "celular" }],
  };

  /* ---------- Estado ---------- */
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const num = (v, d = 0) => (v != null && v !== "" && Number.isFinite(Number(v)) ? Number(v) : d);
  const isISO = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? sanitize(JSON.parse(raw)) : clone(DEFAULTS);
    } catch { return clone(DEFAULTS); }
  }
  function sanitize(d) {
    d = d && typeof d === "object" ? d : {};
    const ds = d.settings || {};
    const s = { ...DEFAULTS.settings };
    for (const k of Object.keys(s)) if (k !== "matriculaMeses") s[k] = Math.max(0, num(ds[k], s[k]));
    if (ds.notebookTotal == null && ds.notebookParcelas != null) s.notebookTotal = Math.max(0, num(ds.notebookParcelas)); // versão anterior
    s.notebookTotal = Math.min(60, Math.round(s.notebookTotal));
    s.notebookAntes = Math.min(s.notebookTotal, Math.round(s.notebookAntes));
    for (const k of ["diaSalario", "diaNotebook", "diaMatricula"]) s[k] = Math.min(28, Math.max(1, Math.round(s[k])));
    s.matriculaMeses = Array.isArray(ds.matriculaMeses)
      ? [...new Set(ds.matriculaMeses.map(Number).filter((m) => m >= 0 && m < 12))].sort((a, b) => a - b)
      : [...DEFAULTS.settings.matriculaMeses];

    const sim = { ...DEFAULTS.sim };
    for (const k of Object.keys(sim)) if (k !== "entrada") sim[k] = Math.max(0, num(d.sim && d.sim[k], sim[k]));
    sim.entrada = d.sim && d.sim.entrada != null && d.sim.entrada !== "" ? Math.max(0, num(d.sim.entrada)) : null;
    sim.prazo = Math.min(72, Math.max(1, Math.round(sim.prazo)));

    const real = {};
    if (d.real && typeof d.real === "object") {
      for (const [k, v] of Object.entries(d.real)) {
        const i = Number(k);
        if (!(i >= 0 && i < 12) || !v || typeof v !== "object") continue;
        const e = {};
        if (v.moto != null && v.moto !== "" && Number.isFinite(Number(v.moto))) e.moto = Math.max(0, Number(v.moto));
        if (v.nb === true) e.nb = true;
        if (Object.keys(e).length) real[i] = e;
      }
    }
    const txt = (v, n = 60) => String(v == null ? "" : v).slice(0, n);
    const gastos = (Array.isArray(d.gastos) ? d.gastos : [])
      .filter((g) => g && isISO(g.data) && Number.isFinite(Number(g.valor)))
      .map((g) => ({ id: txt(g.id || uid(), 40), data: g.data, desc: txt(g.desc), cat: catById(g.cat).id, valor: Math.max(0, Number(g.valor)) }));
    const rendas = (Array.isArray(d.rendas) ? d.rendas : [])
      .filter((r) => r && isISO(r.data) && Number.isFinite(Number(r.valor)))
      .map((r) => ({ id: txt(r.id || uid(), 40), data: r.data, desc: txt(r.desc), valor: Math.max(0, Number(r.valor)), destino: r.destino === "livre" ? "livre" : "moto" }));
    const fixos = Array.isArray(d.fixos)
      ? d.fixos.filter((f) => f && Number.isFinite(Number(f.valor)))
        .map((f) => ({ id: txt(f.id || uid(), 40), desc: txt(f.desc, 40), valor: Math.max(0, Number(f.valor)), cat: catById(f.cat).id }))
      : clone(DEFAULTS.fixos);
    return { settings: s, sim, real, gastos, rendas, fixos };
  }
  let state = load();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch { toast("Não consegui salvar neste aparelho"); }
  }
  function setReal(i, patch) {
    const e = { ...(state.real[i] || {}), ...patch };
    for (const k of Object.keys(e)) if (e[k] == null || e[k] === false) delete e[k];
    if (Object.keys(e).length) state.real[i] = e; else delete state.real[i];
  }

  /* ---------- Datas ---------- */
  const pad = (n) => String(n).padStart(2, "0");
  const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const todayISO = () => toISO(new Date());
  const isPreYear = () => new Date().getFullYear() < ANO;
  function currentMonthIndex() {
    const d = new Date();
    if (d.getFullYear() < ANO) return 0;
    if (d.getFullYear() > ANO) return 11;
    return d.getMonth();
  }
  const mesesDecorridos = () => (isPreYear() ? 0 : new Date().getFullYear() > ANO ? 12 : currentMonthIndex() + 1);
  const daysInMonth = (i) => new Date(ANO, i + 1, 0).getDate();
  const monthPrefix = (i) => `${ANO}-${pad(i + 1)}`;
  function weekRange(ref = new Date()) {
    const d = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate());
    const start = new Date(d); start.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // segunda-feira
    const end = new Date(start); end.setDate(start.getDate() + 6);
    return { start: toISO(start), end: toISO(end), startD: start, endD: end };
  }

  /* ---------- Cálculos ---------- */
  const soma = (arr) => arr.reduce((t, g) => t + g.valor, 0);
  const fixosTotal = () => soma(state.fixos);
  const gastosDoMes = (i) => state.gastos.filter((g) => g.data.startsWith(monthPrefix(i)));
  const rendasDoMes = (i, destino) => state.rendas.filter((r) => r.data.startsWith(monthPrefix(i)) && (!destino || r.destino === destino));
  const rendasMotoAntes = () => soma(state.rendas.filter((r) => r.destino === "moto" && r.data < `${ANO}-01-01`));
  const rendasMotoTotal = () => soma(state.rendas.filter((r) => r.destino === "moto"));

  function nbParcelas2027(s) { return Math.max(0, Math.min(12, s.notebookTotal - s.notebookAntes)); }
  function nbNumero(s, i) { return i < nbParcelas2027(s) ? s.notebookAntes + i + 1 : null; }
  const nbPago = (i) => !!(state.real[i] && state.real[i].nb);
  function nbStatus(s) {
    const n = nbParcelas2027(s);
    let pagas = s.notebookAntes, prox = null;
    for (let i = 0; i < n; i++) { if (nbPago(i)) pagas++; else if (prox == null) prox = i; }
    return { total: s.notebookTotal, pagas, prox, proxNumero: prox == null ? null : nbNumero(s, prox),
      falta: Math.max(0, s.notebookTotal - pagas) * s.notebook, quitado: s.notebookTotal > 0 && pagas >= s.notebookTotal };
  }

  function buildPlan(s) {
    // Matrícula a cada 6 meses: guarda 1/6 do valor todo mês na reserva da faculdade
    const reservaMes = s.matriculaMeses.length && s.matricula > 0 ? Math.ceil(s.matricula / 6) : 0;
    let saldo = 0, motoPlan = s.inicial;
    return MESES.map((nome, i) => {
      const notebook = i < nbParcelas2027(s) ? s.notebook : 0;
      const temMatricula = s.matriculaMeses.includes(i);
      const doSalario = temMatricula && i === 0; // em janeiro ainda não há reserva
      const reserva = doSalario ? 0 : reservaMes;
      const matricula = temMatricula ? s.matricula : 0;
      const moto = s.motoMes;
      const sobra = s.salario - notebook - reserva - moto - (doSalario ? matricula : 0);
      saldo = saldo + reserva - (temMatricula && !doSalario ? matricula : 0);
      motoPlan += moto;
      return { i, nome, notebook, nbN: nbNumero(s, i), matricula, doSalario, reserva, moto, sobra, saldoReserva: saldo, motoAcumPlan: motoPlan };
    });
  }
  function realMoto(i) { const r = state.real[i]; return r && Number.isFinite(r.moto) ? r.moto : null; }
  function totalGuardado() {
    let t = state.settings.inicial + rendasMotoTotal();
    for (let i = 0; i < 12; i++) t += realMoto(i) ?? 0;
    return t;
  }
  /** Mês (0-11) em que a meta é atingida; -1 = já atingida; 12 = depois de 2027 */
  function mesDaMeta(plan, comRendas = true) {
    const s = state.settings;
    let cum = s.inicial + (comRendas ? rendasMotoAntes() : 0);
    if (cum >= s.meta) return -1;
    for (const m of plan) {
      cum += (realMoto(m.i) ?? m.moto) + (comRendas ? soma(rendasDoMes(m.i, "moto")) : 0);
      if (cum >= s.meta) return m.i;
    }
    return 12;
  }
  const nomeMeta = (idx) => (idx === -1 ? "Já atingida" : idx === 12 ? "Depois de 2027" : `${MESES[idx]}/${ANO}`);

  /** Resumo de um mês: quanto entrou, saiu e sobrou */
  function resumoMes(plan, i) {
    const m = plan[i];
    const variaveis = soma(gastosDoMes(i));
    const fixos = fixosTotal();
    const rendaLivre = soma(rendasDoMes(i, "livre"));
    const rendaMoto = soma(rendasDoMes(i, "moto"));
    const limite = m.sobra + rendaLivre - fixos; // o que pode ir para gastos do dia a dia
    return { m, variaveis, fixos, rendaLivre, rendaMoto, limite, disponivel: limite - variaveis, gastoTotal: variaveis + fixos };
  }
  function semanaAtual(plan) {
    const w = weekRange();
    const iRef = currentMonthIndex();
    const r = resumoMes(plan, iRef);
    const limite = Math.max(0, (r.limite * 7) / daysInMonth(iRef));
    const gasto = soma(state.gastos.filter((g) => g.data >= w.start && g.data <= w.end));
    return { ...w, limite, gasto, resta: limite - gasto };
  }

  /* ---------- Formatação ---------- */
  const fmt0 = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
  const fmt2 = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  const brl = (v) => (Math.abs(Math.round(v * 100) % 100) === 0 ? fmt0 : fmt2).format(v);
  const brl0 = (v) => fmt0.format(Math.round(v));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function parseMoney(str) {
    if (typeof str === "number") return str;
    let t = String(str || "").trim().replace(/[^\d,.-]/g, "");
    if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
    if (t === "") return NaN;
    const n = Number(t);
    return Number.isFinite(n) ? Math.round(n * 100) / 100 : NaN;
  }
  const moneyStr = (n) => (n == null ? "" : String(n).replace(".", ","));
  function fmtDate(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    return `${pad(d)} ${MES_CURTO[m - 1]}${y !== ANO ? " " + y : ""}`;
  }
  const fmtDia = (d) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
  const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

  /* ---------- Gráficos (SVG feito à mão) ---------- */
  function ringSVG(pct) {
    const r = 52, c = 2 * Math.PI * r, p = Math.min(1, Math.max(0, pct));
    return `<svg class="ring" viewBox="0 0 128 128" role="img" aria-label="${Math.round(p * 100)}% da meta">
      <circle class="ring-track" cx="64" cy="64" r="${r}" fill="none" stroke-width="12"/>
      <circle class="ring-bar" cx="64" cy="64" r="${r}" fill="none" stroke-width="12"
        stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - p)).toFixed(1)}" transform="rotate(-90 64 64)"/>
      <text class="ring-text" x="64" y="66" text-anchor="middle">${Math.round(p * 100)}%</text>
      <text class="ring-sub" x="64" y="84" text-anchor="middle">da meta</text>
    </svg>`;
  }
  function lineChart(plan) {
    const W = 640, H = 220, P = { l: 44, r: 12, t: 12, b: 26 };
    const meta = state.settings.meta;
    const planned = plan.map((m) => m.motoAcumPlan);
    const now = currentMonthIndex();
    const real = [];
    let cum = state.settings.inicial + rendasMotoAntes();
    for (let i = 0; i < 12; i++) {
      cum += (realMoto(i) ?? 0) + soma(rendasDoMes(i, "moto"));
      if (i <= now || realMoto(i) != null || rendasDoMes(i, "moto").length) real.push(cum); else break;
    }
    const max = Math.max(meta * 1.15, ...planned, ...real, 1);
    const x = (i) => P.l + (i * (W - P.l - P.r)) / 11;
    const y = (v) => H - P.b - (v / max) * (H - P.t - P.b);
    const path = (arr) => arr.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
    let g = "";
    for (const f of [0, 0.5, 1]) {
      const t = Math.round((max * f) / 500) * 500;
      g += `<line class="grid-line" x1="${P.l}" x2="${W - P.r}" y1="${y(t)}" y2="${y(t)}"/><text x="${P.l - 8}" y="${y(t) + 4}" text-anchor="end">${t >= 1000 ? (t / 1000).toLocaleString("pt-BR") + " mil" : t}</text>`;
    }
    for (let i = 0; i < 12; i++) g += `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${MES_CURTO[i]}</text>`;
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolução do dinheiro guardado para a moto">
      <defs><linearGradient id="ga" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#C6F36B" stop-opacity=".22"/><stop offset="1" stop-color="#C6F36B" stop-opacity="0"/></linearGradient></defs>
      ${g}
      <line x1="${P.l}" x2="${W - P.r}" y1="${y(meta)}" y2="${y(meta)}" stroke="#F5C35B" stroke-width="1.5" stroke-dasharray="6 5"/>
      <text x="${W - P.r}" y="${y(meta) - 6}" text-anchor="end" style="fill:#F5C35B">meta ${brl(meta)}</text>
      <path d="${path(planned)}L${x(11)},${y(0)}L${x(0)},${y(0)}Z" fill="url(#ga)"/>
      <path d="${path(planned)}" fill="none" stroke="#C6F36B" stroke-opacity=".55" stroke-width="2" stroke-dasharray="4 4"/>
      ${real.length ? `<path d="${path(real)}" fill="none" stroke="#C6F36B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${x(real.length - 1)}" cy="${y(real[real.length - 1])}" r="5" fill="#C6F36B"/>` : ""}
    </svg>`;
  }
  function barChart(plan) {
    const W = 640, H = 200, P = { l: 44, r: 8, t: 10, b: 26 };
    const dec = mesesDecorridos();
    const gastos = plan.map((m) => soma(gastosDoMes(m.i)) + (m.i < dec ? fixosTotal() : 0));
    const max = Math.max(...plan.map((m) => m.sobra), ...gastos, 1) * 1.1;
    const bw = (W - P.l - P.r) / 12;
    const y = (v) => H - P.b - (v / max) * (H - P.t - P.b);
    const now = currentMonthIndex();
    let out = "";
    for (const f of [0, 0.5, 1]) {
      const t = Math.round((max * f) / 100) * 100;
      out += `<line class="grid-line" x1="${P.l}" x2="${W - P.r}" y1="${y(t)}" y2="${y(t)}"/><text x="${P.l - 8}" y="${y(t) + 4}" text-anchor="end">${t}</text>`;
    }
    plan.forEach((m, i) => {
      const x0 = P.l + i * bw + bw * 0.18, w = bw * 0.3;
      const over = gastos[i] > m.sobra;
      out += `<rect x="${x0}" y="${y(m.sobra)}" width="${w}" height="${Math.max(0, y(0) - y(m.sobra))}" rx="3" fill="#2F3B36"><title>${m.nome}: sobra prevista ${brl(m.sobra)}</title></rect>`;
      out += `<rect x="${x0 + w + 2}" y="${y(gastos[i])}" width="${w}" height="${Math.max(0, y(0) - y(gastos[i]))}" rx="3" fill="${over ? "#FF6B6B" : "#FF8F6B"}"><title>${m.nome}: gasto ${brl(gastos[i])}</title></rect>`;
      out += `<text x="${P.l + i * bw + bw / 2}" y="${H - 6}" text-anchor="middle" style="${i === now ? "fill:#EEF3EF;font-weight:700" : ""}">${MES_CURTO[i]}</text>`;
    });
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Sobra prevista e gastos por mês">${out}</svg>`;
  }
  function donut(data) {
    const total = data.reduce((t, d) => t + d.v, 0);
    const r = 54, c = 2 * Math.PI * r;
    let off = 0, segs = "";
    if (!total) segs = `<circle cx="70" cy="70" r="${r}" fill="none" stroke="#1E2723" stroke-width="18"/>`;
    for (const d of data) {
      if (!d.v) continue;
      const len = (d.v / total) * c;
      segs += `<circle cx="70" cy="70" r="${r}" fill="none" stroke="${d.color}" stroke-width="18"
        stroke-dasharray="${Math.max(0, len - 2).toFixed(2)} ${c.toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 70 70)"/>`;
      off += len;
    }
    return `<svg viewBox="0 0 140 140" width="140" height="140" role="img" aria-label="Gastos por categoria">${segs}
      <text x="70" y="68" text-anchor="middle" style="font:500 11px var(--font-body);fill:#93A39A">total</text>
      <text x="70" y="88" text-anchor="middle" style="font:600 15px var(--font-mono);fill:#EEF3EF">${brl0(total)}</text></svg>`;
  }
  const bar = (pct, cls = "") => `<div class="meter ${cls}"><span style="width:${Math.min(100, Math.max(0, pct * 100)).toFixed(1)}%"></span></div>`;

  /* ---------- Lembretes ---------- */
  function lembretesHoje(plan) {
    if (isPreYear() || new Date().getFullYear() > ANO) return [];
    const s = state.settings, i = currentMonthIndex(), dia = new Date().getDate(), out = [];
    const nb = nbStatus(s);
    if (nb.prox != null && nb.prox < i) out.push({ tipo: "atraso", txt: `Parcela ${nb.proxNumero}/${nb.total} do notebook está em atraso`, acao: "nb", i: nb.prox });
    else if (nb.prox === i && dia >= s.diaNotebook - 3) out.push({ tipo: dia > s.diaNotebook ? "atraso" : "aviso", txt: `Parcela ${nb.proxNumero}/${nb.total} do notebook (${brl(s.notebook)}) vence dia ${s.diaNotebook}`, acao: "nb", i });
    if (plan[i].moto > 0 && realMoto(i) == null && dia >= s.diaSalario) out.push({ tipo: "aviso", txt: `Salário caiu? Separe ${brl(plan[i].moto)} para a moto`, acao: "moto", i });
    if (s.matriculaMeses.includes(i) && dia >= s.diaMatricula - 7 && dia <= s.diaMatricula) out.push({ tipo: "aviso", txt: `Matrícula da faculdade (${brl(s.matricula)}) vence dia ${s.diaMatricula}`, acao: null, i });
    return out;
  }
  function gerarICS() {
    const s = state.settings, plan = buildPlan(s);
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
    const ev = [];
    const add = (data, hora, titulo, desc, alarme, rrule) => {
      ev.push(["BEGIN:VEVENT", `UID:${uid()}@meu-plano-2027`, `DTSTAMP:${stamp}`,
        `DTSTART:${data}T${hora}00`, `DTEND:${data}T${hora.slice(0, 2)}3000`,
        `SUMMARY:${titulo}`, `DESCRIPTION:${desc}`, ...(rrule ? [rrule] : []),
        "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${titulo}`, `TRIGGER:${alarme}`, "END:VALARM", "END:VEVENT"].join("\r\n"));
    };
    if (s.motoMes > 0) add(`${ANO}01${pad(s.diaSalario)}`, "0900", `Separar ${brl(s.motoMes)} para a moto`, "Depois marque Guardei no app Meu Plano 2027.", "PT0M", "RRULE:FREQ=MONTHLY;COUNT=12");
    plan.forEach((m) => {
      if (m.notebook && !nbPago(m.i)) add(`${ANO}${pad(m.i + 1)}${pad(s.diaNotebook)}`, "0900", `Parcela ${m.nbN}/${s.notebookTotal} do notebook - ${brl(m.notebook)}`, "Depois marque como paga no app.", "-P1D");
      if (m.matricula) add(`${ANO}${pad(m.i + 1)}${pad(s.diaMatricula)}`, "0900", `Matrícula da faculdade - ${brl(m.matricula)}`, "Paga com a reserva da faculdade.", "-P3D");
    });
    add(`${ANO}0131`, "2000", "Fechamento do mês", "Abra o app e veja o resumo do mês.", "PT0M", "RRULE:FREQ=MONTHLY;BYMONTHDAY=-1;COUNT=12");
    return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Meu Plano 2027//PT-BR", "CALSCALE:GREGORIAN", ...ev, "END:VCALENDAR"].join("\r\n");
  }
  function baixar(nome, conteudo, tipo) {
    const blob = new Blob([conteudo], { type: tipo });
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: nome });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  /* ---------- Tela: Painel ---------- */
  const view = document.getElementById("view");
  const gear = `<a class="head-gear" href="#ajustes" aria-label="Ajustes"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9 7 7m10 10 2.1 2.1M4.9 19.1 7 17m10-10 2.1-2.1"/></svg></a>`;
  const pageHead = (eyebrow, title, withGear = true) =>
    `<header class="page-head"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1></div>${withGear ? gear : ""}</header>`;

  function renderPainel() {
    const s = state.settings;
    const plan = buildPlan(s);
    const now = currentMonthIndex();
    const r = resumoMes(plan, now);
    const guardado = totalGuardado();
    const faltam = Math.max(0, s.meta - guardado);
    const idxMeta = mesDaMeta(plan, true);
    const idxSem = mesDaMeta(plan, false);
    const adiantou = idxMeta >= 0 && idxSem > idxMeta ? idxSem - idxMeta : 0;
    const sem = semanaAtual(plan);
    const nb = nbStatus(s);
    const lembretes = lembretesHoje(plan);
    const anoRendas = state.rendas.filter((x) => x.data.startsWith(String(ANO)));
    const dec = mesesDecorridos();
    const anoGastos = state.gastos.filter((g) => g.data.startsWith(String(ANO)));
    const porCat = CATS.map((c) => ({ ...c, v: soma(anoGastos.filter((g) => g.cat === c.id)) + soma(state.fixos.filter((f) => f.cat === c.id)) * dec }));

    const proximos = [];
    for (const i of s.matriculaMeses) if (i >= now) proximos.push({ i, t: "Matrícula da faculdade", d: plan[i].doSalario ? "Sai do salário" : "Paga com a reserva", v: s.matricula });
    if (nb.prox != null) proximos.push({ i: nb.prox, t: `Parcela ${nb.proxNumero}/${nb.total} do notebook`, d: !isPreYear() && nb.prox < now ? "Em atraso" : plural(nb.total - nb.pagas, "parcela restante", "parcelas restantes"), v: s.notebook });
    if (idxMeta >= 0 && idxMeta < 12) proximos.push({ i: idxMeta, t: "Entrada da moto pronta", d: `Meta de ${brl(s.meta)}`, v: null });
    proximos.sort((a, b) => a.i - b.i);

    const semPct = sem.limite ? sem.gasto / sem.limite : 0;

    view.innerHTML = `
      ${pageHead(isPreYear() ? "Começa em janeiro" : MESES[now] + " · " + ANO, "Meu plano 2027")}

      ${lembretes.length ? `<section class="reminders" aria-label="Lembretes">${lembretes.map((l) => `
        <div class="reminder ${l.tipo}"><span class="r-ico">${l.tipo === "atraso" ? "⚠️" : "🔔"}</span><span class="r-txt">${esc(l.txt)}</span>
          ${l.acao === "nb" ? `<button class="btn btn-sm" type="button" data-nb-pay="${l.i}">Paguei</button>` : l.acao === "moto" ? `<button class="btn btn-sm" type="button" data-moto-ok="${l.i}">Guardei</button>` : ""}</div>`).join("")}</section>` : ""}

      <div class="grid dash">
        <section class="card hero" aria-labelledby="h-moto">
          <div>
            <div class="label" id="h-moto">Entrada da moto</div>
            <div class="big mono">${brl(guardado)}</div>
            <div class="of">de ${brl(s.meta)} · faltam <b>${brl(faltam)}</b></div>
            <div class="hero-meta">
              <span class="pill ${faltam === 0 ? "ok" : ""}">🎯 Previsão: ${esc(nomeMeta(idxMeta))}</span>
              ${adiantou ? `<span class="pill ok">⚡ Freelas adiantaram ${plural(adiantou, "mês", "meses")}</span>` : `<span class="pill">Guardando ${brl(s.motoMes)}/mês</span>`}
            </div>
          </div>
          ${ringSVG(s.meta ? guardado / s.meta : 0)}
        </section>

        <section class="card week" aria-labelledby="h-sem">
          <div class="card-head"><h2 id="h-sem">Limite da semana</h2><small>${fmtDia(sem.startD)} a ${fmtDia(sem.endD)}</small></div>
          <div class="week-num"><span class="mono ${sem.resta < 0 ? "neg" : ""}">${brl(Math.abs(sem.resta))}</span>
            <span class="muted">${sem.resta < 0 ? "acima do limite" : "ainda pode gastar"}</span></div>
          ${bar(semPct, semPct > 1 ? "over" : semPct > 0.8 ? "warn" : "")}
          <div class="week-foot muted"><span>Gasto: <b class="mono">${brl(sem.gasto)}</b></span><span>Limite: <b class="mono">${brl0(sem.limite)}</b></span></div>
        </section>

        <div class="grid kpis span-2">
          <section class="card kpi"><div class="k-label"><span class="dot" style="background:#93A39A"></span>Sobra em ${MES_CURTO[now]}</div>
            <div class="k-value">${brl(r.m.sobra + r.rendaLivre)}</div><div class="k-foot">${r.rendaLivre ? `inclui ${brl(r.rendaLivre)} de freela` : "Depois das contas e de guardar"}</div></section>
          <section class="card kpi"><div class="k-label"><span class="dot" style="background:#FF8F6B"></span>Gasto em ${MES_CURTO[now]}</div>
            <div class="k-value">${brl(r.gastoTotal)}</div><div class="k-foot">${r.fixos ? `${brl(r.fixos)} fixos + ${brl(r.variaveis)} do dia a dia` : plural(gastosDoMes(now).length, "lançamento", "lançamentos")}</div></section>
          <section class="card kpi"><div class="k-label"><span class="dot" style="background:${r.disponivel < 0 ? "#FF6B6B" : "#C6F36B"}"></span>Ainda disponível</div>
            <div class="k-value ${r.disponivel < 0 ? "neg" : ""}">${brl(r.disponivel)}</div><div class="k-foot">${r.disponivel < 0 ? "Passou do planejado" : "Para gastar até o fim do mês"}</div></section>
          <section class="card kpi"><div class="k-label"><span class="dot" style="background:#5ECBB9"></span>Reserva da faculdade</div>
            <div class="k-value">${brl(r.m.saldoReserva)}</div><div class="k-foot">Previsto em ${MES_CURTO[now]}</div></section>
        </div>

        ${ultimosCard()}

        ${s.notebookTotal ? notebookCard(s, nb, now) : ""}

        <section class="card freela" aria-labelledby="h-freela">
          <div class="card-head"><h2 id="h-freela">💼 Renda extra</h2><small>em ${ANO}</small></div>
          <div class="week-num"><span class="mono">${brl(soma(anoRendas))}</span><span class="muted">${plural(anoRendas.length, "entrada", "entradas")}</span></div>
          <p class="hint">${adiantou ? `Os freelas que foram para a moto adiantaram a meta em <b>${plural(adiantou, "mês", "meses")}</b>.`
            : `Cada ${brl(s.motoMes)} de freela que vai para a moto adianta a meta em cerca de 1 mês.`}</p>
          <button class="btn btn-sm" type="button" data-add-renda>+ Lançar renda extra</button>
        </section>

        <section class="card" aria-labelledby="h-prox">
          <div class="card-head"><h2 id="h-prox">Próximos marcos</h2></div>
          ${proximos.length ? `<ul class="timeline">${proximos.slice(0, 4).map((p) => `
            <li><div class="tl-date"><b>${MES_CURTO[p.i]}</b>${ANO}</div>
              <div class="tl-body"><div>${esc(p.t)}</div><small>${esc(p.d)}</small></div>
              ${p.v != null ? `<div class="tl-val">${brl(p.v)}</div>` : ""}</li>`).join("")}</ul>`
            : `<p class="muted">Nada pendente para este ano. 🎉</p>`}
        </section>

        ${!isPreYear() && now > 0 ? fechamentoCard(plan, now - 1, true) : ""}

        <section class="card span-2" aria-labelledby="h-evol">
          <div class="card-head"><h2 id="h-evol">Dinheiro da moto ao longo do ano</h2><small>real × planejado</small></div>
          ${lineChart(plan)}
          <div class="legend"><span><i class="dot" style="background:#C6F36B"></i>Guardado de verdade</span><span><i class="dot" style="background:#C6F36B;opacity:.5"></i>Planejado</span><span><i class="dot" style="background:#F5C35B"></i>Meta</span></div>
        </section>

        <section class="card" aria-labelledby="h-mes">
          <div class="card-head"><h2 id="h-mes">Sobra × gastos por mês</h2></div>
          ${barChart(plan)}
          <div class="legend"><span><i class="dot" style="background:#2F3B36"></i>Sobra prevista</span><span><i class="dot" style="background:#FF8F6B"></i>Gasto</span><span><i class="dot" style="background:#FF6B6B"></i>Passou da sobra</span></div>
        </section>

        <section class="card" aria-labelledby="h-cat">
          <div class="card-head"><h2 id="h-cat">Gastos por categoria</h2><small>em ${ANO}</small></div>
          ${porCat.some((c) => c.v) ? `<div class="donut-wrap">${donut(porCat)}
            <ul class="cat-list">${porCat.filter((c) => c.v).sort((a, b) => b.v - a.v).map((c) => `<li><span class="dot" style="background:${c.color}"></span>${c.label}<span class="v">${brl(c.v)}</span></li>`).join("")}</ul></div>`
            : `<div class="empty"><b>Nenhum gasto ainda</b>Toque no <b style="display:inline;font-size:inherit">+</b> para lançar o primeiro.</div>`}
        </section>
      </div>`;

    view.querySelectorAll("[data-nb-pay]").forEach((b) => b.addEventListener("click", () => {
      const i = Number(b.dataset.nbPay);
      setReal(i, { nb: true }); save(); renderPainel();
      const st = nbStatus(state.settings);
      toast(st.quitado ? "Notebook quitado! 🎉" : `Parcela ${nbNumero(state.settings, i)}/${st.total} paga`);
    }));
    view.querySelectorAll("[data-moto-ok]").forEach((b) => b.addEventListener("click", () => {
      const i = Number(b.dataset.motoOk);
      setReal(i, { moto: plan[i].moto }); save(); renderPainel(); toast(`Boa! ${brl(plan[i].moto)} guardados`);
    }));
    view.querySelector("[data-add-renda]").addEventListener("click", () => openDialog("renda"));
    view.querySelectorAll("[data-add]").forEach((b) => b.addEventListener("click", () => openDialog(b.dataset.add)));
    const vt = view.querySelector("[data-ver-tudo]");
    if (vt) vt.addEventListener("click", () => { aba = "tudo"; filtroMes = "todos"; });
    view.querySelectorAll("[data-goto-mes]").forEach((b) => b.addEventListener("click", () => { filtroMes = b.dataset.gotoMes; location.hash = "#gastos"; }));
  }

  function ultimosCard() {
    const its = itensExtrato(state.gastos, state.rendas).slice(0, 5);
    return `<section class="card span-2 ultimos" aria-labelledby="h-ult">
      <div class="card-head"><h2 id="h-ult">Últimos lançamentos</h2>
        <div class="toolbar-actions"><button class="btn btn-sm btn-out" type="button" data-add="gasto">− Gasto</button><button class="btn btn-sm btn-in" type="button" data-add="renda">+ Renda</button></div></div>
      ${its.length ? `<ul class="list">${its.map((x) => linhaExtrato(x, false)).join("")}</ul>
        <a class="link-more" href="#gastos" data-ver-tudo>Ver todos os lançamentos →</a>`
        : `<div class="empty"><b>Nada lançado ainda</b>Lance um gasto ou uma renda extra para acompanhar aqui.</div>`}
    </section>`;
  }

  function notebookCard(s, nb, now) {
    const segs = [];
    for (let k = 1; k <= nb.total; k++) {
      const i = k - s.notebookAntes - 1;
      const pago = k <= s.notebookAntes || (i >= 0 && i < 12 && nbPago(i));
      const quando = i < 0 ? "antes de 2027" : i < 12 ? `${MESES[i]}/${ANO}` : "depois de 2027";
      const cls = pago ? "pago" : i === nb.prox ? (!isPreYear() && i < now ? "atraso" : "prox") : "";
      segs.push(`<span class="nb-seg ${cls}" title="Parcela ${k}/${nb.total} · ${quando}${pago ? " · paga" : ""}"></span>`);
    }
    const atrasada = nb.prox != null && !isPreYear() && nb.prox < now;
    return `<section class="card nb-card" aria-labelledby="h-nb">
      <div class="card-head"><h2 id="h-nb">💻 Notebook</h2><span class="nb-count mono"><b>${nb.pagas}</b>/${nb.total} pagas</span></div>
      <div class="nb-track" style="grid-template-columns:repeat(${nb.total},1fr)" role="img" aria-label="${nb.pagas} de ${nb.total} parcelas pagas">${segs.join("")}</div>
      <div class="nb-foot">
        <div>${nb.quitado ? "🎉 <b>Notebook quitado!</b>"
          : nb.prox != null ? `Próxima: <b>${nb.proxNumero}/${nb.total}</b> em ${MESES[nb.prox]}${atrasada ? ' · <span class="neg">em atraso</span>' : ""}<br><span class="muted">Falta pagar ${brl(nb.falta)}</span>`
          : `<span class="muted">As parcelas restantes ficam para depois de ${ANO}.</span>`}</div>
        ${nb.prox != null ? `<button class="btn btn-sm" type="button" data-nb-pay="${nb.prox}">✓ Paguei a ${nb.proxNumero}/${nb.total}</button>` : ""}
      </div>
    </section>`;
  }

  /** Fechamento: resumo do mês com comparação ao mês anterior */
  function fechamentoCard(plan, i, compacto = false) {
    const r = resumoMes(plan, i);
    const ant = i > 0 ? resumoMes(plan, i - 1) : null;
    const catVal = (k, c) => soma(gastosDoMes(k).filter((g) => g.cat === c.id)) + soma(state.fixos.filter((f) => f.cat === c.id));
    const cats = CATS.map((c) => ({ ...c, v: catVal(i, c), va: ant ? catVal(i - 1, c) : null })).filter((c) => c.v || c.va);
    const guardou = (realMoto(i) ?? 0) + r.rendaMoto;
    const ok = r.disponivel >= 0;
    const delta = (v, va) => {
      if (va == null || (!v && !va)) return "";
      const d = v - va;
      if (Math.abs(d) < 0.01) return `<span class="delta">=</span>`;
      return `<span class="delta ${d > 0 ? "up" : "down"}">${d > 0 ? "▲" : "▼"} ${brl(Math.abs(d))}</span>`;
    };
    return `<section class="card fechamento" aria-labelledby="h-fech-${i}">
      <div class="card-head"><h2 id="h-fech-${i}">📋 Fechamento de ${MESES[i].toLowerCase()}</h2>
        <span class="tag ${ok ? "done" : "bad"}">${ok ? "dentro do plano" : "passou do plano"}</span></div>
      <div class="fech-grid">
        <div><small class="muted">Gastou</small><b class="mono">${brl(r.gastoTotal)}</b>${ant ? delta(r.gastoTotal, ant.gastoTotal) : ""}</div>
        <div><small class="muted">${ok ? "Sobrou" : "Faltou"}</small><b class="mono ${ok ? "" : "neg"}">${brl(Math.abs(r.disponivel))}</b></div>
        <div><small class="muted">Guardou p/ moto</small><b class="mono">${brl(guardou)}</b></div>
        <div><small class="muted">Renda extra</small><b class="mono">${brl(r.rendaLivre + r.rendaMoto)}</b></div>
      </div>
      ${!compacto && cats.length ? `<ul class="cat-list fech-cats">${cats.sort((a, b) => b.v - a.v).map((c) => `<li><span class="dot" style="background:${c.color}"></span>${c.label}<span class="v">${brl(c.v)}</span>${delta(c.v, c.va)}</li>`).join("")}</ul>` : ""}
      ${compacto ? `<button class="btn btn-sm" type="button" data-goto-mes="${i}" style="margin-top:12px">Ver detalhes</button>` : ant ? `<p class="hint">▲▼ comparado com ${MESES[i - 1].toLowerCase()}.</p>` : ""}
    </section>`;
  }

  /* ---------- Tela: Gastos ---------- */
  let filtroMes = null;
  let aba = "tudo";
  const lixo = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 7h14M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>`;
  function renderGastos() {
    if (filtroMes == null) filtroMes = String(currentMonthIndex());
    const todos = filtroMes === "todos";
    const i = todos ? null : Number(filtroMes);
    const plan = buildPlan(state.settings);
    const gastos = todos ? state.gastos : gastosDoMes(i);
    const rendas = todos ? state.rendas : rendasDoMes(i);
    const r = todos ? null : resumoMes(plan, i);
    const entrou = soma(rendas);
    const saiu = soma(gastos) + (todos ? 0 : fixosTotal());
    const passado = !todos && (new Date().getFullYear() > ANO || (!isPreYear() && i < currentMonthIndex()));
    const mostrarFech = !todos && (passado || gastos.length > 0 || rendas.length > 0);
    const n = { tudo: gastos.length + rendas.length, gastos: gastos.length, rendas: rendas.length, fixos: state.fixos.length };

    view.innerHTML = `
      ${pageHead("Lançamentos", "Gastos e renda")}
      <div class="toolbar">
        <select class="select" id="filtro" aria-label="Filtrar por mês">
          ${MESES.map((nm, k) => `<option value="${k}" ${String(k) === filtroMes ? "selected" : ""}>${nm} ${ANO}</option>`).join("")}
          <option value="todos" ${todos ? "selected" : ""}>Todos os lançamentos</option>
        </select>
        <div class="toolbar-actions">
          <button class="btn btn-sm btn-out" type="button" data-add="gasto">− Gasto</button>
          <button class="btn btn-sm btn-in" type="button" data-add="renda">+ Renda</button>
        </div>
      </div>

      <section class="card summary" aria-label="Resumo">
        <div><small>Entrou</small><b class="mono pos">+${brl(entrou)}</b><span class="muted">renda extra</span></div>
        <div><small>Saiu</small><b class="mono out">−${brl(saiu)}</b><span class="muted">${todos ? "lançamentos" : `inclui ${brl(fixosTotal())} fixos`}</span></div>
        ${r ? `<div><small>Disponível</small><b class="mono ${r.disponivel < 0 ? "neg" : ""}">${brl(r.disponivel)}</b><span class="muted">até o fim do mês</span></div>` : ""}
      </section>

      <div class="seg" role="tablist" aria-label="Mostrar">
        ${[["tudo", "Tudo"], ["gastos", "Gastos"], ["rendas", "Renda extra"], ["fixos", "Fixos"]].map(([k, l]) =>
          `<button role="tab" type="button" data-aba="${k}" aria-selected="${aba === k}">${l}<span class="count">${n[k]}</span></button>`).join("")}
      </div>
      <section class="card">${aba === "fixos" ? painelFixos() : extrato(aba, gastos, rendas, todos)}</section>
      ${mostrarFech ? `<div style="margin-top:14px">${fechamentoCard(plan, i)}</div>` : ""}`;

    view.querySelector("#filtro").addEventListener("change", (e) => { filtroMes = e.target.value; renderGastos(); });
    view.querySelectorAll("[data-aba]").forEach((b) => b.addEventListener("click", () => { aba = b.dataset.aba; renderGastos(); }));
    view.querySelectorAll("[data-add]").forEach((b) => b.addEventListener("click", () => openDialog(b.dataset.add)));
    bindExtrato(renderGastos);
    bindFixos(renderGastos);
  }

  /** Lista única de gastos (−) e renda extra (+), do mais recente para o mais antigo */
  function itensExtrato(gastos, rendas, filtro = "tudo") {
    const its = [];
    if (filtro !== "rendas") for (const g of gastos) its.push({ tipo: "gasto", ...g });
    if (filtro !== "gastos") for (const x of rendas) its.push({ tipo: "renda", ...x });
    return its.sort((a, b) => b.data.localeCompare(a.data) || b.id.localeCompare(a.id));
  }
  function linhaExtrato(it, comApagar = true) {
    if (it.tipo === "renda") {
      return `<li class="tx tx-in"><span class="cat-ico">💼</span>
        <div class="info"><b>${esc(it.desc)}</b><small>Renda extra · ${it.destino === "moto" ? "🏍️ para a moto" : "livre no mês"} · ${fmtDate(it.data)}</small></div>
        <span class="val">+${brl(it.valor)}</span>
        ${comApagar ? `<button class="icon-btn" type="button" data-del-renda="${esc(it.id)}" aria-label="Apagar ${esc(it.desc)}">${lixo}</button>` : ""}</li>`;
    }
    const c = catById(it.cat);
    return `<li class="tx tx-out"><span class="cat-ico" style="background:${c.color}22">${c.ico}</span>
      <div class="info"><b>${esc(it.desc)}</b><small>${c.label} · ${fmtDate(it.data)}</small></div>
      <span class="val">−${brl(it.valor)}</span>
      ${comApagar ? `<button class="icon-btn" type="button" data-del="${esc(it.id)}" aria-label="Apagar ${esc(it.desc)}">${lixo}</button>` : ""}</li>`;
  }
  function extrato(filtro, gastos, rendas, todos) {
    const its = itensExtrato(gastos, rendas, filtro);
    const fx = state.fixos.length && filtro === "tudo" && !todos
      ? `<li class="tx tx-out fixos-line"><span class="cat-ico">📌</span><div class="info"><b>Gastos fixos</b><small>${state.fixos.map((f) => esc(f.desc)).join(", ")} · todo mês</small></div>
          <span class="val">−${brl(fixosTotal())}</span><button class="icon-btn" type="button" data-aba-go="fixos" aria-label="Ver gastos fixos">›</button></li>` : "";
    const vazio = filtro === "rendas"
      ? `<div class="empty"><b>Nenhuma renda extra</b>Fechou um link na bio ou uma identidade visual? Toque em <b style="display:inline;font-size:inherit">+ Renda</b>.</div>`
      : filtro === "gastos" ? `<div class="empty"><b>Sem gastos aqui</b>Toque em <b style="display:inline;font-size:inherit">− Gasto</b> para lançar passagens, lanches…</div>`
      : `<div class="empty"><b>Nada lançado ainda</b>Use <b style="display:inline;font-size:inherit">− Gasto</b> ou <b style="display:inline;font-size:inherit">+ Renda</b> lá em cima.</div>`;
    return its.length || fx ? `<ul class="list">${its.map((x) => linhaExtrato(x)).join("")}${fx}</ul>` : vazio;
  }
  function bindExtrato(rerender) {
    view.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => {
      const g = state.gastos.find((x) => x.id === b.dataset.del);
      if (!g || !confirm(`Apagar "${g.desc}" (${brl(g.valor)})?`)) return;
      state.gastos = state.gastos.filter((x) => x.id !== g.id); save(); rerender(); toast("Gasto apagado");
    }));
    view.querySelectorAll("[data-del-renda]").forEach((b) => b.addEventListener("click", () => {
      const g = state.rendas.find((x) => x.id === b.dataset.delRenda);
      if (!g || !confirm(`Apagar "${g.desc}" (${brl(g.valor)})?`)) return;
      state.rendas = state.rendas.filter((x) => x.id !== g.id); save(); rerender(); toast("Renda apagada");
    }));
    view.querySelectorAll("[data-aba-go]").forEach((b) => b.addEventListener("click", () => { aba = b.dataset.abaGo; filtroMes = filtroMes ?? String(currentMonthIndex()); location.hash === "#gastos" ? renderGastos() : (location.hash = "#gastos"); }));
  }
  function painelFixos() {
    return `<div class="card-head"><h2>Gastos fixos</h2><small>${brl(fixosTotal())}/mês</small></div>
      <p class="hint" style="margin:-6px 0 10px">Entram sozinhos em todos os meses. Não precisa lançar de novo.</p>
      ${state.fixos.length ? `<ul class="list">${state.fixos.map((f) => {
        const c = catById(f.cat);
        return `<li><span class="cat-ico" style="background:${c.color}22">${c.ico}</span>
          <div class="info"><b>${esc(f.desc)}</b><small>${c.label} · todo mês</small></div>
          <span class="val">${brl(f.valor)}</span>
          <button class="icon-btn" type="button" data-del-fixo="${esc(f.id)}" aria-label="Remover ${esc(f.desc)}">${lixo}</button></li>`;
      }).join("")}</ul>` : `<div class="empty"><b>Nenhum gasto fixo</b>Adicione contas que se repetem todo mês.</div>`}
      <form class="fixo-form" id="fixo-form" novalidate>
        <input class="input" name="desc" maxlength="40" placeholder="Ex.: Internet" aria-label="Nome do gasto fixo" required />
        <div class="money-input"><span>R$</span><input name="valor" inputmode="decimal" placeholder="0,00" aria-label="Valor por mês" required /></div>
        <select class="select" name="cat" aria-label="Categoria">${CATS.map((c) => `<option value="${c.id}">${c.ico} ${c.label}</option>`).join("")}</select>
        <button class="btn btn-sm" type="submit">+ Adicionar fixo</button>
      </form>`;
  }
  function bindFixos(rerender) {
    view.querySelectorAll("[data-del-fixo]").forEach((b) => b.addEventListener("click", () => {
      const f = state.fixos.find((x) => x.id === b.dataset.delFixo);
      if (!f || !confirm(`Remover o gasto fixo "${f.desc}"?`)) return;
      state.fixos = state.fixos.filter((x) => x.id !== f.id); save(); rerender(); toast("Gasto fixo removido");
    }));
    const form = view.querySelector("#fixo-form");
    if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const desc = form.desc.value.trim(), valor = parseMoney(form.valor.value);
      if (!desc) { toast("Dê um nome ao gasto fixo"); form.desc.focus(); return; }
      if (!Number.isFinite(valor) || valor <= 0) { toast("Digite um valor maior que zero"); form.valor.focus(); return; }
      state.fixos.push({ id: uid(), desc, valor, cat: form.cat.value }); save(); rerender(); toast(`${desc} adicionado aos fixos`);
    });
  }

  /* ---------- Tela: Plano ---------- */
  function renderPlano() {
    const s = state.settings;
    const plan = buildPlan(s);
    const now = isPreYear() ? -1 : currentMonthIndex();
    const fx = fixosTotal();
    view.innerHTML = `
      ${pageHead("Mês a mês", `Plano ${ANO}`)}
      <p class="muted" style="margin:-8px 0 16px">Quando guardar o dinheiro da moto, toque em <b>Guardei</b> (ou digite o valor que conseguiu).</p>
      <div class="months">${plan.map((m) => {
        const r = realMoto(m.i);
        const done = r != null;
        const freela = soma(rendasDoMes(m.i, "moto"));
        return `<section class="card month ${m.i === now ? "is-now" : ""}" style="animation-delay:${m.i * 25}ms">
          <div class="month-head"><h3>${m.nome}</h3>
            ${m.i === now ? `<span class="tag now">agora</span>` : done ? `<span class="tag done">guardado ✓</span>` : `<span class="tag">${MES_CURTO[m.i]}</span>`}</div>
          <div class="rows">
            <div><span class="muted">Salário</span><span class="mono">${brl(s.salario)}</span></div>
            ${m.notebook ? `<div><span class="muted">Notebook <span class="mono">${m.nbN}/${s.notebookTotal}</span></span><span class="mono">−${brl(m.notebook)}</span></div>` : ""}
            ${m.matricula ? `<div><span class="muted">Matrícula ${m.doSalario ? "(do salário)" : "(da reserva)"}</span><span class="mono">${m.doSalario ? "−" : ""}${brl(m.matricula)}</span></div>` : ""}
            ${m.reserva ? `<div><span class="muted">Reserva faculdade</span><span class="mono">−${brl(m.reserva)}</span></div>` : ""}
            <div><span class="muted">Guardar p/ moto</span><span class="mono">−${brl(m.moto)}</span></div>
            ${fx ? `<div><span class="muted">Gastos fixos</span><span class="mono">−${brl(fx)}</span></div>` : ""}
            <div class="total"><span>Livre p/ o dia a dia</span><span class="mono">${brl(m.sobra - fx)}</span></div>
            ${freela ? `<div><span class="muted">+ Freela p/ moto</span><span class="mono pos">+${brl(freela)}</span></div>` : ""}
          </div>
          ${m.notebook ? `<button type="button" class="chip nb-chip" data-nb="${m.i}" aria-pressed="${nbPago(m.i)}">${nbPago(m.i) ? `✓ Parcela ${m.nbN}/${s.notebookTotal} paga` : `💻 Marcar parcela ${m.nbN}/${s.notebookTotal} como paga`}</button>` : ""}
          <div class="saved">
            <div class="money-input"><span>R$</span><input inputmode="decimal" data-real="${m.i}" value="${moneyStr(r)}" placeholder="${moneyStr(m.moto)}" aria-label="Quanto guardou em ${m.nome}"/></div>
            ${done ? `<button class="btn btn-sm" type="button" data-undo="${m.i}">Desfazer</button>`
              : `<button class="btn btn-sm" type="button" data-guardei="${m.i}" ${m.moto ? "" : "disabled"}>Guardei</button>`}
          </div>
        </section>`;
      }).join("")}</div>`;

    view.querySelectorAll("[data-guardei]").forEach((b) => b.addEventListener("click", () => {
      const i = Number(b.dataset.guardei);
      setReal(i, { moto: plan[i].moto }); save(); renderPlano(); toast(`Boa! ${brl(plan[i].moto)} guardados em ${MESES[i]}`);
    }));
    view.querySelectorAll("[data-undo]").forEach((b) => b.addEventListener("click", () => {
      setReal(Number(b.dataset.undo), { moto: null }); save(); renderPlano();
    }));
    view.querySelectorAll("[data-nb]").forEach((b) => b.addEventListener("click", () => {
      const i = Number(b.dataset.nb), pago = !nbPago(i);
      setReal(i, { nb: pago }); save(); renderPlano();
      toast(pago ? `Parcela ${nbNumero(state.settings, i)}/${state.settings.notebookTotal} marcada como paga` : "Parcela desmarcada");
    }));
    view.querySelectorAll("[data-real]").forEach((inp) => inp.addEventListener("change", () => {
      const i = Number(inp.dataset.real);
      if (inp.value.trim() === "") setReal(i, { moto: null });
      else {
        const v = parseMoney(inp.value);
        if (!Number.isFinite(v) || v < 0) { toast("Valor inválido"); inp.value = moneyStr(realMoto(i)); return; }
        setReal(i, { moto: v });
      }
      save(); renderPlano(); toast("Atualizado");
    }));
  }

  /* ---------- Tela: Simulador da moto ---------- */
  function calcSim() {
    const s = state.settings, sim = state.sim;
    const entrada = sim.entrada == null ? s.meta : sim.entrada;
    const financiado = Math.max(0, sim.preco - entrada);
    const n = Math.max(1, sim.prazo), j = sim.juros / 100;
    const parcela = financiado === 0 ? 0 : j === 0 ? financiado / n : (financiado * j) / (1 - Math.pow(1 + j, -n));
    const totalPago = entrada + parcela * n;
    const juros = Math.max(0, parcela * n - financiado);
    const uso = sim.gasolina + sim.ipva / 12 + sim.seguro + sim.manutencao;
    const custoMes = parcela + uso;
    // Depois de comprar, o dinheiro que era guardado para a moto deixa de sair; o notebook pode já ter acabado
    const plan = buildPlan(s);
    const idx = mesDaMeta(plan, true);
    const mesCompra = idx < 0 ? currentMonthIndex() : Math.min(11, idx + 1);
    const notebookDepois = mesCompra < nbParcelas2027(s) ? s.notebook : 0;
    const reserva = plan[mesCompra].reserva;
    const folga = s.salario - notebookDepois - reserva - fixosTotal() - custoMes;
    return { entrada, financiado, parcela, totalPago, juros, uso, custoMes, mesCompra, idx, notebookDepois, reserva, folga, pctSal: s.salario ? parcela / s.salario : 0 };
  }
  function renderMoto() {
    const sim = state.sim, s = state.settings;
    const f = (name, label, val, suf = "R$", hint = "") => `<label class="field"><span>${label}</span>
      <div class="money-input"><span>${suf}</span><input name="${name}" inputmode="decimal" value="${moneyStr(val)}" /></div>${hint ? `<p class="hint">${hint}</p>` : ""}</label>`;
    view.innerHTML = `
      ${pageHead("Antes de comprar", "Simulador da moto")}
      <div class="grid sim-grid">
        <form class="card" id="sim" novalidate>
          <div class="card-head"><h2>🏍️ A moto</h2></div>
          <div class="settings-grid">
            ${f("preco", "Preço da moto", sim.preco, "R$", "Factor 150 2017 ≈ R$ 11.800 na FIPE")}
            ${f("entrada", "Entrada", sim.entrada == null ? s.meta : sim.entrada, "R$", "Começa com a sua meta")}
            ${f("juros", "Juros ao mês", sim.juros, "%", "Moto usada costuma ficar entre 2% e 3,5%")}
          </div>
          <fieldset class="field"><legend>Prazo</legend>
            <div class="chips">${[12, 24, 36, 48, 60].map((p) => `<button type="button" class="chip" data-prazo="${p}" aria-pressed="${sim.prazo === p}">${p}x</button>`).join("")}</div></fieldset>
          <div class="card-head" style="margin-top:6px"><h2>⛽ Custos para rodar</h2><small>estimativas, ajuste</small></div>
          <div class="settings-grid">
            ${f("gasolina", "Gasolina por mês", sim.gasolina)}
            ${f("manutencao", "Manutenção por mês", sim.manutencao, "R$", "Óleo, pneu, revisão…")}
            ${f("ipva", "IPVA + licenciamento por ano", sim.ipva)}
            ${f("seguro", "Seguro por mês", sim.seguro)}
          </div>
        </form>
        <div id="sim-out"></div>
      </div>`;
    const form = view.querySelector("#sim");
    const out = view.querySelector("#sim-out");
    const paint = () => {
      const c = calcSim();
      const cabe = c.folga >= 0;
      out.innerHTML = `
        <section class="card sim-result">
          <div class="label">Parcela estimada</div>
          <div class="big mono">${brl(c.parcela)}<small class="muted"> /mês</small></div>
          <div class="of">${state.sim.prazo}x · financiando ${brl(c.financiado)}</div>
          <div class="rows" style="margin-top:14px">
            <div><span class="muted">Entrada</span><span class="mono">${brl(c.entrada)}</span></div>
            <div><span class="muted">Juros no total</span><span class="mono">${brl(c.juros)}</span></div>
            <div class="total"><span>Total pago pela moto</span><span class="mono">${brl(c.totalPago)}</span></div>
          </div>
        </section>
        <section class="card" style="margin-top:14px">
          <div class="card-head"><h2>Cabe no seu mês?</h2><span class="tag ${cabe ? "done" : "bad"}">${cabe ? "cabe" : "aperta"}</span></div>
          <p class="hint" style="margin:-6px 0 10px">Comprando em ${c.idx === 12 ? "2028" : MESES[c.mesCompra].toLowerCase()}, quando a entrada estiver pronta.</p>
          <div class="rows">
            <div><span class="muted">Salário</span><span class="mono">${brl(s.salario)}</span></div>
            ${c.notebookDepois ? `<div><span class="muted">Notebook</span><span class="mono">−${brl(c.notebookDepois)}</span></div>` : ""}
            ${c.reserva ? `<div><span class="muted">Reserva faculdade</span><span class="mono">−${brl(c.reserva)}</span></div>` : ""}
            ${fixosTotal() ? `<div><span class="muted">Gastos fixos</span><span class="mono">−${brl(fixosTotal())}</span></div>` : ""}
            <div><span class="muted">Parcela da moto</span><span class="mono">−${brl(c.parcela)}</span></div>
            <div><span class="muted">Gasolina, manutenção, IPVA, seguro</span><span class="mono">−${brl(c.uso)}</span></div>
            <div class="total"><span>Sobra para o dia a dia</span><span class="mono ${cabe ? "" : "neg"}">${brl(c.folga)}</span></div>
          </div>
          ${bar(c.pctSal / 0.3, c.pctSal > 0.3 ? "over" : c.pctSal > 0.25 ? "warn" : "")}
          <p class="hint">A parcela é <b>${Math.round(c.pctSal * 100)}%</b> do salário. ${c.pctSal <= 0.25 ? "Até 25% é um bom limite. 👍" : "O ideal é ficar até 25%: aumente a entrada ou o prazo."}</p>
        </section>`;
    };
    paint();
    form.addEventListener("input", (e) => {
      const k = e.target.name; if (!k) return;
      const v = parseMoney(e.target.value);
      if (k === "entrada") state.sim.entrada = Number.isFinite(v) ? Math.max(0, v) : null;
      else if (Number.isFinite(v) && v >= 0) state.sim[k] = v;
      save(); paint();
    });
    form.querySelectorAll("[data-prazo]").forEach((b) => b.addEventListener("click", () => {
      state.sim.prazo = Number(b.dataset.prazo);
      form.querySelectorAll("[data-prazo]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      save(); paint();
    }));
  }

  /* ---------- Tela: Ajustes ---------- */
  function renderAjustes() {
    const s = state.settings;
    const money = (name, label, hint = "") => `<label class="field"><span>${label}</span>
      <div class="money-input"><span>R$</span><input name="${name}" inputmode="decimal" value="${moneyStr(s[name])}" required/></div>${hint ? `<p class="hint">${hint}</p>` : ""}</label>`;
    const dia = (name, label) => `<label class="field"><span>${label}</span><input name="${name}" type="number" min="1" max="28" value="${s[name]}" /></label>`;
    view.innerHTML = `
      ${pageHead("Seu orçamento", "Ajustes", false)}
      <div class="grid" style="max-width:760px">
        <form class="card" id="cfg" novalidate>
          <div class="card-head"><h2>Renda e contas</h2></div>
          <div class="settings-grid">
            ${money("salario", "Salário mensal")}
            ${money("notebook", "Parcela do notebook")}
            <label class="field"><span>Total de parcelas do notebook</span>
              <input name="notebookTotal" type="number" min="0" max="60" value="${s.notebookTotal}" /></label>
            <label class="field"><span>Parcelas já pagas antes de ${ANO}</span>
              <input name="notebookAntes" type="number" min="0" max="60" value="${s.notebookAntes}" /></label>
            ${money("matricula", "Matrícula da faculdade")}
          </div>
          <fieldset class="field"><legend>Meses da matrícula</legend>
            <div class="chips">${MES_CURTO.map((n, k) => `<button type="button" class="chip" data-mm="${k}" aria-pressed="${s.matriculaMeses.includes(k)}">${n}</button>`).join("")}</div>
            <p class="hint">Todo mês você guarda 1/6 da matrícula na reserva, e ela paga a matrícula quando vencer.</p>
          </fieldset>
          <div class="card-head" style="margin-top:8px"><h2>Meta da moto</h2></div>
          <div class="settings-grid">
            ${money("meta", "Valor da entrada")}
            ${money("motoMes", "Guardar por mês")}
            ${money("inicial", "Já guardado antes de 2027")}
          </div>
          <div class="card-head" style="margin-top:8px"><h2>Dias de cada coisa</h2></div>
          <div class="settings-grid three">
            ${dia("diaSalario", "Salário cai dia")}
            ${dia("diaNotebook", "Notebook vence dia")}
            ${dia("diaMatricula", "Matrícula vence dia")}
          </div>
          <p class="form-error" id="cfg-error" role="alert" hidden></p>
          <button class="btn btn-primary" type="submit">Salvar ajustes</button>
        </form>

        <section class="card">
          <div class="card-head"><h2>🔔 Lembretes</h2></div>
          <p class="muted" style="margin-top:-6px">O app avisa no Painel quando algo vence. Para receber o alerta no celular mesmo com o app fechado, adicione os lembretes ao calendário: dia de guardar o dinheiro da moto, parcelas do notebook, matrícula e fechamento do mês.</p>
          <div class="actions"><button class="btn btn-sm" type="button" id="ics">📅 Adicionar ao calendário</button></div>
          <p class="hint">No iPhone, abra pelo Safari e toque em “Adicionar tudo”. Se mudar os dias acima, gere de novo.</p>
        </section>

        <section class="card">
          <div class="card-head"><h2>Seus dados</h2></div>
          <p class="muted" style="margin-top:-6px">Tudo fica salvo só neste aparelho. Faça um backup de vez em quando para não perder nada.</p>
          <div class="actions">
            <button class="btn btn-sm" type="button" id="exp">⬇ Exportar backup</button>
            <label class="btn btn-sm" style="cursor:pointer">⬆ Importar backup<input type="file" accept="application/json,.json" id="imp" hidden /></label>
            <button class="btn btn-sm btn-ghost-danger" type="button" id="reset">Apagar tudo</button>
          </div>
        </section>
      </div>`;

    const form = view.querySelector("#cfg");
    let meses = [...s.matriculaMeses];
    form.querySelectorAll("[data-mm]").forEach((c) => c.addEventListener("click", () => {
      const k = Number(c.dataset.mm);
      meses = meses.includes(k) ? meses.filter((x) => x !== k) : [...meses, k].sort((a, b) => a - b);
      c.setAttribute("aria-pressed", String(meses.includes(k)));
    }));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const err = form.querySelector("#cfg-error");
      const fail = (m) => { err.textContent = m; err.hidden = false; };
      const fd = new FormData(form);
      const next = { ...s, matriculaMeses: meses };
      for (const k of ["salario", "notebook", "matricula", "meta", "motoMes", "inicial"]) {
        const v = parseMoney(fd.get(k));
        if (!Number.isFinite(v) || v < 0) return fail("Confira os valores: use só números (ex.: 1411 ou 12,50).");
        next[k] = v;
      }
      const tot = Number(fd.get("notebookTotal")), antes = Number(fd.get("notebookAntes"));
      if (!Number.isInteger(tot) || tot < 0 || tot > 60) return fail("Total de parcelas do notebook: um número de 0 a 60.");
      if (!Number.isInteger(antes) || antes < 0 || antes > tot) return fail("Parcelas já pagas: de 0 até o total de parcelas.");
      next.notebookTotal = tot; next.notebookAntes = antes;
      for (const k of ["diaSalario", "diaNotebook", "diaMatricula"]) {
        const v = Number(fd.get(k));
        if (!Number.isInteger(v) || v < 1 || v > 28) return fail("Os dias precisam ser de 1 a 28.");
        next[k] = v;
      }
      err.hidden = true;
      state.settings = next; save(); toast("Ajustes salvos");
    });
    view.querySelector("#ics").addEventListener("click", () => { baixar("lembretes-plano-2027.ics", gerarICS(), "text/calendar;charset=utf-8"); toast("Lembretes gerados"); });
    view.querySelector("#exp").addEventListener("click", () => baixar(`meu-plano-2027-${todayISO()}.json`, JSON.stringify(state, null, 2), "application/json"));
    view.querySelector("#imp").addEventListener("change", async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try {
        const data = JSON.parse(await f.text());
        if (!data || !data.settings) throw new Error();
        if (!confirm("Substituir os dados deste aparelho pelos do backup?")) return;
        state = sanitize(data); save(); renderAjustes(); toast("Backup restaurado");
      } catch { toast("Arquivo de backup inválido"); }
    });
    view.querySelector("#reset").addEventListener("click", () => {
      if (!confirm("Apagar todos os lançamentos e voltar aos valores iniciais? Isso não pode ser desfeito.")) return;
      state = clone(DEFAULTS); save(); renderAjustes(); toast("Dados apagados");
    });
  }

  /* ---------- Lançar gasto / renda extra ---------- */
  const dlg = document.getElementById("gasto-dialog");
  const gForm = document.getElementById("gasto-form");
  const chips = document.getElementById("cat-chips");
  let tipo = "gasto", catSel = "transporte", destino = "moto";
  chips.innerHTML = CATS.map((c) => `<button type="button" class="chip" data-cat="${c.id}" aria-pressed="false">${c.ico} ${c.label}</button>`).join("");
  const press = (key, val) => dlg.querySelectorAll(`[data-${key}]`).forEach((x) =>
    x.setAttribute(key === "tipo" ? "aria-selected" : "aria-pressed", String(x.dataset[key] === val)));
  function setTipo(t) {
    tipo = t;
    press("tipo", t);
    dlg.querySelector("#dlg-title").textContent = t === "gasto" ? "Novo gasto" : "Nova renda extra";
    dlg.querySelector("#cat-field").hidden = t !== "gasto";
    dlg.querySelector("#destino-field").hidden = t !== "renda";
    gForm.desc.placeholder = t === "gasto" ? "Ex.: Passagem do ônibus" : "Ex.: Link na bio da pousada";
    dlg.querySelector("#dlg-submit").textContent = t === "gasto" ? "Salvar gasto" : "Salvar renda";
  }
  chips.addEventListener("click", (e) => {
    const b = e.target.closest("[data-cat]"); if (!b) return;
    catSel = b.dataset.cat; press("cat", catSel);
  });
  dlg.querySelectorAll("[data-tipo]").forEach((b) => b.addEventListener("click", () => setTipo(b.dataset.tipo)));
  dlg.querySelectorAll("[data-destino]").forEach((b) => b.addEventListener("click", () => { destino = b.dataset.destino; press("destino", destino); }));
  function openDialog(t = "gasto") {
    gForm.reset();
    gForm.data.value = todayISO();
    catSel = "transporte"; destino = "moto";
    press("cat", catSel); press("destino", destino);
    setTipo(t);
    document.getElementById("gasto-error").hidden = true;
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
    setTimeout(() => gForm.valor.focus(), 50);
  }
  dlg.querySelector("[data-close]").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  gForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const err = document.getElementById("gasto-error");
    const fail = (m, el) => { err.textContent = m; err.hidden = false; if (el) el.focus(); };
    const valor = parseMoney(gForm.valor.value);
    const desc = gForm.desc.value.trim();
    const data = gForm.data.value;
    if (!Number.isFinite(valor) || valor <= 0) return fail("Digite um valor maior que zero.", gForm.valor);
    if (!desc) return fail("Escreva uma descrição curta.", gForm.desc);
    if (!isISO(data)) return fail("Escolha a data.");
    if (tipo === "gasto") state.gastos.push({ id: uid(), data, desc, cat: catSel, valor });
    else state.rendas.push({ id: uid(), data, desc, valor, destino });
    save(); dlg.close();
    toast(tipo === "gasto" ? `Gasto de ${brl(valor)} salvo` : destino === "moto" ? `+${brl(valor)} para a moto 🏍️` : `+${brl(valor)} de renda extra`);
    if (data.startsWith(String(ANO))) filtroMes = String(Number(data.slice(5, 7)) - 1);
    aba = "tudo";
    render();
  });
  document.getElementById("fab").addEventListener("click", () => openDialog(location.hash === "#gastos" && aba === "rendas" ? "renda" : "gasto"));

  /* ---------- Toast ---------- */
  let tt;
  function toast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg; el.classList.add("show");
    clearTimeout(tt); tt = setTimeout(() => el.classList.remove("show"), 2200);
  }

  /* ---------- Rotas ---------- */
  const ROUTES = { painel: renderPainel, gastos: renderGastos, plano: renderPlano, moto: renderMoto, ajustes: renderAjustes };
  function render() {
    const name = (location.hash || "#painel").slice(1);
    const key = ROUTES[name] ? name : "painel";
    document.querySelectorAll(".nav-link").forEach((a) => {
      if (a.dataset.view === key) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    const run = () => { ROUTES[key](); window.scrollTo({ top: 0 }); };
    if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = document.startViewTransition(run); t.ready.catch(() => {}); t.finished.catch(() => {});
    } else run();
  }
  window.addEventListener("hashchange", render);
  window.addEventListener("storage", (e) => { if (e.key === KEY) { state = load(); render(); } });
  render();

  /* ---------- PWA ---------- */
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    // Quando uma versão nova do app assume, recarrega uma vez para não misturar arquivos velhos e novos
    const tinhaVersao = !!navigator.serviceWorker.controller;
    let recarregou = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!tinhaVersao || recarregou) return;
      recarregou = true; location.reload();
    });
    window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" })
      .then((r) => r.update()).catch(() => {}));
  }
})();
