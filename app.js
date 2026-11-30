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
    },
    real: {},
    gastos: [],
  };

  /* ---------- Estado ---------- */
  const clone = (o) => JSON.parse(JSON.stringify(o));
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return clone(DEFAULTS);
      return sanitize(JSON.parse(raw));
    } catch { return clone(DEFAULTS); }
  }
  function sanitize(d) {
    const s = { ...DEFAULTS.settings, ...(d && d.settings) };
    for (const k of Object.keys(DEFAULTS.settings)) {
      if (k === "matriculaMeses") continue;
      s[k] = Math.max(0, Number(s[k]) || 0);
    }
    if (d && d.settings && d.settings.notebookTotal == null && d.settings.notebookParcelas != null) {
      s.notebookTotal = Math.max(0, Number(d.settings.notebookParcelas) || 0); // dados da versão anterior
    }
    delete s.notebookParcelas;
    s.notebookTotal = Math.min(60, Math.round(s.notebookTotal));
    s.notebookAntes = Math.min(s.notebookTotal, Math.round(s.notebookAntes));
    s.matriculaMeses = Array.isArray(s.matriculaMeses)
      ? [...new Set(s.matriculaMeses.map(Number).filter((m) => m >= 0 && m < 12))].sort((a, b) => a - b)
      : [6];
    const real = {};
    if (d && d.real && typeof d.real === "object") {
      for (const [k, v] of Object.entries(d.real)) {
        const i = Number(k);
        if (!(i >= 0 && i < 12) || !v || typeof v !== "object") continue;
        const e = {};
        if (v.moto != null && v.moto !== "" && Number.isFinite(Number(v.moto))) e.moto = Math.max(0, Number(v.moto));
        if (v.nb === true) e.nb = true;
        if (Object.keys(e).length) real[i] = e;
      }
    }
    const gastos = Array.isArray(d && d.gastos) ? d.gastos
      .filter((g) => g && /^\d{4}-\d{2}-\d{2}$/.test(g.data) && Number.isFinite(Number(g.valor)))
      .map((g) => ({
        id: String(g.id || uid()), data: g.data, desc: String(g.desc || "").slice(0, 60),
        cat: catById(g.cat).id, valor: Math.max(0, Number(g.valor)),
      })) : [];
    return { settings: s, real, gastos };
  }
  let state = load();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch { toast("Não consegui salvar neste aparelho"); }
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  /* ---------- Cálculos ---------- */
  function buildPlan(s) {
    // Matrícula a cada 6 meses: guarda 1/6 do valor todo mês na reserva da faculdade
    const reservaMes = s.matriculaMeses.length && s.matricula > 0 ? Math.ceil(s.matricula / 6) : 0;
    const first = s.matriculaMeses[0];
    let saldo = 0, motoPlan = s.inicial;
    return MESES.map((nome, i) => {
      const notebook = i < nbParcelas2027(s) ? s.notebook : 0;
      const temMatricula = s.matriculaMeses.includes(i);
      // A primeira matrícula do ano (se for em janeiro) sai do salário; as outras saem da reserva.
      const doSalario = temMatricula && i === first && i === 0;
      const reserva = doSalario ? 0 : reservaMes;
      const moto = s.motoMes;
      const matricula = temMatricula ? s.matricula : 0;
      const sobra = s.salario - notebook - reserva - moto - (doSalario ? matricula : 0);
      saldo = saldo + reserva - (temMatricula && !doSalario ? matricula : 0);
      motoPlan += moto;
      return { i, nome, notebook, nbN: nbNumero(s, i), matricula, doSalario, reserva, moto, sobra, saldoReserva: saldo, motoAcumPlan: motoPlan };
    });
  }
  function currentMonthIndex() {
    const d = new Date();
    if (d.getFullYear() < ANO) return 0;
    if (d.getFullYear() > ANO) return 11;
    return d.getMonth();
  }
  const isPreYear = () => new Date().getFullYear() < ANO;
  function realMoto(i) { const r = state.real[i]; return r && Number.isFinite(r.moto) ? r.moto : null; }
  function setReal(i, patch) {
    const e = { ...(state.real[i] || {}), ...patch };
    for (const k of Object.keys(e)) if (e[k] == null || e[k] === false) delete e[k];
    if (Object.keys(e).length) state.real[i] = e; else delete state.real[i];
  }

  /* Notebook: parcela de cada mês e quantas já foram pagas */
  function nbParcelas2027(s) { return Math.max(0, Math.min(12, s.notebookTotal - s.notebookAntes)); }
  function nbNumero(s, i) { return i < nbParcelas2027(s) ? s.notebookAntes + i + 1 : null; }
  const nbPago = (i) => !!(state.real[i] && state.real[i].nb);
  function nbStatus(s) {
    const n = nbParcelas2027(s);
    let pagas = s.notebookAntes, prox = null;
    for (let i = 0; i < n; i++) {
      if (nbPago(i)) pagas++;
      else if (prox == null) prox = i;
    }
    return { total: s.notebookTotal, pagas, prox, proxNumero: prox == null ? null : nbNumero(s, prox),
      falta: Math.max(0, s.notebookTotal - pagas) * s.notebook, quitado: s.notebookTotal > 0 && pagas >= s.notebookTotal };
  }
  function totalGuardado() {
    let t = state.settings.inicial;
    for (let i = 0; i < 12; i++) t += realMoto(i) ?? 0;
    return t;
  }
  function previsaoMeta(plan) {
    let cum = state.settings.inicial;
    if (cum >= state.settings.meta) return "Já atingida";
    for (const m of plan) {
      cum += realMoto(m.i) ?? m.moto;
      if (cum >= state.settings.meta) return `${m.nome}/${ANO}`;
    }
    return "Depois de 2027";
  }
  function gastosDoMes(i) {
    const pref = `${ANO}-${String(i + 1).padStart(2, "0")}`;
    return state.gastos.filter((g) => g.data.startsWith(pref));
  }
  const soma = (arr) => arr.reduce((t, g) => t + g.valor, 0);

  /* ---------- Formatação ---------- */
  const fmt0 = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
  const fmt2 = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  const brl = (v) => (Number.isInteger(Math.round(v * 100) / 100) ? fmt0 : fmt2).format(v);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function parseMoney(str) {
    if (typeof str === "number") return str;
    let t = String(str || "").trim().replace(/[^\d,.-]/g, "");
    if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
    const n = Number(t);
    return Number.isFinite(n) ? Math.round(n * 100) / 100 : NaN;
  }
  const moneyStr = (n) => (n == null ? "" : String(n).replace(".", ","));
  function fmtDate(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    return `${String(d).padStart(2, "0")} ${MES_CURTO[m - 1]}${y !== ANO ? " " + y : ""}`;
  }
  const todayISO = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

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
    let cum = state.settings.inicial;
    for (let i = 0; i < 12; i++) {
      cum += realMoto(i) ?? 0;
      if (i <= now || realMoto(i) != null) real.push(cum); else break;
    }
    const max = Math.max(meta * 1.15, ...planned, ...real, 1);
    const x = (i) => P.l + (i * (W - P.l - P.r)) / 11;
    const y = (v) => H - P.b - (v / max) * (H - P.t - P.b);
    const path = (arr) => arr.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
    const ticks = [0, 0.5, 1].map((f) => Math.round((max * f) / 500) * 500);
    let g = "";
    for (const t of ticks) g += `<line class="grid-line" x1="${P.l}" x2="${W - P.r}" y1="${y(t)}" y2="${y(t)}"/><text x="${P.l - 8}" y="${y(t) + 4}" text-anchor="end">${t >= 1000 ? (t / 1000).toLocaleString("pt-BR") + " mil" : t}</text>`;
    for (let i = 0; i < 12; i += 1) g += `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${MES_CURTO[i]}</text>`;
    const area = `${path(planned)}L${x(11)},${y(0)}L${x(0)},${y(0)}Z`;
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolução do dinheiro guardado para a moto">
      <defs><linearGradient id="ga" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#C6F36B" stop-opacity=".22"/><stop offset="1" stop-color="#C6F36B" stop-opacity="0"/></linearGradient></defs>
      ${g}
      <line x1="${P.l}" x2="${W - P.r}" y1="${y(meta)}" y2="${y(meta)}" stroke="#F5C35B" stroke-width="1.5" stroke-dasharray="6 5"/>
      <text x="${W - P.r}" y="${y(meta) - 6}" text-anchor="end" style="fill:#F5C35B">meta ${brl(meta)}</text>
      <path d="${area}" fill="url(#ga)"/>
      <path d="${path(planned)}" fill="none" stroke="#C6F36B" stroke-opacity=".55" stroke-width="2" stroke-dasharray="4 4"/>
      ${real.length ? `<path d="${path(real)}" fill="none" stroke="#C6F36B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${x(real.length - 1)}" cy="${y(real[real.length - 1])}" r="5" fill="#C6F36B"/>` : ""}
    </svg>`;
  }

  function barChart(plan) {
    const W = 640, H = 200, P = { l: 44, r: 8, t: 10, b: 26 };
    const gastos = plan.map((m) => soma(gastosDoMes(m.i)));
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
      <text x="70" y="88" text-anchor="middle" style="font:600 15px var(--font-mono);fill:#EEF3EF">${brl(total)}</text></svg>`;
  }

  /* ---------- Telas ---------- */
  const view = document.getElementById("view");

  function renderPainel() {
    const s = state.settings;
    const plan = buildPlan(s);
    const now = currentMonthIndex();
    const m = plan[now];
    const guardado = totalGuardado();
    const pct = s.meta ? guardado / s.meta : 0;
    const faltam = Math.max(0, s.meta - guardado);
    const gastoMes = soma(gastosDoMes(now));
    const disponivel = m.sobra - gastoMes;
    const anoGastos = state.gastos.filter((g) => g.data.startsWith(String(ANO)));
    const porCat = CATS.map((c) => ({ ...c, v: soma(anoGastos.filter((g) => g.cat === c.id)) }));
    const previsao = previsaoMeta(plan);

    const proximos = [];
    for (const i of s.matriculaMeses) if (i >= now) proximos.push({ i, t: "Matrícula da faculdade", d: plan[i].doSalario ? "Sai do salário" : "Paga com a reserva", v: s.matricula });
    const nb = nbStatus(s);
    if (nb.prox != null) {
      const rest = nb.total - nb.pagas;
      proximos.push({ i: nb.prox, t: `Parcela ${nb.proxNumero}/${nb.total} do notebook`,
        d: !isPreYear() && nb.prox < now ? "Em atraso" : `${rest} ${rest === 1 ? "parcela restante" : "parcelas restantes"}`, v: s.notebook });
    }
    const idxMeta = MESES.findIndex((n) => previsao.startsWith(n));
    if (idxMeta >= 0) proximos.push({ i: idxMeta, t: "Entrada da moto pronta", d: `Meta de ${brl(s.meta)}`, v: null });
    proximos.sort((a, b) => a.i - b.i);

    view.innerHTML = `
      <header class="page-head">
        <div>
          <div class="eyebrow">${isPreYear() ? "Começa em janeiro" : MESES[now] + " · " + ANO}</div>
          <h1>Meu plano 2027</h1>
        </div>
      </header>

      <div class="grid dash">
        <section class="card hero" aria-labelledby="h-moto">
          <div>
            <div class="label" id="h-moto">Entrada da moto</div>
            <div class="big mono">${brl(guardado)}</div>
            <div class="of">de ${brl(s.meta)} · faltam <b>${brl(faltam)}</b></div>
            <div class="hero-meta">
              <span class="pill ${faltam === 0 ? "ok" : ""}">🎯 Previsão: ${esc(previsao)}</span>
              <span class="pill">Guardando ${brl(s.motoMes)}/mês</span>
            </div>
          </div>
          ${ringSVG(pct)}
        </section>

        <section class="card" aria-labelledby="h-prox">
          <div class="card-head"><h2 id="h-prox">Próximos marcos</h2></div>
          ${proximos.length ? `<ul class="timeline">${proximos.slice(0, 4).map((p) => `
            <li><div class="tl-date"><b>${MES_CURTO[p.i]}</b>${ANO}</div>
              <div class="tl-body"><div>${esc(p.t)}</div><small>${esc(p.d)}</small></div>
              ${p.v != null ? `<div class="tl-val">${brl(p.v)}</div>` : ""}</li>`).join("")}</ul>`
            : `<p class="muted">Nada pendente para este ano. 🎉</p>`}
        </section>

        <div class="grid kpis span-2">
          <section class="card kpi"><div class="k-label"><span class="dot" style="background:#93A39A"></span>Sobra prevista em ${MES_CURTO[now]}</div>
            <div class="k-value">${brl(m.sobra)}</div><div class="k-foot">Depois das contas e de guardar</div></section>
          <section class="card kpi"><div class="k-label"><span class="dot" style="background:#FF8F6B"></span>Gasto em ${MES_CURTO[now]}</div>
            <div class="k-value">${brl(gastoMes)}</div><div class="k-foot">${gastosDoMes(now).length} ${gastosDoMes(now).length === 1 ? "lançamento" : "lançamentos"}</div></section>
          <section class="card kpi"><div class="k-label"><span class="dot" style="background:${disponivel < 0 ? "#FF6B6B" : "#C6F36B"}"></span>Ainda disponível</div>
            <div class="k-value ${disponivel < 0 ? "neg" : ""}">${brl(disponivel)}</div><div class="k-foot">${disponivel < 0 ? "Passou do planejado" : "Para gastar até o fim do mês"}</div></section>
          <section class="card kpi"><div class="k-label"><span class="dot" style="background:#5ECBB9"></span>Reserva da faculdade</div>
            <div class="k-value">${brl(m.saldoReserva)}</div><div class="k-foot">Previsto em ${MES_CURTO[now]}</div></section>
        </div>

        ${s.notebookTotal ? notebookCard(s, nb, now) : ""}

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
          ${anoGastos.length ? `<div class="donut-wrap">${donut(porCat)}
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
  }

  function notebookCard(s, nb, now) {
    const segs = [];
    for (let k = 1; k <= nb.total; k++) {
      const i = k - s.notebookAntes - 1; // mês de 2027 desta parcela (negativo = antes de 2027)
      const pago = k <= s.notebookAntes || (i >= 0 && i < 12 && nbPago(i));
      const quando = i < 0 ? "antes de 2027" : i < 12 ? `${MESES[i]}/${ANO}` : "depois de 2027";
      const cls = pago ? "pago" : i === nb.prox ? (!isPreYear() && i < now ? "atraso" : "prox") : "";
      segs.push(`<span class="nb-seg ${cls}" title="Parcela ${k}/${nb.total} · ${quando}${pago ? " · paga" : ""}"></span>`);
    }
    const atrasada = nb.prox != null && !isPreYear() && nb.prox < now;
    return `<section class="card span-2 nb-card" aria-labelledby="h-nb">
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

  let filtroMes = null;
  function renderGastos() {
    if (filtroMes == null) filtroMes = String(currentMonthIndex());
    const lista = (filtroMes === "todos" ? state.gastos.slice() : gastosDoMes(Number(filtroMes)))
      .sort((a, b) => b.data.localeCompare(a.data) || b.id.localeCompare(a.id));
    const total = soma(lista);
    const plan = buildPlan(state.settings);
    const sobra = filtroMes === "todos" ? plan.reduce((t, m) => t + m.sobra, 0) : plan[Number(filtroMes)].sobra;

    view.innerHTML = `
      <header class="page-head"><div><div class="eyebrow">Lançamentos</div><h1>Gastos</h1></div></header>
      <div class="toolbar">
        <select class="select" id="filtro" aria-label="Filtrar por mês">
          ${MESES.map((n, i) => `<option value="${i}" ${String(i) === filtroMes ? "selected" : ""}>${n} ${ANO}</option>`).join("")}
          <option value="todos" ${filtroMes === "todos" ? "selected" : ""}>Todos os lançamentos</option>
        </select>
        <button class="btn btn-sm" type="button" data-add>+ Novo gasto</button>
      </div>
      <div class="grid kpis" style="margin-bottom:14px">
        <section class="card kpi"><div class="k-label">Total gasto</div><div class="k-value">${brl(total)}</div></section>
        <section class="card kpi"><div class="k-label">Sobra prevista</div><div class="k-value">${brl(sobra)}</div></section>
        <section class="card kpi"><div class="k-label">Diferença</div><div class="k-value ${sobra - total < 0 ? "neg" : ""}">${brl(sobra - total)}</div></section>
      </div>
      <section class="card">
        ${lista.length ? `<ul class="list">${lista.map((g) => {
          const c = catById(g.cat);
          return `<li><span class="cat-ico" style="background:${c.color}22">${c.ico}</span>
            <div class="info"><b>${esc(g.desc)}</b><small>${c.label} · ${fmtDate(g.data)}</small></div>
            <span class="val">${brl(g.valor)}</span>
            <button class="icon-btn" type="button" data-del="${esc(g.id)}" aria-label="Apagar ${esc(g.desc)}">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 7h14M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button></li>`;
        }).join("")}</ul>`
          : `<div class="empty"><b>Sem gastos aqui</b>Lance passagens, lanches, recargas… e veja quanto ainda sobra no mês.</div>`}
      </section>`;

    view.querySelector("#filtro").addEventListener("change", (e) => { filtroMes = e.target.value; renderGastos(); });
    view.querySelector("[data-add]").addEventListener("click", openGasto);
    view.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => {
      const g = state.gastos.find((x) => x.id === b.dataset.del);
      if (!g || !confirm(`Apagar "${g.desc}" (${brl(g.valor)})?`)) return;
      state.gastos = state.gastos.filter((x) => x.id !== g.id);
      save(); renderGastos(); toast("Gasto apagado");
    }));
  }

  function renderPlano() {
    const s = state.settings;
    const plan = buildPlan(s);
    const now = isPreYear() ? -1 : currentMonthIndex();
    view.innerHTML = `
      <header class="page-head"><div><div class="eyebrow">Mês a mês</div><h1>Plano ${ANO}</h1></div></header>
      <p class="muted" style="margin:-8px 0 16px">Quando guardar o dinheiro da moto, toque em <b>Guardei</b> (ou digite o valor que conseguiu).</p>
      <div class="months">${plan.map((m) => {
        const r = realMoto(m.i);
        const done = r != null;
        return `<section class="card month ${m.i === now ? "is-now" : ""}" style="animation-delay:${m.i * 25}ms">
          <div class="month-head"><h3>${m.nome}</h3>
            ${m.i === now ? `<span class="tag now">agora</span>` : done ? `<span class="tag done">guardado ✓</span>` : `<span class="tag">${MES_CURTO[m.i]}</span>`}</div>
          <div class="rows">
            <div><span class="muted">Salário</span><span class="mono">${brl(s.salario)}</span></div>
            ${m.notebook ? `<div><span class="muted">Notebook <span class="mono">${m.nbN}/${s.notebookTotal}</span></span><span class="mono">−${brl(m.notebook)}</span></div>` : ""}
            ${m.matricula ? `<div><span class="muted">Matrícula ${m.doSalario ? "(do salário)" : "(da reserva)"}</span><span class="mono">${m.doSalario ? "−" : ""}${brl(m.matricula)}</span></div>` : ""}
            ${m.reserva ? `<div><span class="muted">Reserva faculdade</span><span class="mono">−${brl(m.reserva)}</span></div>` : ""}
            <div><span class="muted">Guardar p/ moto</span><span class="mono">−${brl(m.moto)}</span></div>
            <div class="total"><span>Sobra livre</span><span class="mono">${brl(m.sobra)}</span></div>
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

  function renderAjustes() {
    const s = state.settings;
    const money = (name, label, hint = "") => `<label class="field"><span>${label}</span>
      <div class="money-input"><span>R$</span><input name="${name}" inputmode="decimal" value="${moneyStr(s[name])}" required/></div>${hint ? `<p class="hint">${hint}</p>` : ""}</label>`;
    view.innerHTML = `
      <header class="page-head"><div><div class="eyebrow">Seu orçamento</div><h1>Ajustes</h1></div></header>
      <div class="grid" style="max-width:760px">
        <form class="card" id="cfg" novalidate>
          <div class="card-head"><h2>Renda e contas fixas</h2></div>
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
            <div class="chips">${MES_CURTO.map((n, i) => `<button type="button" class="chip" data-mm="${i}" aria-pressed="${s.matriculaMeses.includes(i)}">${n}</button>`).join("")}</div>
            <p class="hint">Todo mês você guarda 1/6 da matrícula na reserva, e ela paga a matrícula quando vencer.</p>
          </fieldset>
          <div class="card-head" style="margin-top:8px"><h2>Meta da moto</h2></div>
          <div class="settings-grid">
            ${money("meta", "Valor da entrada")}
            ${money("motoMes", "Guardar por mês")}
            ${money("inicial", "Já guardado antes de 2027")}
          </div>
          <p class="form-error" id="cfg-error" role="alert" hidden></p>
          <button class="btn btn-primary" type="submit">Salvar ajustes</button>
        </form>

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
      const i = Number(c.dataset.mm);
      meses = meses.includes(i) ? meses.filter((x) => x !== i) : [...meses, i].sort((a, b) => a - b);
      c.setAttribute("aria-pressed", String(meses.includes(i)));
    }));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const err = form.querySelector("#cfg-error");
      const fd = new FormData(form);
      const next = { ...s, matriculaMeses: meses };
      for (const k of ["salario", "notebook", "matricula", "meta", "motoMes", "inicial"]) {
        const v = parseMoney(fd.get(k));
        if (!Number.isFinite(v) || v < 0) { err.textContent = "Confira os valores: use só números (ex.: 1411 ou 12,50)."; err.hidden = false; return; }
        next[k] = v;
      }
      const tot = Number(fd.get("notebookTotal")), antes = Number(fd.get("notebookAntes"));
      if (!Number.isInteger(tot) || tot < 0 || tot > 60) { err.textContent = "Total de parcelas do notebook: um número de 0 a 60."; err.hidden = false; return; }
      if (!Number.isInteger(antes) || antes < 0 || antes > tot) { err.textContent = "Parcelas já pagas: de 0 até o total de parcelas."; err.hidden = false; return; }
      next.notebookTotal = tot; next.notebookAntes = antes;
      err.hidden = true;
      state.settings = next; save(); toast("Ajustes salvos");
    });
    view.querySelector("#exp").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: `meu-plano-2027-${todayISO()}.json` });
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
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
      if (!confirm("Apagar todos os gastos e voltar aos valores iniciais? Isso não pode ser desfeito.")) return;
      state = clone(DEFAULTS); save(); renderAjustes(); toast("Dados apagados");
    });
  }

  /* ---------- Novo gasto ---------- */
  const dlg = document.getElementById("gasto-dialog");
  const gForm = document.getElementById("gasto-form");
  const chips = document.getElementById("cat-chips");
  let catSel = "transporte";
  chips.innerHTML = CATS.map((c) => `<button type="button" class="chip" data-cat="${c.id}" aria-pressed="false">${c.ico} ${c.label}</button>`).join("");
  chips.addEventListener("click", (e) => {
    const b = e.target.closest("[data-cat]"); if (!b) return;
    catSel = b.dataset.cat;
    chips.querySelectorAll("[data-cat]").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.cat === catSel)));
  });
  function openGasto() {
    gForm.reset();
    const t = todayISO();
    gForm.data.value = t;
    catSel = "transporte";
    chips.querySelectorAll("[data-cat]").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.cat === catSel)));
    document.getElementById("gasto-error").hidden = true;
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
    setTimeout(() => gForm.valor.focus(), 50);
  }
  dlg.querySelector("[data-close]").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  gForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const err = document.getElementById("gasto-error");
    const valor = parseMoney(gForm.valor.value);
    const desc = gForm.desc.value.trim();
    const data = gForm.data.value;
    if (!Number.isFinite(valor) || valor <= 0) { err.textContent = "Digite um valor maior que zero."; err.hidden = false; gForm.valor.focus(); return; }
    if (!desc) { err.textContent = "Escreva uma descrição curta."; err.hidden = false; gForm.desc.focus(); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) { err.textContent = "Escolha a data."; err.hidden = false; return; }
    state.gastos.push({ id: uid(), data, desc, cat: catSel, valor });
    save(); dlg.close(); toast(`Gasto de ${brl(valor)} salvo`);
    if (data.startsWith(String(ANO))) filtroMes = String(Number(data.slice(5, 7)) - 1);
    render();
  });
  document.getElementById("fab").addEventListener("click", openGasto);

  /* ---------- Toast ---------- */
  let tt;
  function toast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg; el.classList.add("show");
    clearTimeout(tt); tt = setTimeout(() => el.classList.remove("show"), 2200);
  }

  /* ---------- Rotas ---------- */
  const ROUTES = { painel: renderPainel, gastos: renderGastos, plano: renderPlano, ajustes: renderAjustes };
  function render() {
    const name = (location.hash || "#painel").slice(1);
    const fn = ROUTES[name] || renderPainel;
    document.querySelectorAll(".nav-link").forEach((a) => {
      if (a.dataset.view === (ROUTES[name] ? name : "painel")) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    const run = () => { fn(); window.scrollTo({ top: 0 }); };
    if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) { const t = document.startViewTransition(run); t.ready.catch(() => {}); t.finished.catch(() => {}); }
    else run();
  }
  window.addEventListener("hashchange", render);
  window.addEventListener("storage", (e) => { if (e.key === KEY) { state = load(); render(); } });
  render();

  /* ---------- PWA ---------- */
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
  }
})();
