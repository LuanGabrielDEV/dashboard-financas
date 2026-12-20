/* ContAi — painel financeiro pessoal (PWA, dados só no aparelho) */
(() => {
  "use strict";

  const KEY = "fin2027.v1";
  const ANO = 2027;
  const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
  const MES_CURTO = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  const CATS_PADRAO = [
    { id: "transporte", label: "Transporte", ico: "bus", color: "#7FB8A4" },
    { id: "alimentacao", label: "Alimentação", ico: "food", color: "#E9A23B" },
    { id: "faculdade", label: "Faculdade", ico: "cap", color: "#8C9EFF" },
    { id: "celular", label: "Celular e internet", ico: "phone", color: "#D98BB0" },
    { id: "lazer", label: "Lazer", ico: "ticket", color: "#B9A6F2" },
    { id: "contas", label: "Contas e faturas", ico: "card", color: "#C9C3B6" },
    { id: "outros", label: "Outros", ico: "box", color: "#8F8A80" },
  ];
  let CATS = CATS_PADRAO.map((c) => ({ ...c })); // o usuário pode criar, renomear e trocar ícone/cor (state.categorias)
  const catById = (id) => CATS.find((c) => c.id === id) || CATS.find((c) => c.id === "outros") || CATS[CATS.length - 1];
  const catValida = (id, padrao) => (CATS.some((c) => c.id === id) ? id : CATS.some((c) => c.id === padrao) ? padrao : CATS[0].id);
  const CORES_CAT = ["#7FB8A4", "#E9A23B", "#8C9EFF", "#D98BB0", "#B9A6F2", "#C9C3B6", "#FF6B2C", "#8FCBA3", "#F2555A", "#6FB3E0", "#E6D36A", "#8F8A80"];
  const ORIGENS = [
    { id: "freela", label: "Freela" }, { id: "decimo", label: "13º salário" }, { id: "salario", label: "Salário extra" },
    { id: "presente", label: "Presente" }, { id: "venda", label: "Venda" }, { id: "outro", label: "Outro" },
  ];
  const origemLabel = (id) => (ORIGENS.find((o) => o.id === id) || ORIGENS[0]).label;
  const DESTINOS = { moto: "para a moto", livre: "livre no mês", reserva: "guardado na conta" };
  const ICONS = {
    bus: '<rect x="5" y="3.5" width="14" height="14" rx="3"/><path d="M5 11h14M8.5 20.5v-3M15.5 20.5v-3"/><circle cx="8.5" cy="14.5" r=".6"/><circle cx="15.5" cy="14.5" r=".6"/>',
    food: '<path d="M7 3v8a2 2 0 0 0 2 2v8M11 3v6M7 3v6M17 21V3c-2 1-3 4-3 8h3"/>',
    cap: '<path d="M2.5 9 12 4.5 21.5 9 12 13.5z"/><path d="M6.5 11v4.5c1.6 1.4 3.4 2 5.5 2s3.9-.6 5.5-2V11M21.5 9v5"/>',
    phone: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
    ticket: '<path d="M3.5 8.5a2 2 0 0 0 0 4v3a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-3a2 2 0 0 1 0-4v-3a2 2 0 0 0-2-2h-13a2 2 0 0 0-2 2z"/><path d="M14 4v2.5M14 10.5v2.5M14 17v.5"/>',
    box: '<path d="m3.5 7.5 8.5-4 8.5 4v9l-8.5 4-8.5-4z"/><path d="m3.5 7.5 8.5 4 8.5-4M12 11.5v9"/>',
    bank: '<path d="M3 9.5 12 4l9 5.5M4.5 20.5h15M6 10.5v7M10 10.5v7M14 10.5v7M18 10.5v7"/>',
    card: '<rect x="2.5" y="5.5" width="19" height="13" rx="2.5"/><path d="M2.5 10h19M6.5 14.5h4"/>',
    cash: '<rect x="2.5" y="6.5" width="19" height="11" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9.5v5M18 9.5v5"/>',
    piggy: '<path d="M19 11.5c0-3.6-3.1-6-7-6-4.3 0-7.5 2.7-7.5 6.3 0 2 .9 3.6 2.5 4.7V20h3v-2h4v2h3v-3c1-.5 1.8-1.3 2.2-2.3H21.5v-3.2z"/><path d="M9.5 5.6c.3-1.3 1.4-2.1 2.8-2.1M15.5 10.5h.01"/>',
    moto: '<circle cx="5.5" cy="16.5" r="3.5"/><circle cx="18.5" cy="16.5" r="3.5"/><path d="M5.5 16.5 10 9h5l3.5 7.5M8 9h3M15 9l-1.5-3H16"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 12.5h18"/>',
    pin: '<path d="M12 21s-6.5-5.6-6.5-11A6.5 6.5 0 0 1 18.5 10c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    alert: '<path d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4.5M12 17h.01"/>',
    bell: '<path d="M6 16.5V11a6 6 0 1 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4.5V11h-6.5"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="9.5" r="1.8"/><path d="m21 15.5-5-5-9 9"/>',
    upload: '<path d="M12 15.5V4M7 8.5l5-4.5 5 4.5M4.5 15v3.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V15"/>',
    download: '<path d="M12 4v11.5M7 11l5 4.5 5-4.5M4.5 15v3.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V15"/>',
    chat: '<path d="M20.5 12c0 4.1-3.8 7.5-8.5 7.5-1.3 0-2.6-.3-3.7-.8L3.5 20l1.4-3.9C4 14.9 3.5 13.5 3.5 12c0-4.1 3.8-7.5 8.5-7.5s8.5 3.4 8.5 7.5z"/>',
    send: '<path d="M4.5 12h13M12.5 6l6 6-6 6"/>',
    chevron: '<path d="m9 6 6 6-6 6"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    laptop: '<rect x="4.5" y="5" width="15" height="10.5" rx="1.5"/><path d="M2.5 19h19"/>',
    chart: '<path d="M4 20V4M4 20h16M8.5 16v-4M12.5 16V9M16.5 16v-6"/>',
    sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>',
    home: '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5M10 20v-5.5h4V20"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
    pill: '<rect x="2.8" y="8.6" width="18.4" height="6.8" rx="3.4" transform="rotate(-45 12 12)"/><path d="m9.6 9.6 4.8 4.8"/>',
    gift: '<rect x="3.5" y="8.5" width="17" height="4" rx="1"/><path d="M5 12.5v8h14v-8M12 8.5v12M12 8.5S7 8.5 7 6.8C7 4.5 10.5 5 12 8.5zM12 8.5s5 0 5-1.7c0-2.3-3.5-1.8-5 1.7z"/>',
    shirt: '<path d="M8.5 3.5 4 6l1.5 4 2-1v11.5h9V9l2 1L20 6l-4.5-2.5a3.5 3.5 0 0 1-7 0z"/>',
    dumbbell: '<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
    paw: '<circle cx="6.5" cy="10.5" r="1.7"/><circle cx="10" cy="6.5" r="1.7"/><circle cx="14.5" cy="6.5" r="1.7"/><circle cx="18" cy="10.5" r="1.7"/><path d="M12 12.5c-2.8 0-5 3.2-5 5.3 0 1.6 1.4 2.2 2.7 2.2 1 0 1.5-.5 2.3-.5s1.3.5 2.3.5c1.3 0 2.7-.6 2.7-2.2 0-2.1-2.2-5.3-5-5.3z"/>',
    game: '<path d="M7 8h10a4 4 0 0 1 4 4.5l-.5 3.2a2.4 2.4 0 0 1-4.2 1.1L14.5 15h-5l-1.8 1.8a2.4 2.4 0 0 1-4.2-1.1L3 12.5A4 4 0 0 1 7 8z"/><path d="M7.5 11v3M6 12.5h3M16 11.5h.01M17.5 13.5h.01"/>',
    fuel: '<path d="M5 20.5V5a1.5 1.5 0 0 1 1.5-1.5h6A1.5 1.5 0 0 1 14 5v15.5M3.5 20.5h12M5 10h9M14 8.5l3 2.5v6.5a1.5 1.5 0 0 0 3 0V8l-2.5-2.5"/>',
    coffee: '<path d="M4.5 9h12v5.5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5zM16.5 10.5h1.5a2.5 2.5 0 0 1 0 5h-1.5M8 3.5v2.5M11.5 3.5v2.5"/>',
    book: '<path d="M4.5 18.5v-13a2 2 0 0 1 2-2h13v14h-13a2 2 0 0 0 0 4h13v-4"/>',
    music: '<path d="M9 18V5.5l10.5-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17" cy="16" r="2.5"/>',
    plane: '<path d="M21 4.5c-.8-.8-2.3-.6-3.3.4L14 8.5 5.5 6 4 7.5l7 4-3 3-3-.5-1 1 3.5 2 2 3.5 1-1-.5-3 3-3 4 7 1.5-1.5-2.5-8.5 3.6-3.7c1-1 1.2-2.5.4-3.3z"/>',
    wrench: '<path d="M15 4.5a4.5 4.5 0 0 0-4.3 5.8L4 17a2.1 2.1 0 0 0 3 3l6.7-6.7A4.5 4.5 0 0 0 19.5 9l-2.8 2.8-3-.5-.5-3L16 5.5a4.5 4.5 0 0 0-1-.9z"/>',
    cart: '<path d="M3 4h2.5l2 11h10.5l2-8H6.5"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
    star: '<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.9z"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  };
  const ic = (n, size = 18) => `<svg class="ic" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ICONS.box}</svg>`;
  // Meses do plano: dezembro/2026 (para já começar) + os 12 meses de 2027
  const PER = [{ a: 2026, m: 11 }, ...Array.from({ length: 12 }, (_, m) => ({ a: ANO, m }))];
  const N = PER.length;
  const INICIO = "2026-12-01", FIM = "2027-12-31";
  const nomeMes = (k) => MESES[PER[k].m];
  const curto = (k) => MES_CURTO[PER[k].m];
  const anoMes = (k) => PER[k].a;
  const nomeMesAno = (k) => `${nomeMes(k)}/${anoMes(k)}`;
  const curtoAno = (k) => `${curto(k)}/${String(anoMes(k)).slice(2)}`;
  const MOTOS = {
    crosser: { nome: "Crosser 150", preco: 14000, fipe: "Crosser 150 2019 ≈ R$ 13.944 a R$ 14.420 na FIPE" },
    bros: { nome: "Bros 160", preco: 16000, fipe: "Bros 160 2019 ≈ R$ 15.934 na FIPE" },
    outra: { nome: "moto", preco: null, fipe: "Digite o preço que encontrou no anúncio" },
  };
  const nomeMoto = () => (MOTOS[state.sim.modelo] || MOTOS.outra).nome;

  const DEFAULTS = {
    settings: {
      salario: 1411, notebook: 375, notebookTotal: 12, notebookAntes: 0,
      matricula: 722, matriculaMeses: [6],
      motoMes: 400, meta: 4500, inicial: 0,
      diaSalario: 5, diaNotebook: 10, diaMatricula: 10, nbInicio: 1, motoInicio: 1, reservaInicio: 1, motoForaDasContas: 0,
    },
    sim: { modelo: "crosser", preco: 14000, entrada: null, juros: 2.5, prazo: 48, gasolina: 80, ipva: 240, seguro: 0, manutencao: 50 },
    prefs: { som: true, iaToken: "" },
    real: {},
    gastos: [],
    rendas: [],
    fixos: [{ id: "fx-celular", desc: "Celular", valor: 35, cat: "celular" }],
    contas: [],
    apagar: [],
    importados: [],
    fixosPagos: {},
    categorias: CATS_PADRAO.map((c) => ({ ...c })),
  };
  const ICONES = ["bus", "moto", "fuel", "plane", "food", "coffee", "cart", "home", "phone", "laptop", "cap", "book", "heart", "pill", "dumbbell",
    "shirt", "gift", "ticket", "game", "music", "paw", "wrench", "card", "bank", "cash", "piggy", "briefcase", "star", "box"];
  const ICONES_CONTA = ICONES;
  const EMOJI_CONTA = { "": "bank", "": "card", "": "cash", "": "piggy", "": "moto", "": "phone" }; // dados antigos

  /* ---------- Estado ---------- */
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const num = (v, d = 0) => (v != null && v !== "" && Number.isFinite(Number(v)) ? Number(v) : d);
  const isISO = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      return sanitize(raw ? JSON.parse(raw) : clone(DEFAULTS));
    } catch { return sanitize(clone(DEFAULTS)); }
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
    s.nbInicio = s.nbInicio === 0 ? 0 : 1; // 1ª parcela do plano: dez/2026 (0) ou jan/2027 (1)
    s.motoInicio = Math.min(N - 1, Math.max(0, Math.round(s.motoInicio))); // mês em que começa a guardar (padrão: jan/2027)
    s.reservaInicio = ds.reservaInicio == null ? 1 : Math.min(N - 1, Math.max(0, Math.round(s.reservaInicio))); // reserva da matrícula começa em jan/2027
    s.motoForaDasContas = s.motoForaDasContas ? 1 : 0;
    s.matriculaMeses = Array.isArray(ds.matriculaMeses)
      ? [...new Set(ds.matriculaMeses.map(Number).filter((m) => m >= 0 && m < 12))].sort((a, b) => a - b)
      : [...DEFAULTS.settings.matriculaMeses];

    const sim = { ...DEFAULTS.sim };
    for (const k of Object.keys(sim)) if (k !== "entrada" && k !== "modelo") sim[k] = Math.max(0, num(d.sim && d.sim[k], sim[k]));
    sim.modelo = d.sim && MOTOS[d.sim.modelo] ? d.sim.modelo : DEFAULTS.sim.modelo;
    // Versão anterior: meta de R$ 3.000 e Factor 150 -> agora Crosser/Bros com meta de R$ 4.500
    if (!(Number(d.v) >= 2)) {
      if (ds.meta == null || num(ds.meta) === 3000) s.meta = 4500;
      if (!d.sim || num(d.sim.preco) === 11800) { sim.preco = 14000; sim.modelo = "crosser"; }
    }
    sim.entrada = d.sim && d.sim.entrada != null && d.sim.entrada !== "" ? Math.max(0, num(d.sim.entrada)) : null;
    sim.prazo = Math.min(72, Math.max(1, Math.round(sim.prazo)));

    const real = {};
    const desloca = Number(d.v) >= 3 ? 0 : 1; // antes da v3 o índice 0 era janeiro/2027
    if (d.real && typeof d.real === "object") {
      for (const [k, v] of Object.entries(d.real)) {
        const i = Number(k) + desloca;
        if (!(i >= 0 && i < N) || !v || typeof v !== "object") continue;
        const e = {};
        if (v.moto != null && v.moto !== "" && Number.isFinite(Number(v.moto))) e.moto = Math.max(0, Number(v.moto));
        if (v.nb === true) e.nb = true;
        if (Number(v.sobra) > 0) e.sobra = Math.round(Number(v.sobra) * 100) / 100; // sobra do mês mandada para a moto
        if (Object.keys(e).length) real[i] = e;
      }
    }
    const txt = (v, n = 60) => String(v == null ? "" : v).slice(0, n);
    // categorias primeiro: os lançamentos abaixo dependem delas
    const vistos = new Set();
    let categorias = (Array.isArray(d.categorias) ? d.categorias : [])
      .filter((c) => c && typeof c.id === "string" && c.id && !vistos.has(c.id) && vistos.add(c.id))
      .map((c) => ({ id: txt(c.id, 40), label: txt(c.label, 24).trim() || "Categoria", ico: ICONES.includes(c.ico) ? c.ico : "box",
        color: /^#[0-9a-f]{6}$/i.test(c.color) ? c.color : "#8F8A80" }));
    if (!categorias.length) categorias = CATS_PADRAO.map((c) => ({ ...c }));
    if (!categorias.some((c) => c.id === "outros")) categorias.push({ ...CATS_PADRAO.find((c) => c.id === "outros") });
    CATS = categorias;
    const gastos = (Array.isArray(d.gastos) ? d.gastos : [])
      .filter((g) => g && isISO(g.data) && Number.isFinite(Number(g.valor)))
      .map((g) => ({ id: txt(g.id || uid(), 40), data: g.data, desc: txt(g.desc), cat: catById(g.cat).id, valor: Math.max(0, Number(g.valor)), ...(g.contaId ? { contaId: txt(g.contaId, 40) } : {}), ...(g.apagarId ? { apagarId: txt(g.apagarId, 40) } : {}), ...(g.ext ? { ext: txt(g.ext, 80) } : {}), ...(g.semMes ? { semMes: true } : {}) }));
    const rendas = (Array.isArray(d.rendas) ? d.rendas : [])
      .filter((r) => r && isISO(r.data) && Number.isFinite(Number(r.valor)))
      .map((r) => ({ id: txt(r.id || uid(), 40), data: r.data, desc: txt(r.desc), valor: Math.max(0, Number(r.valor)), destino: DESTINOS[r.destino] ? r.destino : "moto",
        origem: ORIGENS.some((o) => o.id === r.origem) ? r.origem : "freela", ...(r.ext ? { ext: txt(r.ext, 80) } : {}), ...(r.contaId ? { contaId: txt(r.contaId, 40) } : {}) }));
    const fixos = Array.isArray(d.fixos)
      ? d.fixos.filter((f) => f && Number.isFinite(Number(f.valor)))
        .map((f) => ({ id: txt(f.id || uid(), 40), desc: txt(f.desc, 40), valor: Math.max(0, Number(f.valor)), cat: catById(f.cat).id, ...(ICONES.includes(f.ico) ? { ico: f.ico } : {}),
          ...(Number(f.dia) >= 1 && Number(f.dia) <= 31 ? { dia: Math.round(Number(f.dia)) } : {}), ...(f.contaId ? { contaId: txt(f.contaId, 40) } : {}) }))
      : clone(DEFAULTS.fixos);
    const prefs = { som: !(d.prefs && d.prefs.som === false), iaToken: String((d.prefs && d.prefs.iaToken) || "").slice(0, 80) };
    const contas = (Array.isArray(d.contas) ? d.contas : [])
      .filter((c) => c && Number.isFinite(Number(c.saldo)))
      .map((c) => ({ id: txt(c.id || uid(), 40), nome: txt(c.nome, 30) || "Conta", ico: ICONES_CONTA.includes(c.ico) ? c.ico : EMOJI_CONTA[c.ico] || "bank",
        saldo: Math.round(Number(c.saldo) * 100) / 100, atualizado: isISO(c.atualizado) ? c.atualizado : todayISO() }));
    const apagar = (Array.isArray(d.apagar) ? d.apagar : [])
      .filter((b) => b && isISO(b.venc) && Number.isFinite(Number(b.valor)))
      .map((b) => ({ id: txt(b.id || uid(), 40), desc: txt(b.desc, 60) || "Conta", valor: Math.max(0, Number(b.valor)), venc: b.venc,
        cat: catById(b.cat).id, recorrente: b.recorrente === true, ...(b.contaId ? { contaId: txt(b.contaId, 40) } : {}),
        ...(isISO(b.pagoEm) ? { pagoEm: b.pagoEm, gastoId: txt(b.gastoId, 40) } : {}) }));
    const importados = (Array.isArray(d.importados) ? d.importados : []).filter((x) => typeof x === "string").map((x) => x.slice(0, 100)).slice(-3000);
    // fixos pagos: { "índice do mês": { idDoFixo: { data, valor, contaId? } } }
    const fixosPagos = {};
    for (const [k, mes] of Object.entries(d.fixosPagos && typeof d.fixosPagos === "object" ? d.fixosPagos : {})) {
      if (!(Number(k) >= 0 && Number(k) < N) || !mes || typeof mes !== "object") continue;
      for (const [fid, p] of Object.entries(mes)) {
        if (!p || !/^\d{4}-\d{2}-\d{2}$/.test(p.data)) continue;
        (fixosPagos[k] ||= {})[txt(fid, 40)] = { data: p.data, valor: Math.max(0, Number(p.valor) || 0), ...(p.contaId ? { contaId: txt(p.contaId, 40) } : {}) };
      }
    }
    return { v: 3, settings: s, sim, prefs, real, gastos, rendas, fixos, contas, apagar, importados, categorias, fixosPagos };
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
  // "Antes do plano" = antes de dezembro/2026
  const isPreYear = () => todayISO() < INICIO;
  const depoisDoPlano = () => todayISO() > FIM;
  function currentMonthIndex() {
    if (isPreYear()) return 0;
    if (depoisDoPlano()) return N - 1;
    const d = new Date();
    return PER.findIndex((p) => p.a === d.getFullYear() && p.m === d.getMonth());
  }
  const mesesDecorridos = () => (isPreYear() ? 0 : depoisDoPlano() ? N : currentMonthIndex() + 1);
  const daysInMonth = (k) => new Date(PER[k].a, PER[k].m + 1, 0).getDate();
  const monthPrefix = (k) => `${PER[k].a}-${pad(PER[k].m + 1)}`;
  const indiceDaData = (iso) => PER.findIndex((p) => iso.startsWith(`${p.a}-${pad(p.m + 1)}`));
  const noPlano = (iso) => iso >= INICIO && iso <= FIM;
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
  /** Gastos que descontam do mês (os pagos com dinheiro de antes ficam de fora) */
  const gastosQueContam = (i) => gastosDoMes(i).filter((g) => !g.semMes);
  const rendasDoMes = (i, destino) => state.rendas.filter((r) => r.data.startsWith(monthPrefix(i)) && (!destino || r.destino === destino));
  const rendasMotoAntes = () => soma(state.rendas.filter((r) => r.destino === "moto" && r.data < INICIO));
  const rendasMotoTotal = () => soma(state.rendas.filter((r) => r.destino === "moto"));

  function nbParcelas2027(s) { return Math.max(0, Math.min(N - s.nbInicio, s.notebookTotal - s.notebookAntes)); }
  function nbNumero(s, k) { const j = k - s.nbInicio; return j >= 0 && j < nbParcelas2027(s) ? s.notebookAntes + j + 1 : null; }
  const nbPago = (i) => !!(state.real[i] && state.real[i].nb);
  function nbStatus(s) {
    const n = nbParcelas2027(s);
    let pagas = s.notebookAntes, prox = null;
    for (let i = s.nbInicio; i < s.nbInicio + n; i++) { if (nbPago(i)) pagas++; else if (prox == null) prox = i; }
    return { total: s.notebookTotal, pagas, prox, proxNumero: prox == null ? null : nbNumero(s, prox),
      falta: Math.max(0, s.notebookTotal - pagas) * s.notebook, quitado: s.notebookTotal > 0 && pagas >= s.notebookTotal };
  }

  function buildPlan(s) {
    // Matrícula a cada 6 meses: guarda 1/6 do valor todo mês na reserva da faculdade
    const reservaMes = s.matriculaMeses.length && s.matricula > 0 ? Math.ceil(s.matricula / 6) : 0;
    const iniRes = s.reservaInicio ?? 0;
    let saldo = 0, motoPlan = s.inicial;
    return PER.map((p, i) => {
      const nome = MESES[p.m] + (p.a !== ANO ? ` ${p.a}` : "");
      const notebook = nbNumero(s, i) != null ? s.notebook : 0;
      const temMatricula = s.matriculaMeses.includes(p.m);
      const doSalario = temMatricula && i === 0; // no primeiro mês ainda não há reserva
      const reserva = doSalario || i < iniRes ? 0 : reservaMes;
      const matricula = temMatricula ? s.matricula : 0;
      const moto = i >= s.motoInicio ? s.motoMes : 0; // antes do mês de início, não guarda para a moto
      const sobra = s.salario - notebook - reserva - moto - (doSalario ? matricula : 0);
      saldo = saldo + reserva - (temMatricula && !doSalario ? matricula : 0);
      motoPlan += moto;
      return { i, nome, notebook, nbN: nbNumero(s, i), matricula, doSalario, reserva, moto, sobra, saldoReserva: saldo, motoAcumPlan: motoPlan };
    });
  }
  function realMoto(i) { const r = state.real[i]; return r && Number.isFinite(r.moto) ? r.moto : null; }
  const sobraGuardada = (i) => (state.real[i] && state.real[i].sobra) || 0;
  function totalGuardado() {
    let t = state.settings.inicial + rendasMotoTotal();
    for (let i = 0; i < N; i++) t += (realMoto(i) ?? 0) + sobraGuardada(i);
    return t;
  }
  /** Mês do plano em que a meta é atingida; -1 = já atingida; N = depois de 2027 */
  function mesDaMeta(plan, comRendas = true) {
    const s = state.settings;
    let cum = s.inicial + (comRendas ? rendasMotoAntes() : 0);
    if (cum >= s.meta) return -1;
    for (const m of plan) {
      cum += (realMoto(m.i) ?? m.moto) + sobraGuardada(m.i) + (comRendas ? soma(rendasDoMes(m.i, "moto")) : 0);
      if (cum >= s.meta) return m.i;
    }
    return N;
  }
  const nomeMeta = (idx) => (idx === -1 ? "Já atingida" : idx === N ? "Depois de 2027" : nomeMesAno(idx));

  /* Contas a pagar (faturas, assinaturas, boletos) */
  const apagarDoMes = (i) => state.apagar.filter((b) => b.venc.startsWith(monthPrefix(i)));
  const pendentes = (i) => apagarDoMes(i).filter((b) => !b.pagoEm);
  const pendentesTodas = () => state.apagar.filter((b) => !b.pagoEm).sort((a, b) => a.venc.localeCompare(b.venc));

  /** Resumo de um mês: quanto entrou, saiu e sobrou */
  function resumoMes(plan, i) {
    const m = plan[i];
    const variaveis = soma(gastosQueContam(i)); // inclui as contas já pagas
    const fixos = fixosTotal();
    const rendaLivre = soma(rendasDoMes(i, "livre"));
    const rendaMoto = soma(rendasDoMes(i, "moto"));
    const aPagar = soma(pendentes(i));
    const contasMes = soma(apagarDoMes(i)); // pagas + a pagar
    const limite = m.sobra + rendaLivre - fixos; // o que pode ir para gastos do mês
    const disponivelPlano = limite - variaveis - aPagar - sobraGuardada(i);
    const base = { m, variaveis, fixos, rendaLivre, rendaMoto, aPagar, contasMes, limite,
      sobraGuardada: sobraGuardada(i), disponivelPlano, disponivel: disponivelPlano, gastoTotal: variaveis + fixos };
    const real = calculoPeloSaldo(plan, i);
    return real ? { ...base, real, disponivel: real.disponivel } : base;
  }
  /**
   * Mês atual com contas cadastradas: parte do dinheiro que existe de verdade.
   * Saldo das contas (+ salário que ainda vai cair) − o que ainda falta pagar no mês − o que precisa ficar guardado.
   */
  function calculoPeloSaldo(plan, i) {
    if (!state.contas.length || i !== currentMonthIndex() || isPreYear() || depoisDoPlano()) return null;
    const s = state.settings, m = plan[i], hoje = todayISO();
    const fimMes = `${monthPrefix(i)}-31`;
    const salarioVem = Number(hoje.slice(8, 10)) < s.diaSalario ? s.salario : 0;
    const contasAbertas = state.apagar.filter((b) => !b.pagoEm && b.venc <= fimMes);
    const fixosAbertos = state.fixos.filter((f) => !fixoPago(i, f.id));
    const nbAberto = m.notebook && !nbPago(i) ? m.notebook : 0;
    const matAberta = m.matricula && hoje <= diaDoMes(i, s.diaMatricula) ? m.matricula : 0;
    const reserva = Math.max(0, m.saldoReserva + (matAberta && !m.doSalario ? m.matricula : 0)); // reserva da matrícula que já deveria estar guardada
    const motoGuardada = s.motoForaDasContas ? 0 : totalGuardado();
    const motoFalta = Math.max(0, m.moto - (realMoto(i) ?? 0));
    const saldo = saldoTotal();
    const disponivel = saldo + salarioVem - soma(contasAbertas) - soma(fixosAbertos) - nbAberto - matAberta - reserva - motoGuardada - motoFalta;
    return { saldo, salarioVem, contasAbertas, fixosAbertos, nbAberto, matAberta, reserva, motoGuardada, motoFalta, disponivel };
  }
  function semanaAtual(plan) {
    const w = weekRange();
    const iRef = currentMonthIndex();
    const r = resumoMes(plan, iRef);
    // O limite da semana é para o dia a dia: tira as contas do mês (pagas ou não)
    const limite = Math.max(0, ((r.limite - r.contasMes) * 7) / daysInMonth(iRef));
    const gasto = soma(state.gastos.filter((g) => !g.apagarId && !g.semMes && g.data >= w.start && g.data <= w.end));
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
        stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(ultimoAnel ?? c).toFixed(1)}" data-off="${(c * (1 - p)).toFixed(1)}" transform="rotate(-90 64 64)"/>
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
    for (let i = 0; i < N; i++) {
      cum += (realMoto(i) ?? 0) + sobraGuardada(i) + soma(rendasDoMes(i, "moto"));
      if (i <= now || realMoto(i) != null || rendasDoMes(i, "moto").length) real.push(cum); else break;
    }
    const max = Math.max(meta * 1.15, ...planned, ...real, 1);
    const x = (i) => P.l + (i * (W - P.l - P.r)) / (N - 1);
    const y = (v) => H - P.b - (v / max) * (H - P.t - P.b);
    const path = (arr) => arr.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
    let g = "";
    for (const f of [0, 0.5, 1]) {
      const t = Math.round((max * f) / 500) * 500;
      g += `<line class="grid-line" x1="${P.l}" x2="${W - P.r}" y1="${y(t)}" y2="${y(t)}"/><text x="${P.l - 8}" y="${y(t) + 4}" text-anchor="end">${t >= 1000 ? (t / 1000).toLocaleString("pt-BR") + " mil" : t}</text>`;
    }
    for (let i = 0; i < N; i++) g += `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${curto(i)}</text>`;
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolução do dinheiro guardado para a moto">
      <defs><linearGradient id="ga" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#FF6B2C" stop-opacity=".14"/><stop offset="1" stop-color="#FF6B2C" stop-opacity="0"/></linearGradient></defs>
      ${g}
      <line x1="${P.l}" x2="${W - P.r}" y1="${y(meta)}" y2="${y(meta)}" stroke="#E9A23B" stroke-width="1.5" stroke-dasharray="6 5"/>
      <text x="${W - P.r}" y="${y(meta) - 6}" text-anchor="end" style="fill:#E9A23B">meta ${brl(meta)}</text>
      <path d="${path(planned)}L${x(N - 1)},${y(0)}L${x(0)},${y(0)}Z" fill="url(#ga)"/>
      <path d="${path(planned)}" fill="none" stroke="#F2EDE4" stroke-opacity=".35" stroke-width="1.5" stroke-dasharray="4 5"/>
      ${real.length ? `<path d="${path(real)}" fill="none" stroke="#FF6B2C" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${x(real.length - 1)}" cy="${y(real[real.length - 1])}" r="5" fill="#FF6B2C"/>` : ""}
    </svg>`;
  }
  function barChart(plan) {
    const W = 640, H = 200, P = { l: 44, r: 8, t: 10, b: 26 };
    const dec = mesesDecorridos();
    const gastos = plan.map((m) => soma(gastosDoMes(m.i)) + (m.i < dec ? fixosTotal() : 0));
    const max = Math.max(...plan.map((m) => m.sobra), ...gastos, 1) * 1.1;
    const bw = (W - P.l - P.r) / N;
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
      out += `<rect x="${x0}" y="${y(m.sobra)}" width="${w}" height="${Math.max(0, y(0) - y(m.sobra))}" rx="3" fill="#2A2926"><title>${m.nome}: sobra prevista ${brl(m.sobra)}</title></rect>`;
      out += `<rect x="${x0 + w + 2}" y="${y(gastos[i])}" width="${w}" height="${Math.max(0, y(0) - y(gastos[i]))}" rx="3" fill="${over ? "#F2555A" : "#D8D1C4"}"><title>${m.nome}: gasto ${brl(gastos[i])}</title></rect>`;
      out += `<text x="${P.l + i * bw + bw / 2}" y="${H - 6}" text-anchor="middle" style="${i === now ? "fill:#F2EDE4;font-weight:700" : ""}">${curto(i)}</text>`;
    });
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Sobra prevista e gastos por mês">${out}</svg>`;
  }
  function donut(data) {
    const total = data.reduce((t, d) => t + d.v, 0);
    const r = 54, c = 2 * Math.PI * r;
    let off = 0, segs = "";
    if (!total) segs = `<circle cx="70" cy="70" r="${r}" fill="none" stroke="#22211E" stroke-width="18"/>`;
    for (const d of data) {
      if (!d.v) continue;
      const len = (d.v / total) * c;
      segs += `<circle class="seg" data-seg-cat="${esc(d.id)}" cx="70" cy="70" r="${r}" fill="none" stroke="${d.color}" stroke-width="18"
        stroke-dasharray="${Math.max(0, len - 2).toFixed(2)} ${c.toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 70 70)"/>`;
      off += len;
    }
    return `<svg viewBox="0 0 140 140" width="140" height="140" role="img" aria-label="Gastos por categoria">${segs}
      <text x="70" y="68" text-anchor="middle" style="font:500 11px var(--sans);fill:#8F8A80">total</text>
      <text x="70" y="88" text-anchor="middle" style="font:600 15px var(--sans);fill:#F2EDE4">${brl0(total)}</text></svg>`;
  }
  const bar = (pct, cls = "") => `<div class="meter ${cls}"><span style="width:0%" data-w="${Math.min(100, Math.max(0, pct * 100)).toFixed(1)}"></span></div>`;

  /* ---------- Lembretes ---------- */
  function lembretesHoje(plan) {
    if (isPreYear() || depoisDoPlano()) return [];
    const s = state.settings, i = currentMonthIndex(), dia = new Date().getDate(), out = [];
    const nb = nbStatus(s);
    if (nb.prox != null && nb.prox < i) out.push({ tipo: "atraso", txt: `Parcela ${nb.proxNumero}/${nb.total} do notebook está em atraso`, acao: "nb", i: nb.prox });
    else if (nb.prox === i && dia >= s.diaNotebook - 3) out.push({ tipo: dia > s.diaNotebook ? "atraso" : "aviso", txt: `Parcela ${nb.proxNumero}/${nb.total} do notebook (${brl(s.notebook)}) vence dia ${s.diaNotebook}`, acao: "nb", i });
    if (plan[i].moto > 0 && realMoto(i) == null && dia >= s.diaSalario) out.push({ tipo: "aviso", txt: `Salário caiu? Separe ${brl(plan[i].moto)} para a moto`, acao: "moto", i });
    const hoje = todayISO(), em3 = toISO(new Date(Date.now() + 3 * 864e5));
    for (const b of pendentesTodas()) {
      if (b.venc < hoje) out.push({ tipo: "atraso", txt: `${b.desc} (${brl(b.valor)}) venceu em ${fmtDate(b.venc)}`, acao: "pagar", id: b.id });
      else if (b.venc <= em3) out.push({ tipo: "aviso", txt: `${b.desc} (${brl(b.valor)}) vence ${b.venc === hoje ? "hoje" : "dia " + Number(b.venc.slice(8))}`, acao: "pagar", id: b.id });
    }
    const rMes = resumoMes(plan, i);
    if (i >= s.motoInicio && dia >= daysInMonth(i) - 2 && rMes.disponivel >= 1) out.push({ tipo: "aviso", txt: `Sobrou ${brl(rMes.disponivel)} em ${nomeMes(i).toLowerCase()}. Mandar para a moto?`, acao: "sobra", i });
    if (i > 0 && dia <= 7) {
      const rAnt = resumoMes(plan, i - 1);
      if (rAnt.disponivel >= 1) out.push({ tipo: "aviso", txt: `Sobrou ${brl(rAnt.disponivel)} em ${nomeMes(i - 1).toLowerCase()}. Mandar para a moto?`, acao: "sobra", i: i - 1 });
    }
    if (plan[i].matricula && dia >= s.diaMatricula - 7 && dia <= s.diaMatricula) out.push({ tipo: "aviso", txt: `Matrícula da faculdade (${brl(s.matricula)}) vence dia ${s.diaMatricula}`, acao: null, i });
    return out;
  }
  function gerarICS() {
    const s = state.settings, plan = buildPlan(s);
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
    const ev = [];
    const add = (data, hora, titulo, desc, alarme, rrule) => {
      ev.push(["BEGIN:VEVENT", `UID:${uid()}@contai`, `DTSTAMP:${stamp}`,
        `DTSTART:${data}T${hora}00`, `DTEND:${data}T${hora.slice(0, 2)}3000`,
        `SUMMARY:${titulo}`, `DESCRIPTION:${desc}`, ...(rrule ? [rrule] : []),
        "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${titulo}`, `TRIGGER:${alarme}`, "END:VALARM", "END:VEVENT"].join("\r\n"));
    };
    const ymd = (k, dia) => `${PER[k].a}${pad(PER[k].m + 1)}${pad(dia)}`;
    if (s.motoMes > 0) add(ymd(0, s.diaSalario), "0900", `Separar ${brl(s.motoMes)} para a moto`, "Depois marque Guardei no ContAi.", "PT0M", `RRULE:FREQ=MONTHLY;COUNT=${N}`);
    plan.forEach((m) => {
      if (m.notebook && !nbPago(m.i)) add(ymd(m.i, s.diaNotebook), "0900", `Parcela ${m.nbN}/${s.notebookTotal} do notebook - ${brl(m.notebook)}`, "Depois marque como paga no app.", "-P1D");
      if (m.matricula) add(ymd(m.i, s.diaMatricula), "0900", `Matrícula da faculdade - ${brl(m.matricula)}`, "Paga com a reserva da faculdade.", "-P3D");
    });
    for (const b of pendentesTodas()) add(b.venc.replace(/-/g, ""), "0900", `${b.desc} - ${brl(b.valor)}`, "Conta a pagar no ContAi.", "-P1D");
    add(ymd(0, 31), "2000", "Fechamento do mês", "Abra o app e veja o resumo do mês.", "PT0M", `RRULE:FREQ=MONTHLY;BYMONTHDAY=-1;COUNT=${N}`);
    return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//ContAi//PT-BR", "CALSCALE:GREGORIAN", ...ev, "END:VCALENDAR"].join("\r\n");
  }
  function baixar(nome, conteudo, tipo) {
    const blob = new Blob([conteudo], { type: tipo });
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: nome });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  /* ---------- Contas e saldo ---------- */
  const contaById = (id) => state.contas.find((c) => c.id === id);
  const CORES_CONTA = ["#FF6B2C", "#7FB8A4", "#E9A23B", "#8C9EFF", "#D98BB0", "#B9A6F2"];
  const saldoTotal = () => state.contas.reduce((t, c) => t + c.saldo, 0);
  function moverSaldo(contaId, delta) {
    const c = contaById(contaId); if (!c) return;
    c.saldo = Math.round((c.saldo + delta) * 100) / 100; c.atualizado = todayISO();
  }
  function haQuanto(iso) {
    const dias = Math.round((new Date(todayISO()) - new Date(iso)) / 864e5);
    return dias <= 0 ? "hoje" : dias === 1 ? "ontem" : `há ${dias} dias`;
  }

  /* ---------- Tela: Painel ---------- */
  const view = document.getElementById("view");
  const gear = `<a class="head-gear" href="#ajustes" aria-label="Ajustes"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9 7 7m10 10 2.1 2.1M4.9 19.1 7 17m10-10 2.1-2.1"/></svg></a>`;
  const iaBtn = `<a class="head-ia" href="#assistente" aria-label="Assistente">${ic("chat", 20)}</a>`;
  const pageHead = (eyebrow, title, withGear = true) =>
    `<header class="page-head"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1></div>${withGear ? `<div class="head-actions">${iaBtn}${gear}</div>` : ""}</header>`;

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
    const anoRendas = state.rendas.filter((x) => noPlano(x.data));
    const dec = mesesDecorridos();
    const anoGastos = state.gastos.filter((g) => noPlano(g.data));
    const porCat = CATS.map((c) => ({ ...c, v: soma(anoGastos.filter((g) => g.cat === c.id)) + soma(state.fixos.filter((f) => f.cat === c.id)) * dec }));

    const proximos = [];
    for (const i of plan.filter((m) => m.matricula && m.i >= now).map((m) => m.i)) proximos.push({ i, t: "Matrícula da faculdade", d: plan[i].doSalario ? "Sai do salário" : "Paga com a reserva", v: s.matricula });
    if (nb.prox != null) proximos.push({ i: nb.prox, t: `Parcela ${nb.proxNumero}/${nb.total} do notebook`, d: !isPreYear() && nb.prox < now ? "Em atraso" : plural(nb.total - nb.pagas, "parcela restante", "parcelas restantes"), v: s.notebook });
    if (idxMeta >= 0 && idxMeta < N) proximos.push({ i: idxMeta, t: `Entrada da ${nomeMoto()} pronta`, d: `Meta de ${brl(s.meta)}`, v: null });
    proximos.sort((a, b) => a.i - b.i);

    const semPct = sem.limite ? sem.gasto / sem.limite : 0;

    view.innerHTML = `
      ${pageHead(isPreYear() ? "Começa em dezembro" : nomeMes(now) + " · " + anoMes(now), 'Cont<span class="ai">Ai</span>')}

      ${saldoCard(r, now)}

      ${lembretes.length ? `<section class="reminders" aria-label="Lembretes">${lembretes.map((l) => `
        <div class="reminder ${l.tipo}"><span class="r-ico">${ic(l.tipo === "atraso" ? "alert" : "bell")}</span><span class="r-txt">${esc(l.txt)}</span>
          ${l.acao === "nb" ? `<button class="btn btn-sm" type="button" data-nb-pay="${l.i}">Paguei</button>` : l.acao === "moto" ? `<button class="btn btn-sm" type="button" data-moto-ok="${l.i}">Guardei</button>` : l.acao === "pagar" ? `<button class="btn btn-sm" type="button" data-pagar="${esc(l.id)}">Paguei</button>` : l.acao === "sobra" ? `<button class="btn btn-sm" type="button" data-sobra="${l.i}">Guardar</button>` : ""}</div>`).join("")}</section>` : ""}

      ${incentivoCard({ guardado, faltam, idxMeta, sem, nb, adiantou })}

      <div class="grid dash">
        <section class="card hero" aria-labelledby="h-moto">
          <div>
            <div class="label" id="h-moto">Entrada da ${esc(nomeMoto())}</div>
            <div class="big mono" data-count="${guardado}">${brl(guardado)}</div>
            <div class="of">de ${brl(s.meta)} · faltam <b>${brl(faltam)}</b></div>
            <div class="hero-meta">
              <span class="pill ${faltam === 0 ? "ok" : ""}">Previsão: ${esc(nomeMeta(idxMeta))}</span>
              ${adiantou ? `<span class="pill ok">Freelas adiantaram ${plural(adiantou, "mês", "meses")}</span>` : `<span class="pill">Guardando ${brl(s.motoMes)}/mês</span>`}
            </div>
          </div>
          ${ringSVG(s.meta ? guardado / s.meta : 0)}
        </section>

        <section class="card week" aria-labelledby="h-sem">
          <div class="card-head"><h2 id="h-sem">Limite da semana</h2><small>${fmtDia(sem.startD)} a ${fmtDia(sem.endD)}</small></div>
          <div class="week-num"><span class="mono ${sem.resta < 0 ? "neg" : ""}" data-count="${Math.abs(sem.resta)}">${brl(Math.abs(sem.resta))}</span>
            <span class="muted">${sem.resta < 0 ? "acima do limite" : "ainda pode gastar"}</span></div>
          ${bar(semPct, semPct > 1 ? "over" : semPct > 0.8 ? "warn" : "")}
          <div class="week-foot muted"><span>Gasto: <b class="mono">${brl(sem.gasto)}</b></span><span>Limite: <b class="mono">${brl0(sem.limite)}</b></span></div>
        </section>

        <div class="grid kpis span-2">
          <section class="card kpi"><div class="k-label"><span class="dot" style="background:#8F8A80"></span>Sobra em ${curto(now)}</div>
            <div class="k-value" data-count="${r.m.sobra + r.rendaLivre}">${brl(r.m.sobra + r.rendaLivre)}</div><div class="k-foot">${r.rendaLivre ? `inclui ${brl(r.rendaLivre)} de freela` : "Depois das contas e de guardar"}</div></section>
          <section class="card kpi"><div class="k-label"><span class="dot" style="background:#D8D1C4"></span>Gasto em ${curto(now)}</div>
            <div class="k-value" data-count="${r.gastoTotal}">${brl(r.gastoTotal)}</div><div class="k-foot">${r.fixos ? `${brl(r.fixos)} fixos + ${brl(r.variaveis)} do dia a dia` : plural(gastosDoMes(now).length, "lançamento", "lançamentos")}</div></section>
          <section class="card kpi kpi-calc" data-calc="${now}" role="button" tabindex="0"><div class="k-label"><span class="dot" style="background:${r.disponivel < 0 ? "#F2555A" : "#FF6B2C"}"></span>Ainda disponível <u>ver cálculo</u></div>
            <div class="k-value ${r.disponivel < 0 ? "neg" : ""}" data-count="${r.disponivel}">${brl(r.disponivel)}</div><div class="k-foot">${r.disponivel < 0 ? "Passou do planejado" : r.aPagar ? `Já tirando ${brl(r.aPagar)} a pagar` : "Para gastar até o fim do mês"}</div>
            ${r.disponivel >= 1 ? `<button class="kpi-action" type="button" data-sobra="${now}">${ic("download", 14)} Guardar o que sobrou</button>` : r.sobraGuardada ? `<div class="k-foot pos">+${brl(r.sobraGuardada)} já foram para a moto</div>` : ""}</section>
          <section class="card kpi"><div class="k-label"><span class="dot" style="background:#7FB8A4"></span>Reserva da faculdade</div>
            <div class="k-value" data-count="${r.m.saldoReserva}">${brl(r.m.saldoReserva)}</div><div class="k-foot">Previsto em ${curto(now)}</div></section>
        </div>

        ${futurosCard(now, plan)}

        ${ultimosCard()}

        ${s.notebookTotal ? notebookCard(s, nb, now) : ""}

        <section class="card freela" aria-labelledby="h-freela">
          <div class="card-head"><h2 id="h-freela">Entradas extras</h2><small>no plano</small></div>
          <div class="week-num"><span class="mono" data-count="${soma(anoRendas)}">${brl(soma(anoRendas))}</span><span class="muted">${plural(anoRendas.length, "entrada", "entradas")}</span></div>
          <p class="hint">${adiantou ? `Os freelas que foram para a moto adiantaram a meta em <b>${plural(adiantou, "mês", "meses")}</b>.`
            : `Cada ${brl(s.motoMes)} de freela que vai para a moto adianta a meta em cerca de 1 mês.`}</p>
          <button class="btn btn-sm" type="button" data-add-renda>+ Lançar entrada</button>
        </section>

        <section class="card" aria-labelledby="h-prox">
          <div class="card-head"><h2 id="h-prox">Próximos marcos</h2></div>
          ${proximos.length ? `<ul class="timeline">${proximos.slice(0, 4).map((p) => `
            <li><div class="tl-date"><b>${curto(p.i)}</b>${anoMes(p.i)}</div>
              <div class="tl-body"><div>${esc(p.t)}</div><small>${esc(p.d)}</small></div>
              ${p.v != null ? `<div class="tl-val">${brl(p.v)}</div>` : ""}</li>`).join("")}</ul>`
            : `<p class="muted">Nada pendente para este ano.</p>`}
        </section>

        ${!isPreYear() && now > 0 ? fechamentoCard(plan, now - 1, true) : ""}

        <section class="card span-2" aria-labelledby="h-evol">
          <div class="card-head"><h2 id="h-evol">Dinheiro da moto ao longo do ano</h2><small>real × planejado</small></div>
          ${lineChart(plan)}
          <div class="legend"><span><i class="dot" style="background:#FF6B2C"></i>Guardado de verdade</span><span><i class="dot" style="background:#F2EDE4;opacity:.4"></i>Planejado</span><span><i class="dot" style="background:#E9A23B"></i>Meta</span></div>
        </section>

        <section class="card" aria-labelledby="h-mes">
          <div class="card-head"><h2 id="h-mes">Sobra × gastos por mês</h2></div>
          ${barChart(plan)}
          <div class="legend"><span><i class="dot" style="background:#2A2926"></i>Sobra prevista</span><span><i class="dot" style="background:#D8D1C4"></i>Gasto</span><span><i class="dot" style="background:#F2555A"></i>Passou da sobra</span></div>
        </section>

        <section class="card" aria-labelledby="h-cat">
          <div class="card-head"><h2 id="h-cat">Gastos por categoria</h2><small>dez/26 a dez/27</small></div>
          ${porCat.some((c) => c.v) ? `<div class="donut-wrap" data-detalhe="ano" role="button" tabindex="0" aria-label="Ver gastos do ano por categoria">${donut(porCat)}
            <ul class="cat-list">${porCat.filter((c) => c.v).sort((a, b) => b.v - a.v).map((c) => `<li data-seg-cat="${esc(c.id)}"><span class="dot" style="background:${c.color}"></span>${c.label}<span class="v">${brl(c.v)}</span></li>`).join("")}</ul></div>`
            : `<div class="empty"><b>Nenhum gasto ainda</b>Toque no <b style="display:inline;font-size:inherit">+</b> para lançar o primeiro.</div>`}
        </section>
      </div>`;

    view.querySelectorAll("[data-nb-pay]").forEach((b) => b.addEventListener("click", () => {
      const i = Number(b.dataset.nbPay);
      setReal(i, { nb: true }); save(); renderPainel();
      celebrarParcela(i);
    }));
    view.querySelectorAll("[data-moto-ok]").forEach((b) => b.addEventListener("click", () => {
      const i = Number(b.dataset.motoOk);
      const antes = totalGuardado();
      setReal(i, { moto: plan[i].moto }); save(); renderPainel(); celebrarGuardado(antes, plan[i].moto);
    }));
    view.querySelector("[data-add-renda]").addEventListener("click", () => openDialog("renda"));
    view.querySelectorAll("[data-conta-nova]").forEach((b) => b.addEventListener("click", () => openConta(null)));
    view.querySelectorAll("[data-colocar]").forEach((b) => b.addEventListener("click", () => openDialog("renda", { destino: "livre", origem: "outro" })));
    const va = view.querySelector("[data-ver-apagar]");
    if (va) va.addEventListener("click", () => { aba = "apagar"; filtroMes = String(currentMonthIndex()); });
    bindApagar(renderPainel);
    const ft = view.querySelector("[data-fut-todos]");
    if (ft) ft.addEventListener("click", () => { futurosTodos = !futurosTodos; Sfx.play("tap"); renderPainel(); });
    view.querySelectorAll("[data-sobra]").forEach((b) => b.addEventListener("click", () => Sobra.abrir(Number(b.dataset.sobra))));
    view.querySelectorAll("[data-conta]").forEach((b) => b.addEventListener("click", () => openConta(b.dataset.conta)));
    view.querySelectorAll("[data-add]").forEach((b) => b.addEventListener("click", () => openDialog(b.dataset.add)));
    const vt = view.querySelector("[data-ver-tudo]");
    if (vt) vt.addEventListener("click", () => { aba = "tudo"; filtroMes = "todos"; });
    view.querySelectorAll("[data-goto-mes]").forEach((b) => b.addEventListener("click", () => { filtroMes = b.dataset.gotoMes; location.hash = "#gastos"; }));
  }

  /** Círculo dos gastos do mês: fatias por categoria, contas a pagar e o que ainda sobra */
  function gastosDoMesPorCat(i) {
    return CATS.map((c) => ({ ...c, v: soma(gastosQueContam(i).filter((g) => g.cat === c.id)) + soma(state.fixos.filter((f) => f.cat === c.id)) }))
      .filter((c) => c.v > 0).sort((a, b) => b.v - a.v);
  }
  function anelGastos(r, i) {
    const cats = gastosDoMesPorCat(i);
    const gasto = cats.reduce((t, c) => t + c.v, 0);
    const orcamento = Math.max(1, r.m.sobra + r.rendaLivre); // dinheiro do mês para gastar (depois das contas fixas do plano e de guardar)
    const total = Math.max(orcamento, gasto + r.aPagar);
    const R = 54, C = 2 * Math.PI * R, gap = cats.length + (r.aPagar ? 1 : 0) > 1 ? 3 : 0;
    let off = 0, segs = "";
    const fatia = (v, cor, extra = "") => {
      const len = (v / total) * C;
      if (len <= 0) return;
      segs += `<circle class="seg" cx="70" cy="70" r="${R}" fill="none" stroke="${cor}" stroke-width="12" ${extra}
        stroke-dasharray="${Math.max(0.5, len - gap).toFixed(2)} ${C.toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 70 70)"/>`;
      off += len;
    };
    cats.forEach((c) => fatia(c.v, c.color, `data-seg-cat="${esc(c.id)}"`));
    if (r.aPagar) fatia(r.aPagar, "#E9A23B", 'stroke-opacity=".3" data-seg-cat="__apagar"');
    const pct = Math.round((gasto / orcamento) * 100);
    return `<div class="anel" data-detalhe="${i}" role="button" tabindex="0" aria-label="Ver os gastos de ${nomeMes(i)}: ${pct}% do dinheiro do mês já gasto">
      <svg viewBox="0 0 140 140" width="140" height="140" aria-hidden="true">
        <circle cx="70" cy="70" r="${R}" fill="none" stroke="#2A2926" stroke-width="12"/>
        <g class="anel-segs">${segs}</g>
        <text x="70" y="72" text-anchor="middle" class="anel-pct">${pct}%</text>
        <text x="70" y="91" text-anchor="middle" class="anel-sub">GASTO</text>
      </svg>
      <ul class="anel-leg">${cats.slice(0, 3).map((c) => `<li data-seg-cat="${esc(c.id)}"><i class="dot" style="background:${c.color}"></i>${c.label}<b>${brl(c.v)}</b></li>`).join("")}
        ${r.aPagar ? `<li data-seg-cat="__apagar"><i class="dot" style="background:#E9A23B;opacity:.6"></i>A pagar<b>${brl(r.aPagar)}</b></li>` : ""}
        ${!cats.length && !r.aPagar ? `<li class="muted">Nenhum gasto ainda</li>` : ""}</ul>
      <small class="anel-dica">Toque para ver os gastos</small>
    </div>`;
  }
  function saldoCard(r, now) {
    const tem = state.contas.length > 0;
    const total = saldoTotal();
    const status = !tem ? null : total < 0 ? { cls: "bad", txt: "Saldo negativo" }
      : r.disponivel < 0 ? { cls: "warn", txt: "Não cobre o mês" } : { cls: "ok", txt: "Cobre o mês" };
    const posit = state.contas.filter((c) => c.saldo > 0).reduce((t, c) => t + c.saldo, 0) || 1;
    return `<section class="card saldo saldo-top" aria-labelledby="h-saldo">
      <div class="saldo-main">
        <div class="saldo-num">
          <div class="saldo-label"><span id="h-saldo">Saldo total</span>${status ? `<span class="saldo-status ${status.cls}">${status.txt}</span>` : ""}</div>
          ${tem ? `<div class="saldo-big mono ${total < 0 ? "neg" : ""}" data-count="${total}">${brl(total)}</div>`
            : `<p class="muted" style="margin:6px 0 12px">Cadastre suas contas para ver quanto você tem no total.</p>`}
          <div class="saldo-sub">
            <span>Gasto em ${curto(now)} <b class="mono">${brl(r.gastoTotal)}</b></span>
            <button type="button" class="calc-link" data-calc="${now}">Ainda pode gastar <b class="mono ${r.disponivel < 0 ? "neg" : ""}">${brl(r.disponivel)}</b> <u>ver cálculo</u></button>
          </div>
        </div>
        ${anelGastos(r, now)}
      </div>
      ${tem ? `<div class="saldo-bar" aria-hidden="true">${state.contas.filter((c) => c.saldo > 0).map((c, k) =>
        `<span style="flex:${c.saldo / posit};background:${CORES_CONTA[k % 6]}"></span>`).join("")}</div>` : ""}
      <ul class="contas">${state.contas.map((c, k) => `<li>
        <button type="button" class="conta" data-conta="${esc(c.id)}">
          <span class="conta-ico" style="--cor:${CORES_CONTA[k % 6]}">${ic(c.ico, 18)}</span>
          <span class="conta-info"><b>${esc(c.nome)}</b><small>atualizado ${haQuanto(c.atualizado)}</small></span>
          <span class="conta-val mono ${c.saldo < 0 ? "neg" : ""}">${brl(c.saldo)}</span>
        </button></li>`).join("")}
        ${tem ? `<li><button type="button" class="conta conta-add" data-colocar><span class="conta-ico">${ic("download", 18)}</span><span class="conta-info"><b>Colocar dinheiro</b><small>13º, salário, freela…</small></span></button></li>` : ""}
        <li><button type="button" class="conta conta-add" data-conta-nova><span class="conta-ico">${ic("plus", 18)}</span><span class="conta-info"><b>Adicionar conta</b><small>banco, carteira, poupança…</small></span></button></li>
      </ul>
    </section>`;
  }

  function linhaApagar(b, compacto = false) {
    const c = catById(b.cat), hoje = todayISO();
    const status = b.pagoEm ? `paga em ${fmtDate(b.pagoEm)}` : b.venc < hoje ? "vencida" : b.venc === hoje ? "vence hoje" : `vence ${fmtDate(b.venc)}`;
    return `<li class="tx bill ${b.pagoEm ? "pago" : b.venc < hoje ? "vencida" : ""}">
      <span class="cat-ico" style="--cor:${c.color}">${ic(c.ico)}</span>
      <div class="info"><b>${esc(b.desc)}</b><small>${status}${b.recorrente ? " · todo mês" : ""}${contaById(b.contaId) ? " · " + esc(contaById(b.contaId).nome) : ""}</small></div>
      <span class="val">${brl(b.valor)}</span>
      ${b.pagoEm ? (compacto ? "" : `<button class="btn btn-sm" type="button" data-despagar="${esc(b.id)}">Desfazer</button>`)
        : `<button class="btn btn-sm btn-pay" type="button" data-pagar="${esc(b.id)}">Paguei</button>`}
      ${compacto ? "" : `<button class="icon-btn" type="button" data-del-apagar="${esc(b.id)}" aria-label="Remover ${esc(b.desc)}">${lixo}</button>`}
    </li>`;
  }
  /** Tudo o que ainda vai sair: contas a pagar, notebook, matrícula e fixos, mês a mês */
  let futurosTodos = false;
  const diaDoMes = (k, dia) => `${PER[k].a}-${pad(PER[k].m + 1)}-${pad(Math.min(dia, daysInMonth(k)))}`;
  function futurosDoMes(k, plan, now) {
    const s = state.settings, its = [];
    const hoje = todayISO();
    for (const b of state.apagar) {
      if (b.pagoEm) continue;
      const doMes = b.venc.startsWith(monthPrefix(k)) || (k === now && b.venc < monthPrefix(k));
      if (doMes) its.push({ desc: b.desc, valor: b.valor, venc: b.venc, cor: catById(b.cat).color, ico: catById(b.cat).ico,
        nota: b.recorrente ? "todo mês" : "", atrasada: b.venc < hoje, pagar: `data-pagar="${esc(b.id)}"` });
    }
    const nbN = nbNumero(s, k);
    if (nbN != null && !nbPago(k)) {
      const venc = diaDoMes(k, s.diaNotebook);
      its.push({ desc: `Parcela ${nbN}/${s.notebookTotal} do notebook`, valor: s.notebook, venc, cor: "#8C9EFF", ico: "laptop", atrasada: venc < hoje && k <= now, pagar: `data-nb-pay="${k}"` });
    }
    if (plan[k].matricula) its.push({ desc: "Matrícula da faculdade", valor: plan[k].matricula, venc: diaDoMes(k, s.diaMatricula), cor: "#8C9EFF", ico: "cap", nota: plan[k].doSalario ? "" : "sai da reserva", reserva: !plan[k].doSalario });
    for (const f of state.fixos) {
      if (fixoPago(k, f.id)) continue;
      const venc = f.dia ? diaDoMes(k, f.dia) : null;
      its.push({ desc: f.desc, valor: f.valor, venc, cor: catById(f.cat).color, ico: f.ico || catById(f.cat).ico, nota: "fixo", fixo: true,
        atrasada: !!venc && venc < hoje && k <= now, pagar: k <= now ? `data-fixo-pagar="${k}:${esc(f.id)}"` : "" });
    }
    return its.sort((a, b) => (a.venc || "9999").localeCompare(b.venc || "9999"));
  }
  function futurosCard(now, plan) {
    const ultimo = isPreYear() ? 0 : now;
    const meses = [];
    for (let k = ultimo; k < N; k++) {
      const its = futurosDoMes(k, plan, now);
      if (!its.length) continue;
      const total = its.filter((x) => !x.reserva).reduce((t, x) => t + x.valor, 0);
      meses.push({ k, its, total });
    }
    const visiveis = futurosTodos ? meses : meses.slice(0, 3);
    const tres = meses.filter((m) => m.k < ultimo + 3).reduce((t, m) => t + m.total, 0);
    const mesAtual = meses.find((m) => m.k === ultimo);
    const linha = (x) => `<li class="tx fut ${x.atrasada ? "vencida" : ""}">
        <span class="cat-ico" style="--cor:${x.cor}">${ic(x.ico)}</span>
        <div class="info"><b>${esc(x.desc)}</b><small>${x.venc ? (x.atrasada ? "vencida em " : "vence ") + fmtDate(x.venc) : ""}${x.venc && x.nota ? " · " : ""}${x.nota || ""}</small></div>
        <span class="val">${brl(x.valor)}</span>
        ${x.pagar ? `<button class="btn btn-sm btn-pay" type="button" ${x.pagar}>Paguei</button>` : `<span class="fut-spacer"></span>`}
      </li>`;
    return `<section class="card span-2 futuros" aria-labelledby="h-fut">
      <div class="card-head"><h2 id="h-fut">Gastos futuros</h2>
        <button class="btn btn-sm" type="button" data-add="apagar">${ic("plus", 15)} Adicionar</button></div>
      <div class="fut-top">
        <div><small>Ainda sai em ${mesAtual ? nomeMes(ultimo).toLowerCase() : "este mês"}</small><b class="mono" data-count="${mesAtual ? mesAtual.total : 0}">${brl(mesAtual ? mesAtual.total : 0)}</b></div>
        <div><small>Próximos 3 meses</small><b class="mono">${brl(tres)}</b></div>
      </div>
      ${visiveis.length ? visiveis.map((m) => `
        <div class="fut-mes"><span>${nomeMesAno(m.k)}</span><b class="mono">${brl(m.total)}</b></div>
        <ul class="list">${m.its.map(linha).join("")}</ul>`).join("")
        : `<div class="empty"><b>Nada para pagar</b>Adicione faturas, assinaturas, boletos e dívidas com o vencimento.</div>`}
      ${meses.length > 3 ? `<button class="link-more link-btn-lg" type="button" data-fut-todos>${futurosTodos ? "Mostrar só os próximos 3 meses" : `Ver todos os meses (${meses.length})`}</button>` : ""}
      <p class="hint">Fixos entram sozinhos todo mês. A matrícula sai da reserva da faculdade, por isso não soma no total.</p>
    </section>`;
  }

  function ultimosCard() {
    const its = itensExtrato(state.gastos, state.rendas).slice(0, 5);
    return `<section class="card span-2 ultimos" aria-labelledby="h-ult">
      <div class="card-head"><h2 id="h-ult">Últimos lançamentos</h2>
        <div class="toolbar-actions"><button class="btn btn-sm btn-out" type="button" data-add="gasto">− Gasto</button><button class="btn btn-sm btn-in" type="button" data-add="renda">+ Entrada</button></div></div>
      ${its.length ? `<ul class="list">${its.map((x) => linhaExtrato(x, false)).join("")}</ul>
        <a class="link-more" href="#gastos" data-ver-tudo>Ver todos os lançamentos →</a>`
        : `<div class="empty"><b>Nada lançado ainda</b>Lance um gasto ou uma entrada para acompanhar aqui.</div>`}
    </section>`;
  }

  function notebookCard(s, nb, now) {
    const segs = [];
    for (let k = 1; k <= nb.total; k++) {
      const i = s.nbInicio + k - s.notebookAntes - 1; // mês do plano desta parcela
      const pago = k <= s.notebookAntes || (i >= 0 && i < N && nbPago(i));
      const quando = k <= s.notebookAntes ? "antes do plano" : i < N ? nomeMesAno(i) : "depois de 2027";
      const cls = pago ? "pago" : i === nb.prox ? (!isPreYear() && i < now ? "atraso" : "prox") : "";
      segs.push(`<span class="nb-seg ${cls}" title="Parcela ${k}/${nb.total} · ${quando}${pago ? " · paga" : ""}"></span>`);
    }
    const atrasada = nb.prox != null && !isPreYear() && nb.prox < now;
    return `<section class="card nb-card" aria-labelledby="h-nb">
      <div class="card-head"><h2 id="h-nb">Notebook</h2><span class="nb-count mono"><b>${nb.pagas}</b>/${nb.total} pagas</span></div>
      <div class="nb-track" style="grid-template-columns:repeat(${nb.total},1fr)" role="img" aria-label="${nb.pagas} de ${nb.total} parcelas pagas">${segs.join("")}</div>
      <div class="nb-foot">
        <div>${nb.quitado ? "<b>Notebook quitado!</b>"
          : nb.prox != null ? `Próxima: <b>${nb.proxNumero}/${nb.total}</b> em ${nomeMesAno(nb.prox)}${atrasada ? ' · <span class="neg">em atraso</span>' : ""}<br><span class="muted">Falta pagar ${brl(nb.falta)}</span>`
          : `<span class="muted">As parcelas restantes ficam para depois de 2027.</span>`}</div>
        ${nb.prox != null ? `<button class="btn btn-sm" type="button" data-nb-pay="${nb.prox}">Paguei a ${nb.proxNumero}/${nb.total}</button>` : ""}
      </div>
    </section>`;
  }

  /** Fechamento: resumo do mês com comparação ao mês anterior */
  function fechamentoCard(plan, i, compacto = false) {
    const r = resumoMes(plan, i);
    const ant = i > 0 ? resumoMes(plan, i - 1) : null;
    const catVal = (k, c) => soma(gastosDoMes(k).filter((g) => g.cat === c.id)) + soma(state.fixos.filter((f) => f.cat === c.id));
    const cats = CATS.map((c) => ({ ...c, v: catVal(i, c), va: ant ? catVal(i - 1, c) : null })).filter((c) => c.v || c.va);
    const guardou = (realMoto(i) ?? 0) + r.rendaMoto + r.sobraGuardada;
    const ok = r.disponivel >= 0;
    const delta = (v, va) => {
      if (va == null || (!v && !va)) return "";
      const d = v - va;
      if (Math.abs(d) < 0.01) return `<span class="delta">=</span>`;
      return `<span class="delta ${d > 0 ? "up" : "down"}">${d > 0 ? "▲" : "▼"} ${brl(Math.abs(d))}</span>`;
    };
    return `<section class="card fechamento" aria-labelledby="h-fech-${i}">
      <div class="card-head"><h2 id="h-fech-${i}">Fechamento de ${nomeMes(i).toLowerCase()}${anoMes(i) !== ANO ? " " + anoMes(i) : ""}</h2>
        <span class="tag ${ok ? "done" : "bad"}">${ok ? "dentro do plano" : "passou do plano"}</span></div>
      <div class="fech-grid">
        <div><small class="muted">Gastou</small><b class="mono">${brl(r.gastoTotal)}</b>${ant ? delta(r.gastoTotal, ant.gastoTotal) : ""}</div>
        <div><small class="muted">${ok ? "Sobrou" : "Faltou"}</small><b class="mono ${ok ? "" : "neg"}">${brl(Math.abs(r.disponivel))}</b></div>
        <div><small class="muted">Guardou p/ moto</small><b class="mono">${brl(guardou)}</b></div>
        <div><small class="muted">Entradas extras</small><b class="mono">${brl(soma(rendasDoMes(i)))}</b></div>
      </div>
      ${!compacto && cats.length ? `<ul class="cat-list fech-cats">${cats.sort((a, b) => b.v - a.v).map((c) => `<li><span class="dot" style="background:${c.color}"></span>${c.label}<span class="v">${brl(c.v)}</span>${delta(c.v, c.va)}</li>`).join("")}</ul>` : ""}
      ${r.disponivel >= 1 ? `<button class="btn btn-sm btn-sobra" type="button" data-sobra="${i}" style="margin:12px 8px 0 0">${ic("download", 15)} Guardar o que sobrou (${brl(r.disponivel)})</button>` : ""}
      ${compacto ? `<button class="btn btn-sm" type="button" data-goto-mes="${i}" style="margin-top:12px">Ver detalhes</button>` : `${ant ? `<p class="hint">▲▼ comparado com ${nomeMes(i - 1).toLowerCase()}.</p>` : ""}<button class="btn btn-sm" type="button" data-export="${i}" style="margin-top:12px">${ic("download", 16)} Exportar imagem do fechamento</button>`}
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
    const passado = !todos && (depoisDoPlano() || (!isPreYear() && i < currentMonthIndex()));
    const mostrarFech = !todos && (passado || gastos.length > 0 || rendas.length > 0);
    const contasLista = (todos ? state.apagar.slice() : apagarDoMes(i)).sort((a, b) => (!!a.pagoEm - !!b.pagoEm) || a.venc.localeCompare(b.venc));
    const n = { tudo: gastos.length + rendas.length, gastos: gastos.length, rendas: rendas.length, apagar: contasLista.filter((b) => !b.pagoEm).length, fixos: state.fixos.length - fixosPagosNoMes(todos ? currentMonthIndex() : i) };

    view.innerHTML = `
      ${pageHead("Lançamentos", "Gastos e renda")}
      <div class="toolbar">
        <select class="select" id="filtro" aria-label="Filtrar por mês">
          ${PER.map((p, k) => `<option value="${k}" ${String(k) === filtroMes ? "selected" : ""}>${nomeMes(k)} ${p.a}</option>`).join("")}
          <option value="todos" ${todos ? "selected" : ""}>Todos os lançamentos</option>
        </select>
        <div class="toolbar-actions">
          <button class="btn btn-sm btn-out" type="button" data-add="gasto">− Gasto</button>
          <button class="btn btn-sm btn-in" type="button" data-add="renda">+ Entrada</button>
          <button class="btn btn-sm" type="button" data-importar>${ic("upload", 16)} Importar</button>
          <button class="btn btn-sm" type="button" data-export="${todos ? currentMonthIndex() : i}" aria-label="Exportar imagem do mês">${ic("download", 16)} Exportar</button>
        </div>
      </div>

      <section class="card summary" aria-label="Resumo">
        <div><small>Entrou</small><b class="mono pos">+${brl(entrou)}</b><span class="muted">entradas extras</span></div>
        <div><small>Saiu</small><b class="mono out">−${brl(saiu)}</b><span class="muted">${todos ? "lançamentos" : `inclui ${brl(fixosTotal())} fixos`}</span></div>
        ${r ? `<div data-calc="${i}" role="button" tabindex="0" class="calc-cell"><small>Disponível <u>cálculo</u></small><b class="mono ${r.disponivel < 0 ? "neg" : ""}">${brl(r.disponivel)}</b><span class="muted">até o fim do mês</span></div>` : ""}
      </section>

      <div class="seg" role="tablist" aria-label="Mostrar">
        ${[["tudo", "Tudo"], ["gastos", "Gastos"], ["rendas", "Entradas"], ["apagar", "A pagar"], ["fixos", "Fixos"]].map(([k, l]) =>
          `<button role="tab" type="button" data-aba="${k}" aria-selected="${aba === k}">${l}<span class="count">${n[k]}</span></button>`).join("")}
      </div>
      <section class="card">${aba === "fixos" ? painelFixos(todos ? currentMonthIndex() : i) : aba === "apagar" ? listaApagar(contasLista) : extrato(aba, gastos, rendas, todos)}</section>
      ${mostrarFech ? `<div style="margin-top:14px">${fechamentoCard(plan, i)}</div>` : ""}`;

    view.querySelector("#filtro").addEventListener("change", (e) => { filtroMes = e.target.value; renderGastos(); });
    view.querySelectorAll("[data-aba]").forEach((b) => b.addEventListener("click", () => { aba = b.dataset.aba; renderGastos(); }));
    view.querySelectorAll("[data-add]").forEach((b) => b.addEventListener("click", () => openDialog(b.dataset.add)));
    bindExtrato(renderGastos);
    view.querySelectorAll("[data-sobra]").forEach((b) => b.addEventListener("click", () => Sobra.abrir(Number(b.dataset.sobra))));
    bindFixos(renderGastos);
    bindApagar(renderGastos);
    view.querySelectorAll("[data-export]").forEach((b) => b.addEventListener("click", () => exportarImagem(Number(b.dataset.export), b)));
    view.querySelectorAll("[data-importar]").forEach((b) => b.addEventListener("click", () => Importar.abrir()));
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
      return `<li class="tx tx-in"><span class="cat-ico">${ic("briefcase")}</span>
        <div class="info"><b>${esc(it.desc)}</b><small>${origemLabel(it.origem)} · ${DESTINOS[it.destino]} · ${fmtDate(it.data)}${contaById(it.contaId) ? " · " + esc(contaById(it.contaId).nome) : ""}</small></div>
        <span class="val">+${brl(it.valor)}</span>
        ${comApagar ? `<button class="icon-btn" type="button" data-del-renda="${esc(it.id)}" aria-label="Apagar ${esc(it.desc)}">${lixo}</button>` : ""}</li>`;
    }
    const c = catById(it.cat);
    return `<li class="tx tx-out"><span class="cat-ico" style="--cor:${c.color}">${ic(c.ico)}</span>
      <div class="info"><b>${esc(it.desc)}</b><small>${c.label} · ${fmtDate(it.data)}${contaById(it.contaId) ? " · " + esc(contaById(it.contaId).nome) : ""}</small></div>
      <span class="val">−${brl(it.valor)}</span>
      ${comApagar ? `<button class="icon-btn" type="button" data-del="${esc(it.id)}" aria-label="Apagar ${esc(it.desc)}">${lixo}</button>` : ""}</li>`;
  }
  function extrato(filtro, gastos, rendas, todos) {
    const its = itensExtrato(gastos, rendas, filtro);
    const fx = state.fixos.length && filtro === "tudo" && !todos
      ? `<li class="tx tx-out fixos-line"><span class="cat-ico">${ic("pin")}</span><div class="info"><b>Gastos fixos</b><small>${state.fixos.map((f) => esc(f.desc)).join(", ")} · todo mês</small></div>
          <span class="val">−${brl(fixosTotal())}</span><button class="icon-btn" type="button" data-aba-go="fixos" aria-label="Ver gastos fixos">›</button></li>` : "";
    const vazio = filtro === "rendas"
      ? `<div class="empty"><b>Nenhuma entrada extra</b>Recebeu um freela, o 13º ou outro dinheiro? Toque em <b style="display:inline;font-size:inherit">+ Entrada</b>.</div>`
      : filtro === "gastos" ? `<div class="empty"><b>Sem gastos aqui</b>Toque em <b style="display:inline;font-size:inherit">− Gasto</b> para lançar passagens, lanches…</div>`
      : `<div class="empty"><b>Nada lançado ainda</b>Use <b style="display:inline;font-size:inherit">− Gasto</b> ou <b style="display:inline;font-size:inherit">+ Entrada</b> lá em cima.</div>`;
    return its.length || fx ? `<ul class="list">${its.map((x) => linhaExtrato(x)).join("")}${fx}</ul>` : vazio;
  }
  function bindExtrato(rerender) {
    view.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => {
      const g = state.gastos.find((x) => x.id === b.dataset.del);
      if (!g || !confirm(`Apagar "${g.desc}" (${brl(g.valor)})?`)) return;
      if (g.contaId) moverSaldo(g.contaId, g.valor);
      const conta = g.apagarId && state.apagar.find((b) => b.id === g.apagarId);
      if (conta) { delete conta.pagoEm; delete conta.gastoId; }
      state.gastos = state.gastos.filter((x) => x.id !== g.id); save(); rerender(); Sfx.play("pop"); toast(g.contaId && contaById(g.contaId) ? "Gasto apagado e saldo devolvido" : "Gasto apagado");
    }));
    view.querySelectorAll("[data-del-renda]").forEach((b) => b.addEventListener("click", () => {
      const g = state.rendas.find((x) => x.id === b.dataset.delRenda);
      if (!g || !confirm(`Apagar "${g.desc}" (${brl(g.valor)})?`)) return;
      if (g.contaId) moverSaldo(g.contaId, -g.valor);
      state.rendas = state.rendas.filter((x) => x.id !== g.id); save(); rerender(); Sfx.play("pop"); toast("Renda apagada");
    }));
    view.querySelectorAll("[data-aba-go]").forEach((b) => b.addEventListener("click", () => { aba = b.dataset.abaGo; filtroMes = filtroMes ?? String(currentMonthIndex()); location.hash === "#gastos" ? renderGastos() : (location.hash = "#gastos"); }));
  }
  function listaApagar(lista) {
    const pend = soma(lista.filter((b) => !b.pagoEm));
    return `<div class="card-head"><h2>Contas a pagar</h2><button class="btn btn-sm" type="button" data-add="apagar">${ic("plus", 15)} Adicionar</button></div>
      <p class="hint" style="margin:-6px 0 10px">${pend ? `Faltam <b>${brl(pend)}</b> neste período. ` : ""}Ao tocar em Paguei, a conta vira gasto e sai do saldo da conta escolhida. Se você já lança as compras do cartão uma a uma, não lance a fatura de novo.</p>
      ${lista.length ? `<ul class="list">${lista.map((b) => linhaApagar(b)).join("")}</ul>`
        : `<div class="empty"><b>Nada a pagar aqui</b>Adicione faturas, assinaturas e boletos com o vencimento.</div>`}`;
  }
  /** Pagar: vira gasto (no dia de hoje), mexe no saldo e, se for recorrente, cria a do mês seguinte */
  /* Fixos: marcar como pago, mês a mês. O valor já conta no mês; pagar só tira do saldo da conta escolhida. */
  const fixoPago = (k, id) => (state.fixosPagos[k] || {})[id] || null;
  const fixosPagosNoMes = (k) => state.fixos.filter((f) => fixoPago(k, f.id)).length;
  function pagarFixo(k, id) {
    const f = state.fixos.find((x) => x.id === id); if (!f || fixoPago(k, id)) return;
    const conta = contaById(f.contaId);
    (state.fixosPagos[k] ||= {})[id] = { data: todayISO(), valor: f.valor, ...(conta ? { contaId: conta.id } : {}) };
    if (conta) moverSaldo(conta.id, -f.valor);
    save(); Sfx.play("coin");
    const falta = state.fixos.length - fixosPagosNoMes(k);
    toast(`${f.desc} pago${conta ? ` · saiu de ${conta.nome}` : ""}${falta ? "" : " · todos os fixos do mês pagos"}`);
  }
  function despagarFixo(k, id) {
    const p = fixoPago(k, id); if (!p) return;
    if (p.contaId && contaById(p.contaId)) moverSaldo(p.contaId, p.valor);
    delete state.fixosPagos[k][id];
    if (!Object.keys(state.fixosPagos[k]).length) delete state.fixosPagos[k];
    save(); Sfx.play("pop"); toast("Pagamento do fixo desfeito");
  }
  function pagarConta(id) {
    const b = state.apagar.find((x) => x.id === id); if (!b || b.pagoEm) return;
    const hoje = todayISO();
    const g = { id: uid(), data: hoje, desc: b.desc, cat: b.cat, valor: b.valor, apagarId: b.id, ...(b.contaId ? { contaId: b.contaId } : {}) };
    state.gastos.push(g);
    if (b.contaId) moverSaldo(b.contaId, -b.valor);
    Object.assign(b, { pagoEm: hoje, gastoId: g.id });
    if (b.recorrente) {
      const [y, m, d] = b.venc.split("-").map(Number);
      const prox = new Date(y, m, 1); prox.setDate(Math.min(d, new Date(prox.getFullYear(), prox.getMonth() + 1, 0).getDate()));
      const vencProx = toISO(prox);
      if (!state.apagar.some((x) => x.desc === b.desc && x.venc === vencProx))
        state.apagar.push({ id: uid(), desc: b.desc, valor: b.valor, venc: vencProx, cat: b.cat, recorrente: true, ...(b.contaId ? { contaId: b.contaId } : {}) });
    }
    save(); Sfx.play("coin");
    toast(`${b.desc} paga${b.recorrente ? " · a próxima já está anotada" : ""}`);
  }
  function despagarConta(id) {
    const b = state.apagar.find((x) => x.id === id); if (!b || !b.pagoEm) return;
    const g = state.gastos.find((x) => x.id === b.gastoId);
    if (g) { if (g.contaId) moverSaldo(g.contaId, g.valor); state.gastos = state.gastos.filter((x) => x.id !== g.id); }
    delete b.pagoEm; delete b.gastoId;
    save(); Sfx.play("pop"); toast("Pagamento desfeito");
  }
  function bindApagar(rerender) {
    view.querySelectorAll("[data-fixo-pagar]").forEach((x) => x.addEventListener("click", () => { const [k, id] = x.dataset.fixoPagar.split(":"); pagarFixo(Number(k), id); rerender(); }));
    view.querySelectorAll("[data-fixo-despagar]").forEach((x) => x.addEventListener("click", () => { const [k, id] = x.dataset.fixoDespagar.split(":"); despagarFixo(Number(k), id); rerender(); }));
    view.querySelectorAll("[data-pagar]").forEach((x) => x.addEventListener("click", () => { pagarConta(x.dataset.pagar); rerender(); }));
    view.querySelectorAll("[data-despagar]").forEach((x) => x.addEventListener("click", () => { despagarConta(x.dataset.despagar); rerender(); }));
    view.querySelectorAll("[data-del-apagar]").forEach((x) => x.addEventListener("click", () => {
      const b = state.apagar.find((y) => y.id === x.dataset.delApagar);
      if (!b || !confirm(`Remover "${b.desc}" das contas a pagar?${b.pagoEm ? " O gasto já lançado continua salvo." : ""}`)) return;
      state.apagar = state.apagar.filter((y) => y.id !== b.id); save(); Sfx.play("pop"); rerender(); toast("Conta removida");
    }));
  }

  function painelFixos(k) {
    const pagos = fixosPagosNoMes(k), totalPago = state.fixos.filter((f) => fixoPago(k, f.id)).reduce((t, f) => t + f.valor, 0);
    const hoje = todayISO();
    return `<div class="card-head"><h2>Gastos fixos</h2><small>${brl(fixosTotal())}/mês</small></div>
      <p class="hint" style="margin:-6px 0 10px">Entram sozinhos em todos os meses. Marque cada um como pago em ${nomeMes(k).toLowerCase()}.</p>
      ${state.fixos.length ? `<div class="fixo-prog"><span>${pagos} de ${state.fixos.length} pagos em ${curto(k)}</span><b class="mono">${brl(totalPago)} de ${brl(fixosTotal())}</b>
        <div class="meter"><span style="width:${((totalPago / (fixosTotal() || 1)) * 100).toFixed(1)}%"></span></div></div>
      <ul class="list">${state.fixos.map((f) => {
        const c = catById(f.cat), p = fixoPago(k, f.id), venc = f.dia ? diaDoMes(k, f.dia) : null;
        const atrasado = !p && venc && venc < hoje;
        const status = p ? `pago em ${fmtDate(p.data)}${contaById(p.contaId) ? " · " + esc(contaById(p.contaId).nome) : ""}`
          : `${esc(c.label)}${venc ? ` · ${atrasado ? "venceu" : "vence"} dia ${f.dia}` : " · todo mês"}${contaById(f.contaId) ? " · " + esc(contaById(f.contaId).nome) : ""}`;
        return `<li class="fixo-li ${p ? "pago" : atrasado ? "vencida" : ""}"><button type="button" class="fixo-edit" data-edit-fixo="${esc(f.id)}" aria-label="Editar ${esc(f.desc)}">
          <span class="cat-ico" style="--cor:${c.color}">${ic(p ? "check" : f.ico || c.ico)}</span>
          <div class="info"><b>${esc(f.desc)}</b><small>${status}</small></div>
          <span class="val">${brl(p ? p.valor : f.valor)}</span></button>
          ${p ? `<button class="btn btn-sm" type="button" data-fixo-despagar="${k}:${esc(f.id)}">Desfazer</button>`
            : `<button class="btn btn-sm btn-pay" type="button" data-fixo-pagar="${k}:${esc(f.id)}">Paguei</button>`}</li>`;
      }).join("")}</ul>` : `<div class="empty"><b>Nenhum gasto fixo</b>Adicione contas que se repetem todo mês.</div>`}
      <p class="hint" style="margin:10px 0 0">${state.fixos.length ? "Toque num fixo para mudar o valor, o dia, a conta ou o ícone. Para remover, abra o fixo." : ""}</p>
      <button class="btn btn-sm" type="button" id="fixo-novo" style="margin-top:10px">${ic("plus", 14)} Adicionar fixo</button>`;
  }
  function bindFixos(rerender) {
    view.querySelectorAll("[data-del-fixo]").forEach((b) => b.addEventListener("click", () => {
      const f = state.fixos.find((x) => x.id === b.dataset.delFixo);
      if (!f || !confirm(`Remover o gasto fixo "${f.desc}"?`)) return;
      state.fixos = state.fixos.filter((x) => x.id !== f.id); save(); rerender(); toast("Gasto fixo removido");
    }));
    view.querySelectorAll("[data-edit-fixo]").forEach((b) => b.addEventListener("click", () => editarFixo(b.dataset.editFixo, rerender)));
    const novo = view.querySelector("#fixo-novo");
    if (novo) novo.onclick = () => editarFixo(null, rerender);
  }
  /** Adicionar ou editar gasto fixo: nome, valor, categoria (com "+ Nova") e ícone próprio opcional */
  function editarFixo(id, rerender) {
    let dlgF = document.getElementById("fixo-dialog");
    if (!dlgF) {
      dlgF = Object.assign(document.createElement("dialog"), { className: "sheet", id: "fixo-dialog" });
      document.body.appendChild(dlgF);
      dlgF.addEventListener("click", (e) => { if (e.target === dlgF || e.target.closest("[data-close]")) dlgF.close(); });
    }
    const atual = id ? state.fixos.find((f) => f.id === id) : null;
    let cat = catValida(atual ? atual.cat : "celular", "outros"), ico = atual && atual.ico ? atual.ico : "";
    const x = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';
    dlgF.innerHTML = `<form class="sheet-body" novalidate>
      <header class="sheet-head"><h2>${atual ? "Editar gasto fixo" : "Novo gasto fixo"}</h2><button type="button" class="icon-btn" data-close aria-label="Fechar">${x}</button></header>
      <div class="cat-preview"><span class="cat-ico" id="fp-ico"></span><span class="info"><b id="fp-nome"></b><small class="muted" id="fp-val"></small></span></div>
      <label class="field"><span>Nome</span><input name="desc" maxlength="40" placeholder="Ex.: Celular, Internet, Spotify" value="${atual ? esc(atual.desc) : ""}" required /></label>
      <label class="field"><span>Valor por mês</span><div class="money-input"><span>R$</span><input name="valor" inputmode="decimal" placeholder="0,00" value="${atual ? moneyStr(atual.valor) : ""}" required /></div></label>
      <div class="grid-2">
        <label class="field"><span>Dia que vence</span><input name="dia" inputmode="numeric" maxlength="2" placeholder="Ex.: 10" value="${atual && atual.dia ? atual.dia : ""}" /></label>
        <label class="field"><span>Paga com</span><select name="conta"><option value="">Nenhuma conta</option>${state.contas.map((c) => `<option value="${esc(c.id)}" ${atual && atual.contaId === c.id ? "selected" : ""}>${esc(c.nome)}</option>`).join("")}</select></label>
      </div>
      <p class="hint" style="margin-top:-4px">Com uma conta escolhida, ao marcar como pago o valor sai do saldo dela.</p>
      <fieldset class="field"><legend>Categoria</legend><div class="chips" id="fx-cats"></div></fieldset>
      <fieldset class="field"><legend>Ícone</legend><div class="chips ico-grid" id="fx-icos"></div>
        <p class="hint">Sem escolher, usa o ícone da categoria.</p></fieldset>
      <p class="form-error" role="alert" hidden></p>
      <button class="btn btn-primary" type="submit">${atual ? "Salvar fixo" : "Adicionar fixo"}</button>
      ${atual ? `<button class="btn btn-ghost-danger" type="button" data-remover style="width:100%;margin-top:8px">Remover gasto fixo</button>` : ""}
    </form>`;
    const f = dlgF.querySelector("form"), erro = f.querySelector(".form-error");
    const montaCats = () => {
      f.querySelector("#fx-cats").innerHTML = CATS.map((c) => `<button type="button" class="chip cat-chip" data-c="${esc(c.id)}" aria-pressed="${c.id === cat}"><span class="chip-ico" style="--cor:${c.color}">${ic(c.ico, 14)}</span>${esc(c.label)}</button>`).join("")
        + `<button type="button" class="chip chip-nova" data-nova-cat>${ic("plus", 14)} Nova</button>`;
    };
    const pinta = () => {
      const c = catById(cat), p = f.querySelector("#fp-ico");
      p.style.setProperty("--cor", c.color); p.innerHTML = ic(ico || c.ico, 20);
      f.querySelector("#fp-nome").textContent = f.desc.value.trim() || "Novo gasto fixo";
      const v = parseMoney(f.valor.value);
      f.querySelector("#fp-val").textContent = `${c.label} · ${Number.isFinite(v) && v > 0 ? brl(v) + "/mês" : "todo mês"}`;
      f.querySelectorAll("[data-c]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.c === cat)));
      f.querySelectorAll("[data-i]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.i === (ico || c.ico))));
    };
    montaCats();
    f.querySelector("#fx-icos").innerHTML = ICONES.map((i) => `<button type="button" class="chip ico-chip" data-i="${i}" aria-label="${i}">${ic(i, 20)}</button>`).join("");
    f.addEventListener("click", (e) => {
      if (e.target.closest("[data-nova-cat]")) {
        dlgF.close();
        Categorias.editar(null, (c) => { cat = c.id; montaCats(); pinta(); dlgF.showModal(); });
        return;
      }
      const bc = e.target.closest("[data-c]"), bi = e.target.closest("[data-i]");
      if (bc) { cat = bc.dataset.c; Sfx.play("tap"); pinta(); }
      if (bi) { ico = bi.dataset.i === catById(cat).ico ? "" : bi.dataset.i; Sfx.play("tap"); pinta(); }
    });
    f.desc.addEventListener("input", pinta); f.valor.addEventListener("input", pinta);
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const desc = f.desc.value.trim(), valor = parseMoney(f.valor.value);
      const falha = !desc ? "Dê um nome ao gasto fixo." : !(Number.isFinite(valor) && valor > 0) ? "Digite um valor maior que zero." : "";
      if (falha) { erro.textContent = falha; erro.hidden = false; Sfx.play("erro"); return; }
      const dia = Number(f.dia.value), contaId = f.conta.value;
      const extra = { ...(ico ? { ico } : {}), ...(dia >= 1 && dia <= 31 ? { dia: Math.round(dia) } : {}), ...(contaId ? { contaId } : {}) };
      if (f.dia.value.trim() && !(dia >= 1 && dia <= 31)) { erro.textContent = "O dia precisa ser de 1 a 31."; erro.hidden = false; Sfx.play("erro"); return; }
      const dados = { desc, valor, cat };
      if (atual) { for (const x of ["ico", "dia", "contaId"]) delete atual[x]; Object.assign(atual, dados, extra); }
      else state.fixos.push({ id: uid(), ...dados, ...extra });
      save(); Sfx.play("pop"); dlgF.close(); rerender(); toast(atual ? "Gasto fixo salvo" : `${desc} adicionado aos fixos`);
    });
    const rem = f.querySelector("[data-remover]");
    if (rem) rem.onclick = () => {
      if (!confirm(`Remover o gasto fixo "${atual.desc}"?`)) return;
      state.fixos = state.fixos.filter((y) => y.id !== atual.id); save(); Sfx.play("pop"); dlgF.close(); rerender(); toast("Gasto fixo removido");
    };
    pinta(); dlgF.showModal();
  }

  /* ---------- Tela: Plano ---------- */
  function renderPlano() {
    const s = state.settings;
    const plan = buildPlan(s);
    const now = isPreYear() ? -1 : currentMonthIndex();
    const fx = fixosTotal();
    view.innerHTML = `
      ${pageHead("Dez/2026 a dez/2027", `Plano ${ANO}`)}
      <p class="muted" style="margin:-8px 0 16px">Quando guardar o dinheiro da moto, toque em <b>Guardei</b> (ou digite o valor que conseguiu).</p>
      <div class="months">${plan.map((m) => {
        const r = realMoto(m.i);
        const done = r != null;
        const freela = soma(rendasDoMes(m.i, "moto"));
        return `<section class="card month ${m.i === now ? "is-now" : ""}" style="animation-delay:${m.i * 25}ms">
          <div class="month-head"><h3>${m.nome}</h3>
            ${m.i === now ? `<span class="tag now">agora</span>` : done ? `<span class="tag done">guardado</span>` : `<span class="tag">${curtoAno(m.i)}</span>`}</div>
          <div class="rows">
            <div><span class="muted">Salário</span><span class="mono">${brl(s.salario)}</span></div>
            ${m.notebook ? `<div><span class="muted">Notebook <span class="mono">${m.nbN}/${s.notebookTotal}</span></span><span class="mono">−${brl(m.notebook)}</span></div>` : ""}
            ${m.matricula ? `<div><span class="muted">Matrícula ${m.doSalario ? "(do salário)" : "(da reserva)"}</span><span class="mono">${m.doSalario ? "−" : ""}${brl(m.matricula)}</span></div>` : ""}
            ${m.reserva ? `<div><span class="muted">Reserva faculdade</span><span class="mono">−${brl(m.reserva)}</span></div>` : ""}
            <div><span class="muted">Guardar p/ moto</span><span class="mono">−${brl(m.moto)}</span></div>
            ${fx ? `<div><span class="muted">Gastos fixos</span><span class="mono">−${brl(fx)}</span></div>` : ""}
            <div class="total"><span>Livre p/ o dia a dia</span><span class="mono">${brl(m.sobra - fx)}</span></div>
            ${freela ? `<div><span class="muted">+ Freela p/ moto</span><span class="mono pos">+${brl(freela)}</span></div>` : ""}
            ${sobraGuardada(m.i) ? `<div><span class="muted">+ Sobra guardada <button class="link-btn" type="button" data-undo-sobra="${m.i}">desfazer</button></span><span class="mono pos">+${brl(sobraGuardada(m.i))}</span></div>` : ""}
          </div>
          ${m.notebook ? `<button type="button" class="chip nb-chip" data-nb="${m.i}" aria-pressed="${nbPago(m.i)}">${nbPago(m.i) ? `Parcela ${m.nbN}/${s.notebookTotal} paga` : `Marcar parcela ${m.nbN}/${s.notebookTotal} como paga`}</button>` : ""}
          <div class="saved">
            <div class="money-input"><span>R$</span><input inputmode="decimal" data-real="${m.i}" value="${moneyStr(r)}" placeholder="${moneyStr(m.moto)}" aria-label="Quanto guardou em ${m.nome}"/></div>
            ${done ? `<button class="btn btn-sm" type="button" data-undo="${m.i}">Desfazer</button>`
              : `<button class="btn btn-sm" type="button" data-guardei="${m.i}" ${m.moto ? "" : "disabled"}>Guardei</button>`}
          </div>
        </section>`;
      }).join("")}</div>`;

    view.querySelectorAll("[data-guardei]").forEach((b) => b.addEventListener("click", () => {
      const i = Number(b.dataset.guardei);
      const antes = totalGuardado();
      setReal(i, { moto: plan[i].moto }); save(); renderPlano(); celebrarGuardado(antes, plan[i].moto);
    }));
    view.querySelectorAll("[data-undo]").forEach((b) => b.addEventListener("click", () => {
      setReal(Number(b.dataset.undo), { moto: null }); save(); renderPlano();
    }));
    view.querySelectorAll("[data-undo-sobra]").forEach((b) => b.addEventListener("click", () => {
      const i = Number(b.dataset.undoSobra);
      if (!confirm(`Tirar ${brl(sobraGuardada(i))} de sobra guardada em ${nomeMes(i).toLowerCase()}? O saldo das contas não muda; ajuste nas contas se tiver transferido.`)) return;
      setReal(i, { sobra: null }); save(); Sfx.play("pop"); renderPlano(); toast("Sobra desfeita");
    }));
    view.querySelectorAll("[data-nb]").forEach((b) => b.addEventListener("click", () => {
      const i = Number(b.dataset.nb), pago = !nbPago(i);
      setReal(i, { nb: pago }); save(); renderPlano();
      if (pago) celebrarParcela(i); else { Sfx.play("pop"); toast("Parcela desmarcada"); }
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
    const mesCompra = idx < 0 ? currentMonthIndex() : Math.min(N - 1, idx + 1);
    const notebookDepois = mesCompra < nbParcelas2027(s) ? s.notebook : 0;
    const reserva = plan[mesCompra].reserva;
    const folga = s.salario - notebookDepois - reserva - fixosTotal() - custoMes;
    // Entrada para a parcela ficar em até 25% do salário (arredondada para cima, de 100 em 100)
    const fator = j === 0 ? 1 / n : j / (1 - Math.pow(1 + j, -n));
    const entradaIdeal = Math.max(0, Math.ceil((sim.preco - (0.25 * s.salario) / fator) / 100) * 100);
    return { entrada, financiado, parcela, totalPago, juros, uso, custoMes, mesCompra, idx, notebookDepois, reserva, folga, entradaIdeal, pctSal: s.salario ? parcela / s.salario : 0 };
  }
  function renderMoto() {
    const sim = state.sim, s = state.settings;
    const f = (name, label, val, suf = "R$", hint = "") => `<label class="field"><span>${label}</span>
      <div class="money-input"><span>${suf}</span><input name="${name}" inputmode="decimal" value="${moneyStr(val)}" /></div>${hint ? `<p class="hint">${hint}</p>` : ""}</label>`;
    view.innerHTML = `
      ${pageHead("Antes de comprar", "Simulador da moto")}
      <div class="grid sim-grid">
        <form class="card" id="sim" novalidate>
          <div class="card-head"><h2>A moto</h2></div>
          <div class="moto-pick" role="radiogroup" aria-label="Qual moto">
            ${Object.entries(MOTOS).map(([k, m]) => `<button type="button" role="radio" class="moto-opt" data-moto="${k}" aria-checked="${sim.modelo === k}">
              <b>${k === "outra" ? "Outra" : m.nome}</b><small>${m.preco ? "≈ " + brl(m.preco) : "preço livre"}</small></button>`).join("")}
          </div>
          <div class="settings-grid">
            ${f("preco", "Preço da moto", sim.preco, "R$", (MOTOS[sim.modelo] || MOTOS.outra).fipe)}
            ${f("entrada", "Entrada", sim.entrada == null ? s.meta : sim.entrada, "R$", "Começa com a sua meta")}
            ${f("juros", "Juros ao mês", sim.juros, "%", "Moto usada costuma ficar entre 2% e 3,5%")}
          </div>
          <fieldset class="field"><legend>Prazo</legend>
            <div class="chips">${[12, 24, 36, 48, 60].map((p) => `<button type="button" class="chip" data-prazo="${p}" aria-pressed="${sim.prazo === p}">${p}x</button>`).join("")}</div></fieldset>
          <div class="card-head" style="margin-top:6px"><h2>Custos para rodar</h2><small>estimativas, ajuste</small></div>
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
          <div class="label">${esc(nomeMoto() === "moto" ? "Parcela estimada" : nomeMoto() + " · parcela estimada")}</div>
          <div class="big mono"><span data-count="${c.parcela}">${brl(c.parcela)}</span><small class="muted"> /mês</small></div>
          <div class="of">${state.sim.prazo}x · financiando ${brl(c.financiado)}</div>
          <div class="rows" style="margin-top:14px">
            <div><span class="muted">Entrada</span><span class="mono">${brl(c.entrada)}</span></div>
            <div><span class="muted">Juros no total</span><span class="mono">${brl(c.juros)}</span></div>
            <div class="total"><span>Total pago pela moto</span><span class="mono">${brl(c.totalPago)}</span></div>
          </div>
          <div class="ideal">
            <div><small class="muted">Entrada ideal (parcela até 25% do salário)</small><b class="mono">${brl(c.entradaIdeal)}</b></div>
            ${Math.abs(c.entradaIdeal - s.meta) >= 1 ? `<button class="btn btn-sm btn-in" type="button" data-usar-meta="${c.entradaIdeal}">Usar como meta</button>` : `<span class="tag done">é a sua meta</span>`}
          </div>
        </section>
        <section class="card" style="margin-top:14px">
          <div class="card-head"><h2>Cabe no seu mês?</h2><span class="tag ${cabe ? "done" : "bad"}">${cabe ? "cabe" : "aperta"}</span></div>
          <p class="hint" style="margin:-6px 0 10px">Comprando em ${c.idx === N ? "2028" : nomeMesAno(c.mesCompra).toLowerCase()}, quando a entrada estiver pronta.</p>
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
          <p class="hint">A parcela é <b>${Math.round(c.pctSal * 100)}%</b> do salário. ${c.pctSal <= 0.25 ? "Até 25% é um bom limite." : "O ideal é ficar até 25%: aumente a entrada ou o prazo."}</p>
        </section>`;
    };
    paint();
    out.addEventListener("click", (e) => {
      const b = e.target.closest("[data-usar-meta]"); if (!b) return;
      state.settings.meta = Number(b.dataset.usarMeta); state.sim.entrada = null; save();
      Sfx.play("success"); toast(`Nova meta: ${brl(state.settings.meta)}`); renderMoto();
    });
    form.querySelectorAll("[data-moto]").forEach((b) => b.addEventListener("click", () => {
      const k = b.dataset.moto;
      state.sim.modelo = k;
      if (MOTOS[k].preco) state.sim.preco = MOTOS[k].preco;
      save(); Sfx.play("tap"); renderMoto();
    }));
    form.addEventListener("input", (e) => {
      const k = e.target.name; if (!k) return;
      const v = parseMoney(e.target.value);
      if (k === "preco" && state.sim.modelo !== "outra" && v !== MOTOS[state.sim.modelo].preco) {
        state.sim.modelo = "outra";
        form.querySelectorAll("[data-moto]").forEach((x) => x.setAttribute("aria-checked", String(x.dataset.moto === "outra")));
      }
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

  /* ---------- "Ainda pode gastar": o cálculo aberto, linha por linha ---------- */
  const Calculo = (() => {
    const dlgK = Object.assign(document.createElement("dialog"), { className: "sheet", id: "calc-dialog" });
    document.body.appendChild(dlgK);
    dlgK.addEventListener("click", (e) => { if (e.target === dlgK || e.target.closest("[data-close]")) dlgK.close(); });
    const xis = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';
    const norm = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]/g, "").trim();
    let mes = 0, aberto = "";
    /** Coisas que costumam deixar o valor errado */
    function alertas(i) {
      const out = [], gs = gastosQueContam(i), bills = apagarDoMes(i);
      for (const f of state.fixos) {
        const n = norm(f.desc).split(" ")[0];
        const b = n.length > 2 && bills.find((x) => norm(x.desc).includes(n));
        const g = n.length > 2 && gs.find((x) => norm(x.desc).includes(n));
        if (b) out.push(`“${esc(f.desc)}” está nos fixos e também em A pagar (“${esc(b.desc)}”). Está contando duas vezes: deixe só em um dos dois.`);
        else if (g) out.push(`“${esc(f.desc)}” é fixo e também foi lançado como gasto (“${esc(g.desc)}”, ${brl(g.valor)}). O fixo já desconta sozinho: apague o lançado ou use o “Paguei” do fixo.`);
      }
      const vistos = new Map();
      for (const g of gs) {
        const k = `${g.data}|${g.valor}|${norm(g.desc).slice(0, 10)}`;
        if (vistos.has(k)) out.push(`“${esc(g.desc)}” de ${brl(g.valor)} em ${fmtDate(g.data)} aparece duas vezes.`);
        vistos.set(k, 1);
      }
      const fatura = gs.find((g) => /fatura/.test(norm(g.desc)));
      const doCartao = gs.filter((g) => g.ext && !/fatura/.test(norm(g.desc)));
      if (fatura && doCartao.length) out.push(`Tem pagamento de fatura (${brl(fatura.valor)}) e também compras importadas. Se essas compras são dessa fatura, elas contam duas vezes.`);
      const reserva = rendasDoMes(i, "reserva");
      if (reserva.length) out.push(`${brl(soma(reserva))} em entradas estão como “Reserva” e não aumentam o que você pode gastar. Se esse dinheiro é para usar, mude para “Livre” abaixo.`);
      return out;
    }
    function html() {
      const plan = buildPlan(state.settings), r = resumoMes(plan, mes), m = r.m, s = state.settings;
      const linha = (rot, v, extra = "", cls = "") => `<li class="k-row ${cls}"><span>${rot}${extra ? `<small>${extra}</small>` : ""}</span><b class="mono">${v}</b></li>`;
      const menos = (v) => (v ? "−" + brl(v) : brl(0)), mais = (v) => "+" + brl(v);
      const grupo = (id, rot, v, sinal, itens, extra = "") => `<li class="k-grupo ${aberto === id ? "aberto" : ""}">
          <button type="button" class="k-row k-toggle" data-abrir="${id}" ${itens ? "" : "disabled"}><span>${rot}${extra ? `<small>${extra}</small>` : ""}</span>
          <b class="mono">${sinal === "-" ? menos(v) : mais(v)}</b>${itens ? `<i class="k-seta">${ic("chevron", 14)}</i>` : ""}</button>
          ${aberto === id && itens ? `<ul class="k-itens">${itens}</ul>` : ""}</li>`;
      const gs = gastosDoMes(mes).sort((a, b) => b.data.localeCompare(a.data));
      const contam = gs.filter((g) => !g.semMes), fora = gs.filter((g) => g.semMes);
      const itemGasto = (g) => `<li><span><b>${esc(g.desc)}</b><small>${fmtDate(g.data)}${g.apagarId ? " · conta paga" : ""}${g.semMes ? " · dinheiro de antes, não desconta" : ""}</small></span>
        <span class="mono ${g.semMes ? "risc" : ""}">${brl(g.valor)}</span>
        <button type="button" class="btn btn-sm" data-semmes="${esc(g.id)}">${g.semMes ? "Descontar" : "Dinheiro de antes"}</button></li>`;
      const livres = rendasDoMes(mes, "livre"), reservas = rendasDoMes(mes, "reserva");
      const itemRenda = (x) => `<li><span><b>${esc(x.desc)}</b><small>${fmtDate(x.data)} · ${x.destino === "livre" ? "livre" : "reserva, não conta"}</small></span>
        <span class="mono">${brl(x.valor)}</span><button type="button" class="btn btn-sm" data-destino="${esc(x.id)}">${x.destino === "livre" ? "Pôr na reserva" : "Contar como livre"}</button></li>`;
      const fixItens = state.fixos.map((f) => `<li><span><b>${esc(f.desc)}</b><small>${fixoPago(mes, f.id) ? "pago" : "ainda não pago"}</small></span><span class="mono">${brl(f.valor)}</span></li>`).join("");
      const pend = pendentes(mes);
      const als = alertas(mes);
      const q = r.real;
      const cabeca = `<header class="sheet-head"><h2>Como chegamos nesse valor</h2><button type="button" class="icon-btn" data-close aria-label="Fechar">${xis}</button></header>
        ${als.length ? `<div class="k-alertas"><b>${plural(als.length, "coisa pode estar errada", "coisas podem estar erradas")}</b><ul>${als.map((a) => `<li>${a}</li>`).join("")}</ul></div>` : ""}`;
      const pelaConta = q ? `<p class="muted" style="margin:-6px 0 12px">Parte do dinheiro que você tem hoje nas contas e tira o que ainda falta pagar em ${nomeMes(mes).toLowerCase()} e o que precisa ficar guardado.</p>
        <ul class="k-conta">
          ${grupo("contas", "Saldo nas contas", q.saldo, "+", state.contas.map((c) => `<li><span><b>${esc(c.nome)}</b><small>atualizado ${haQuanto(c.atualizado)}</small></span><span class="mono">${brl(c.saldo)}</span></li>`).join(""), "confira se está atualizado")}
          ${q.salarioVem ? linha("Salário que ainda vai cair", mais(q.salarioVem), `dia ${s.diaSalario}`) : ""}
          ${grupo("rabertas", "Contas a pagar", soma(q.contasAbertas), "-", q.contasAbertas.map((b) => `<li><span><b>${esc(b.desc)}</b><small>${b.venc < todayISO() ? "venceu" : "vence"} ${fmtDate(b.venc)}</small></span><span class="mono">${brl(b.valor)}</span></li>`).join(""), q.contasAbertas.length ? "ainda não pagas" : "nada em aberto")}
          ${grupo("fabertos", "Fixos ainda não pagos", soma(q.fixosAbertos), "-", q.fixosAbertos.map((f) => `<li><span><b>${esc(f.desc)}</b><small>marque “Paguei” quando pagar</small></span><span class="mono">${brl(f.valor)}</span></li>`).join(""), q.fixosAbertos.length ? plural(q.fixosAbertos.length, "fixo", "fixos") : "todos pagos")}
          ${q.nbAberto ? linha(`Parcela ${m.nbN}/${s.notebookTotal} do notebook`, menos(q.nbAberto), "ainda não marcada como paga") : ""}
          ${q.matAberta ? linha("Matrícula da faculdade", menos(q.matAberta), `vence dia ${s.diaMatricula}`) : ""}
          ${q.reserva ? linha("Reserva da matrícula", menos(q.reserva), "fica guardada para a próxima matrícula") : ""}
          ${q.motoFalta ? linha("Falta guardar para a moto este mês", menos(q.motoFalta), `meta de ${brl(m.moto)}`) : ""}
          ${q.motoGuardada ? linha("Dinheiro da moto já guardado", menos(q.motoGuardada), `<button type="button" class="k-mini" data-moto-fora>Não está nessas contas</button>`) : ""}
          ${!q.motoGuardada && s.motoForaDasContas && totalGuardado() ? linha("Dinheiro da moto", brl(0), `fora das contas · <button type="button" class="k-mini" data-moto-fora>Está nessas contas</button>`) : ""}
          <li class="k-row k-total ${q.disponivel < 0 ? "neg" : ""}"><span>Ainda pode gastar</span><b class="mono">${brl(q.disponivel)}</b></li>
        </ul>
        <p class="hint">Se o valor parecer errado, a causa mais comum é saldo desatualizado ou conta já paga sem o “Paguei”.</p>
        <details class="k-plano"><summary>Pelo planejamento do salário: <b class="mono ${r.disponivelPlano < 0 ? "neg" : ""}">${brl(r.disponivelPlano)}</b></summary>
          <p class="muted">Esse outro jeito não olha o saldo: parte do salário do mês e tira tudo o que foi lançado no mês, mesmo o que saiu de dinheiro de antes.</p>` : `<p class="muted" style="margin:-6px 0 12px">${nomeMes(mes)} ${PER[mes].a}. Parte do que o salário do mês deixa livre e tira tudo o que já saiu ou ainda vai sair no mês.</p>`;
      return `${cabeca}${pelaConta}
        <ul class="k-conta">
          ${linha("Salário", mais(s.salario))}
          ${m.notebook ? linha(`Parcela ${m.nbN}/${s.notebookTotal} do notebook`, menos(m.notebook)) : ""}
          ${m.reserva ? linha("Reserva da matrícula", menos(m.reserva), "1/6 da matrícula, guardado todo mês") : ""}
          ${m.doSalario ? linha("Matrícula", menos(m.matricula)) : ""}
          ${m.moto ? linha("Guardar para a moto", menos(m.moto), "meta do mês") : ""}
          ${linha("Sobra do salário", brl(m.sobra), "", "k-sub")}
          ${grupo("rendas", "Entradas livres", r.rendaLivre, "+", [...livres, ...reservas].map(itemRenda).join(""), reservas.length ? `${brl(soma(reservas))} na reserva não contam` : "freela, 13º, presente…")}
          ${grupo("fixos", "Gastos fixos", r.fixos, "-", fixItens, "contam o mês todo, pagos ou não")}
          ${linha("Pode gastar no mês", brl(r.limite), "", "k-sub")}
          ${grupo("gastos", "Gastos lançados", r.variaveis, "-", gs.map(itemGasto).join(""), `${plural(contam.length, "lançamento", "lançamentos")}${fora.length ? ` · ${brl(soma(fora))} de dinheiro de antes fora da conta` : ""}`)}
          ${grupo("apagar", "Contas a pagar ainda", r.aPagar, "-", pend.map((b) => `<li><span><b>${esc(b.desc)}</b><small>vence ${fmtDate(b.venc)}</small></span><span class="mono">${brl(b.valor)}</span></li>`).join(""))}
          ${r.sobraGuardada ? linha("Sobra já guardada", menos(r.sobraGuardada)) : ""}
          <li class="k-row k-total ${r.disponivelPlano < 0 ? "neg" : ""}"><span>${q ? "Sobra pelo planejamento" : "Ainda pode gastar"}</span><b class="mono">${brl(r.disponivelPlano)}</b></li>
        </ul>
        <p class="hint">Gasto pago com dinheiro que já estava na conta antes do mês (dívida, fatura antiga)? Abra “Gastos lançados” e toque em “Dinheiro de antes”: ele continua no histórico, mas não desconta do mês.</p>
        ${q ? "</details>" : ""}`;
    }
    function pinta() {
      dlgK.innerHTML = `<div class="sheet-body">${html()}</div>`;
      dlgK.querySelectorAll("[data-abrir]").forEach((b) => b.addEventListener("click", () => {
        aberto = aberto === b.dataset.abrir ? "" : b.dataset.abrir; Sfx.play("tap");
        const plano = dlgK.querySelector(".k-plano"), estava = plano && plano.open; pinta();
        if (estava) dlgK.querySelector(".k-plano").open = true;
      }));
      const mf = dlgK.querySelector("[data-moto-fora]");
      if (mf) mf.addEventListener("click", () => { state.settings.motoForaDasContas = state.settings.motoForaDasContas ? 0 : 1; save(); Sfx.play("pop"); pinta(); render(); });
      dlgK.querySelectorAll("[data-semmes]").forEach((b) => b.addEventListener("click", () => {
        const g = state.gastos.find((x) => x.id === b.dataset.semmes); if (!g) return;
        if (g.semMes) delete g.semMes; else g.semMes = true;
        save(); Sfx.play("pop"); pinta(); render();
      }));
      dlgK.querySelectorAll("[data-destino]").forEach((b) => b.addEventListener("click", () => {
        const x = state.rendas.find((y) => y.id === b.dataset.destino); if (!x) return;
        x.destino = x.destino === "livre" ? "reserva" : "livre";
        save(); Sfx.play("pop"); pinta(); render();
      }));
    }
    function abrir(i) { mes = Math.max(0, Math.min(N - 1, Number(i) || 0)); aberto = ""; pinta(); if (!dlgK.open) dlgK.showModal(); }
    document.addEventListener("click", (e) => {
      const alvo = e.target.closest("[data-calc]"); if (!alvo) return;
      const outroBotao = e.target.closest("button, a");
      if (outroBotao && outroBotao !== alvo && !outroBotao.hasAttribute("data-calc")) return;
      Sfx.play("tap"); abrir(alvo.dataset.calc);
    });
    document.addEventListener("keydown", (e) => {
      const alvo = e.target.closest && e.target.closest("[data-calc]");
      if (alvo && alvo === e.target && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); abrir(alvo.dataset.calc); }
    });
    return { abrir };
  })();

  /* ---------- Detalhe dos gráficos em círculo: gastos por categoria ---------- */
  const Detalhe = (() => {
    const dlgD = Object.assign(document.createElement("dialog"), { className: "sheet", id: "detalhe-dialog" });
    document.body.appendChild(dlgD);
    dlgD.addEventListener("click", (e) => { if (e.target === dlgD || e.target.closest("[data-close]")) dlgD.close(); });
    const fechar = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';
    let escopo = "0";
    function dados() {
      if (escopo === "ano") {
        const dec = mesesDecorridos();
        return { titulo: "Gastos do plano", rotulo: "Dez/26 a dez/27", sub: "dez/26 a dez/27", gastos: state.gastos.filter((g) => noPlano(g.data)), mult: dec,
          notaFixo: `fixo · ${plural(dec, "mês", "meses")}`, apagar: [] };
      }
      const k = Number(escopo);
      return { titulo: `Gastos de ${nomeMes(k)}`, rotulo: nomeMes(k), sub: String(PER[k].a), gastos: gastosDoMes(k), mult: 1, notaFixo: "fixo · todo mês",
        apagar: state.apagar.filter((b) => !b.pagoEm && b.venc && b.venc.startsWith(monthPrefix(k))) };
    }
    function itensDa(d, catId) {
      if (catId === "__apagar") return d.apagar.map((b) => ({ desc: b.desc, valor: b.valor, nota: `vence ${fmtDate(b.venc)}`, ico: catById(b.cat).ico, cor: "#E9A23B", data: b.venc }));
      const c = catById(catId);
      return [
        ...state.fixos.filter((f) => f.cat === catId && d.mult > 0).map((f) => ({ desc: f.desc, valor: f.valor * d.mult, nota: d.notaFixo, ico: f.ico || c.ico, cor: c.color, data: "" })),
        ...d.gastos.filter((g) => g.cat === catId).sort((a, b) => b.data.localeCompare(a.data))
          .map((g) => ({ desc: g.desc, valor: g.valor, nota: fmtDate(g.data) + (contaById(g.contaId) ? " · " + contaById(g.contaId).nome : ""), ico: c.ico, cor: c.color, data: g.data })),
      ];
    }
    function grupos(d) {
      const gs = CATS.map((c) => ({ id: c.id, label: c.label, ico: c.ico, color: c.color, v: soma(itensDa(d, c.id)) }));
      if (d.apagar.length) gs.push({ id: "__apagar", label: "A pagar este mês", ico: "calendar", color: "#E9A23B", v: soma(d.apagar) });
      return gs.filter((g) => g.v > 0).sort((a, b) => b.v - a.v);
    }
    const quadro = (h) => { dlgD.innerHTML = `<div class="sheet-body">${h}</div>`; };
    function geral() {
      const d = dados(), gs = grupos(d), total = gs.reduce((t, g) => t + g.v, 0);
      quadro(`<header class="sheet-head"><h2>${d.titulo}</h2><button type="button" class="icon-btn" data-close aria-label="Fechar">${fechar}</button></header>
        <div class="det-total"><small>${esc(d.sub)}</small><b>${brl(total)}</b></div>
        ${gs.length ? `<ul class="det-cats">${gs.map((g) => `<li><button type="button" class="det-cat" data-ver="${esc(g.id)}">
            <span class="cat-ico" style="--cor:${g.color}">${ic(g.ico)}</span>
            <span class="info"><b>${esc(g.label)}</b><span class="det-bar"><i style="width:${Math.max(2, (g.v / total) * 100).toFixed(1)}%;background:${g.color}"></i></span></span>
            <span class="det-v"><b>${brl(g.v)}</b><small>${Math.round((g.v / total) * 100)}%</small></span></button></li>`).join("")}</ul>`
          : `<div class="empty"><b>Nenhum gasto ainda</b>Os gastos que você lançar aparecem aqui.</div>`}`);
      dlgD.querySelectorAll("[data-ver]").forEach((b) => b.addEventListener("click", () => { Sfx.play("tap"); daCategoria(b.dataset.ver); }));
    }
    function daCategoria(catId) {
      const d = dados(), its = itensDa(d, catId), total = soma(its);
      const g = catId === "__apagar" ? { label: "A pagar este mês", ico: "calendar", color: "#E9A23B" } : catById(catId);
      quadro(`<header class="sheet-head"><button type="button" class="btn btn-sm det-voltar" data-voltar>‹ Todas</button>
          <button type="button" class="icon-btn" data-close aria-label="Fechar">${fechar}</button></header>
        <div class="cat-preview"><span class="cat-ico" style="--cor:${g.color}">${ic(g.ico, 20)}</span>
          <span class="info"><b>${esc(g.label)}</b><small class="muted">${esc(d.rotulo)} · ${plural(its.length, "item", "itens")}</small></span>
          <b class="det-soma">${brl(total)}</b></div>
        ${its.length ? `<ul class="list">${its.map((x) => `<li><span class="cat-ico" style="--cor:${x.cor}">${ic(x.ico)}</span>
            <div class="info"><b>${esc(x.desc)}</b><small>${esc(x.nota)}</small></div><span class="val">${brl(x.valor)}</span></li>`).join("")}</ul>`
          : `<div class="empty"><b>Nada nesta categoria</b></div>`}`);
      dlgD.querySelector("[data-voltar]").onclick = () => { Sfx.play("tap"); geral(); };
    }
    function abrir(esc0, catId) {
      escopo = String(esc0);
      if (catId) daCategoria(catId); else geral();
      if (!dlgD.open) dlgD.showModal();
    }
    // toque no gráfico: fatia abre a categoria; centro abre o resumo
    document.addEventListener("click", (e) => {
      const alvo = e.target.closest("[data-detalhe]"); if (!alvo) return;
      const seg = e.target.closest("[data-seg-cat]");
      Sfx.play("tap"); abrir(alvo.dataset.detalhe, seg ? seg.dataset.segCat : null);
    });
    document.addEventListener("keydown", (e) => {
      const alvo = e.target.closest && e.target.closest("[data-detalhe]");
      if (alvo && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); abrir(alvo.dataset.detalhe); }
    });
    return { abrir };
  })();

  /* ---------- Categorias: criar, renomear, trocar ícone e cor ---------- */
  const Categorias = (() => {
    const dlgC = document.createElement("dialog");
    dlgC.className = "sheet"; dlgC.id = "cat-dialog";
    document.body.appendChild(dlgC);
    dlgC.addEventListener("click", (e) => { if (e.target === dlgC || e.target.closest("[data-close]")) dlgC.close(); });
    function editar(id, depois) {
      const atual = id ? CATS.find((c) => c.id === id) : null;
      let ico = atual ? atual.ico : "star", cor = atual ? atual.color : CORES_CAT[CATS.length % CORES_CAT.length];
      const usos = atual ? state.gastos.filter((g) => g.cat === id).length + state.fixos.filter((f) => f.cat === id).length + state.apagar.filter((b) => b.cat === id).length : 0;
      dlgC.innerHTML = `<form class="sheet-body" novalidate>
        <header class="sheet-head"><h2>${atual ? "Editar categoria" : "Nova categoria"}</h2>
          <button type="button" class="icon-btn" data-close aria-label="Fechar"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button></header>
        <div class="cat-preview"><span class="cat-ico" id="cp-ico"></span><b id="cp-nome"></b></div>
        <label class="field"><span>Nome</span><input name="nome" maxlength="24" placeholder="Ex.: Mercado, Academia, Pet" value="${atual ? esc(atual.label) : ""}" required /></label>
        <fieldset class="field"><legend>Ícone</legend><div class="chips ico-grid">${ICONES.map((i) => `<button type="button" class="chip ico-chip" data-i="${i}" aria-label="${i}">${ic(i, 20)}</button>`).join("")}</div></fieldset>
        <fieldset class="field"><legend>Cor</legend><div class="cores">${CORES_CAT.map((c) => `<button type="button" class="cor" data-cor="${c}" style="--cor:${c}" aria-label="Cor ${c}"></button>`).join("")}</div></fieldset>
        <p class="form-error" role="alert" hidden></p>
        <button class="btn btn-primary" type="submit">${atual ? "Salvar categoria" : "Criar categoria"}</button>
        ${atual && id !== "outros" ? `<button class="btn btn-ghost-danger" type="button" data-excluir style="width:100%;margin-top:8px">Excluir categoria</button>
          ${usos ? `<p class="hint" style="text-align:center">${plural(usos, "lançamento vai", "lançamentos vão")} para “${esc(catById("outros").label)}”.</p>` : ""}` : ""}
      </form>`;
      const f = dlgC.querySelector("form"), erro = f.querySelector(".form-error");
      const pinta = () => {
        f.querySelectorAll("[data-i]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.i === ico)));
        f.querySelectorAll("[data-cor]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.cor === cor)));
        const p = f.querySelector("#cp-ico"); p.style.setProperty("--cor", cor); p.innerHTML = ic(ico, 20);
        f.querySelector("#cp-nome").textContent = f.nome.value.trim() || "Nova categoria";
      };
      f.addEventListener("click", (e) => {
        const bi = e.target.closest("[data-i]"), bc = e.target.closest("[data-cor]");
        if (bi) { ico = bi.dataset.i; Sfx.play("tap"); pinta(); }
        if (bc) { cor = bc.dataset.cor; Sfx.play("tap"); pinta(); }
      });
      f.nome.addEventListener("input", pinta);
      f.addEventListener("submit", (e) => {
        e.preventDefault();
        const nome = f.nome.value.trim();
        const repetida = CATS.find((c) => c.id !== id && c.label.toLowerCase() === nome.toLowerCase());
        if (!nome || repetida) { erro.textContent = nome ? "Já existe uma categoria com esse nome." : "Dê um nome para a categoria."; erro.hidden = false; Sfx.play("erro"); return; }
        let cat = atual;
        if (cat) Object.assign(cat, { label: nome, ico, color: cor });
        else { cat = { id: "c" + uid(), label: nome, ico, color: cor }; const o = CATS.findIndex((c) => c.id === "outros"); CATS.splice(o < 0 ? CATS.length : o, 0, cat); }
        state.categorias = CATS; save(); Sfx.play("pop"); dlgC.close();
        toast(atual ? "Categoria salva" : `Categoria “${nome}” criada`);
        if (depois) depois(cat); render();
      });
      const del = f.querySelector("[data-excluir]");
      if (del) del.onclick = () => {
        if (!confirm(`Excluir a categoria "${atual.label}"?`)) return;
        for (const lista of [state.gastos, state.fixos, state.apagar]) for (const x of lista) if (x.cat === id) x.cat = "outros";
        CATS.splice(CATS.indexOf(atual), 1); state.categorias = CATS; save(); Sfx.play("pop"); dlgC.close(); toast("Categoria excluída");
        if (depois) depois(catById("outros")); render();
      };
      pinta(); dlgC.showModal();
    }
    return { editar };
  })();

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
            <label class="field"><span>Parcelas já pagas antes do plano</span>
              <input name="notebookAntes" type="number" min="0" max="60" value="${s.notebookAntes}" /></label>
            <label class="field"><span>1ª parcela do notebook no plano</span>
              <select name="nbInicio"><option value="0" ${s.nbInicio === 0 ? "selected" : ""}>Dezembro/2026</option><option value="1" ${s.nbInicio === 1 ? "selected" : ""}>Janeiro/2027</option></select></label>
            ${money("matricula", "Matrícula da faculdade")}
            <label class="field"><span>Começar a reserva em</span>
              <select name="reservaInicio">${PER.map((p, k) => `<option value="${k}" ${s.reservaInicio === k ? "selected" : ""}>${nomeMesAno(k)}</option>`).join("")}</select></label>
          </div>
          <fieldset class="field"><legend>Meses da matrícula</legend>
            <div class="chips">${MES_CURTO.map((n, k) => `<button type="button" class="chip" data-mm="${k}" aria-pressed="${s.matriculaMeses.includes(k)}">${n}</button>`).join("")}</div>
            <p class="hint">Todo mês você guarda 1/6 da matrícula na reserva, e ela paga a matrícula quando vencer.</p>
          </fieldset>
          <div class="card-head" style="margin-top:8px"><h2>Meta da moto</h2></div>
          <div class="settings-grid">
            ${money("meta", "Valor da entrada")}
            ${money("motoMes", "Guardar por mês")}
            <label class="field"><span>Começar a guardar em</span>
              <select name="motoInicio">${PER.map((p, k) => `<option value="${k}" ${s.motoInicio === k ? "selected" : ""}>${nomeMesAno(k)}</option>`).join("")}</select></label>
            ${money("inicial", "Já guardado antes de dezembro/2026")}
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
          <div class="card-head"><h2>Categorias</h2><button class="btn btn-sm" type="button" id="cat-nova">${ic("plus", 14)} Nova</button></div>
          <p class="muted" style="margin-top:-6px">Toque numa categoria para mudar o nome, o ícone ou a cor.</p>
          <ul class="cat-lista">${CATS.map((c) => {
            const n = state.gastos.filter((g) => g.cat === c.id).length + state.fixos.filter((f) => f.cat === c.id).length;
            return `<li><button type="button" class="cat-item" data-cat-edit="${esc(c.id)}"><span class="cat-ico" style="--cor:${c.color}">${ic(c.ico)}</span>
              <span class="info"><b>${esc(c.label)}</b><small>${n ? plural(n, "lançamento", "lançamentos") : "sem lançamentos"}</small></span>
              <svg class="ic" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="m9 6 6 6-6 6"/></svg></button></li>`;
          }).join("")}</ul>
        </section>

        <section class="card">
          <div class="card-head"><h2>Assistente de IA</h2><span class="tag" id="ia-status">verificando…</span></div>
          <p class="muted" style="margin-top:-6px">Analisa seus gastos, responde dúvidas e lê imagens (prints do banco, comprovantes). Precisa de internet.</p>
          <label class="field"><span>Código de acesso</span><input id="ia-token" type="password" autocomplete="off" value="${esc(state.prefs.iaToken)}" placeholder="O mesmo CONTAI_TOKEN do Vercel" /></label>
          <div class="actions"><button class="btn btn-sm" type="button" id="ia-salvar">Salvar código</button><a class="btn btn-sm btn-in" href="#assistente">Abrir assistente</a></div>
        </section>

        <section class="card">
          <div class="card-head"><h2>Sons e animações</h2></div>
          <label class="switch-row"><span><b>Efeitos sonoros</b><small class="muted">Moedinha ao guardar, som de conquista ao bater metas. No iPhone, o modo silencioso desliga os sons.</small></span>
            <input type="checkbox" class="switch" id="som" ${state.prefs.som ? "checked" : ""} /></label>
          <div class="actions" style="margin-top:10px"><button class="btn btn-sm" type="button" id="som-teste">Testar som</button></div>
        </section>

        <section class="card">
          <div class="card-head"><h2>Lembretes</h2></div>
          <p class="muted" style="margin-top:-6px">O app avisa no Painel quando algo vence. Para receber o alerta no celular mesmo com o app fechado, adicione os lembretes ao calendário: dia de guardar o dinheiro da moto, parcelas do notebook, matrícula e fechamento do mês.</p>
          <div class="actions"><button class="btn btn-sm" type="button" id="ics">${ic("calendar", 16)} Adicionar ao calendário</button></div>
          <p class="hint">No iPhone, abra pelo Safari e toque em “Adicionar tudo”. Se mudar os dias acima, gere de novo.</p>
        </section>

        <section class="card">
          <div class="card-head"><h2>Seus dados</h2></div>
          <p class="muted" style="margin-top:-6px">Tudo fica salvo só neste aparelho. Faça um backup de vez em quando para não perder nada.</p>
          <div class="actions">
            <button class="btn btn-sm" type="button" id="exp">Exportar backup</button>
            <label class="btn btn-sm" style="cursor:pointer">Importar backup<input type="file" accept="application/json,.json" id="imp" hidden /></label>
            <button class="btn btn-sm btn-ghost-danger" type="button" id="reset">Apagar tudo</button>
          </div>
        </section>
      </div>`;

    view.querySelector("#cat-nova").onclick = () => Categorias.editar(null, renderAjustes);
    view.querySelectorAll("[data-cat-edit]").forEach((b) => b.addEventListener("click", () => Categorias.editar(b.dataset.catEdit, renderAjustes)));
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
      next.notebookTotal = tot; next.notebookAntes = antes; next.nbInicio = fd.get("nbInicio") === "0" ? 0 : 1;
      next.motoInicio = Math.min(N - 1, Math.max(0, Number(fd.get("motoInicio")) || 0));
      next.reservaInicio = Math.min(N - 1, Math.max(0, Number(fd.get("reservaInicio")) || 0));
      for (const k of ["diaSalario", "diaNotebook", "diaMatricula"]) {
        const v = Number(fd.get(k));
        if (!Number.isInteger(v) || v < 1 || v > 28) return fail("Os dias precisam ser de 1 a 28.");
        next[k] = v;
      }
      err.hidden = true;
      state.settings = next; save(); Sfx.play("tap"); toast("Ajustes salvos");
    });
    view.querySelector("#ia-salvar").addEventListener("click", () => { state.prefs.iaToken = view.querySelector("#ia-token").value.trim(); save(); Sfx.play("tap"); toast("Código salvo"); IA.status(true).then(pintaStatus); });
    const pintaStatus = (st) => { const el = view.querySelector("#ia-status"); if (!el) return; el.textContent = st.ok ? "ligado" : st.motivo; el.className = "tag " + (st.ok ? "done" : "bad"); };
    IA.status().then(pintaStatus);
    view.querySelector("#som").addEventListener("change", (e) => { state.prefs.som = e.target.checked; save(); if (e.target.checked) Sfx.play("coin"); });
    view.querySelector("#som-teste").addEventListener("click", () => { Sfx.play("success", true); confete(60); });
    view.querySelector("#ics").addEventListener("click", () => { baixar("lembretes-contai.ics", gerarICS(), "text/calendar;charset=utf-8"); toast("Lembretes gerados"); });
    view.querySelector("#exp").addEventListener("click", () => baixar(`contai-backup-${todayISO()}.json`, JSON.stringify(state, null, 2), "application/json"));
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
      state = sanitize(clone(DEFAULTS)); save(); renderAjustes(); toast("Dados apagados");
    });
  }

  /* ---------- Lançar gasto / renda extra ---------- */
  const dlg = document.getElementById("gasto-dialog");
  const gForm = document.getElementById("gasto-form");
  const chips = document.getElementById("cat-chips");
  let tipo = "gasto", catSel = "transporte", destino = "moto", origem = "freela";
  dlg.querySelector("#origem-chips").innerHTML = ORIGENS.map((o) => `<button type="button" class="chip" data-origem="${o.id}" aria-pressed="false">${o.label}</button>`).join("");
  dlg.querySelectorAll("[data-origem]").forEach((b) => b.addEventListener("click", () => {
    const antiga = origemLabel(origem);
    origem = b.dataset.origem; press("origem", origem);
    // preenche a descrição se estiver vazia ou com o nome do tipo anterior
    if (origem !== "freela" && origem !== "outro" && (!gForm.desc.value.trim() || gForm.desc.value === antiga)) gForm.desc.value = origemLabel(origem);
    if (origem === "freela" && gForm.desc.value === antiga) gForm.desc.value = "";
  }));
  const montaChips = () => {
    chips.innerHTML = CATS.map((c) => `<button type="button" class="chip cat-chip" data-cat="${esc(c.id)}" aria-pressed="false"><span class="chip-ico" style="--cor:${c.color}">${ic(c.ico, 14)}</span>${esc(c.label)}</button>`).join("")
      + `<button type="button" class="chip chip-nova" data-nova-cat>${ic("plus", 14)} Nova</button>`;
    press("cat", catSel);
  };
  const press = (key, val) => dlg.querySelectorAll(`[data-${key}]`).forEach((x) =>
    x.setAttribute(key === "tipo" ? "aria-selected" : "aria-pressed", String(x.dataset[key] === val)));
  function setTipo(t) {
    tipo = t;
    press("tipo", t);
    const T = { gasto: ["Novo gasto", "Ex.: Passagem do ônibus", "Salvar gasto", "Data"],
      renda: ["Nova entrada", "Ex.: 13º salário, link na bio da pousada", "Salvar entrada", "Data"],
      apagar: ["Conta a pagar", "Ex.: Fatura do cartão, Claude Pro", "Salvar conta a pagar", "Vencimento"] }[t];
    dlg.querySelector("#dlg-title").textContent = T[0];
    gForm.desc.placeholder = T[1];
    dlg.querySelector("#dlg-submit").textContent = T[2];
    dlg.querySelector("#data-label").textContent = T[3];
    dlg.querySelector("#cat-field").hidden = t === "renda";
    dlg.querySelector("#destino-field").hidden = t !== "renda";
    dlg.querySelector("#origem-field").hidden = t !== "renda";
    dlg.querySelector("#rec-field").hidden = t !== "apagar";
    dlg.querySelector("#antes-field").hidden = t !== "gasto";
    if (t === "apagar" && catSel === catValida("transporte")) { catSel = catValida("contas"); press("cat", catSel); }
    if (t !== "apagar" && catSel === "contas") { catSel = catValida("transporte"); press("cat", catSel); }
  }
  chips.addEventListener("click", (e) => {
    if (e.target.closest("[data-nova-cat]")) { Categorias.editar(null, (c) => { catSel = c.id; montaChips(); }); return; }
    const b = e.target.closest("[data-cat]"); if (!b) return;
    catSel = b.dataset.cat; press("cat", catSel);
  });
  dlg.querySelectorAll("[data-tipo]").forEach((b) => b.addEventListener("click", () => setTipo(b.dataset.tipo)));
  dlg.querySelectorAll("[data-destino]").forEach((b) => b.addEventListener("click", () => { destino = b.dataset.destino; press("destino", destino); }));
  function openDialog(t = "gasto", op = {}) {
    gForm.reset();
    gForm.data.value = todayISO();
    catSel = catValida("transporte"); destino = op.destino || "moto"; origem = op.origem || "freela";
    montaChips(); press("cat", catSel); press("destino", destino); press("origem", origem);
    const sel = gForm.conta, campo = document.getElementById("conta-field");
    campo.hidden = !state.contas.length;
    sel.innerHTML = state.contas.map((c) => `<option value="${esc(c.id)}">${esc(c.nome)} · ${brl(c.saldo)}</option>`).join("")
      + `<option value="">Não mexer no saldo</option>`;
    if (op.contaId) sel.value = op.contaId;
    setTipo(t);
    document.getElementById("gasto-error").hidden = true;
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
    Sfx.play("whoosh");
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
    if (!Number.isFinite(valor) || valor <= 0) { Sfx.play("erro"); return fail("Digite um valor maior que zero.", gForm.valor); }
    if (!desc) return fail("Escreva uma descrição curta.", gForm.desc);
    if (!isISO(data)) return fail("Escolha a data.");
    const contaId = gForm.conta && gForm.conta.value ? gForm.conta.value : null;
    if (tipo === "apagar") {
      state.apagar.push({ id: uid(), desc, valor, venc: data, cat: catSel, recorrente: gForm.recorrente.checked, ...(contaId ? { contaId } : {}) });
      save(); dlg.close(); Sfx.play("pop");
      toast(`${desc} anotada para ${fmtDate(data)}`);
      if (indiceDaData(data) >= 0) filtroMes = String(indiceDaData(data));
      aba = "apagar"; render(); return;
    }
    const antes = totalGuardado();
    const extra = contaId ? { contaId } : {};
    if (tipo === "gasto") state.gastos.push({ id: uid(), data, desc, cat: catSel, valor, ...extra, ...(gForm.semMes.checked ? { semMes: true } : {}) });
    else state.rendas.push({ id: uid(), data, desc, valor, destino, origem, ...extra });
    if (contaId) moverSaldo(contaId, tipo === "gasto" ? -valor : valor);
    save(); dlg.close();
    if (tipo === "gasto") { Sfx.play("pop"); toast(`Gasto de ${brl(valor)} anotado`); }
    else if (destino === "moto") setTimeout(() => celebrarGuardado(antes, valor, true), 60);
    else if (destino === "reserva") { Sfx.play("coin"); toast(contaId ? `+${brl(valor)} guardados em ${contaById(contaId).nome}` : `+${brl(valor)} guardados`); }
    else { Sfx.play("coin"); toast(sorteia([`+${brl(valor)} no bolso!`, `Entrou ${brl(valor)}`, `Mandou bem! +${brl(valor)}`])); }
    if (indiceDaData(data) >= 0) filtroMes = String(indiceDaData(data));
    aba = "tudo";
    render();
  });
  document.getElementById("fab").addEventListener("click", () => openDialog(location.hash === "#gastos" && aba === "rendas" ? "renda" : location.hash === "#gastos" && aba === "apagar" ? "apagar" : "gasto"));

  /* ---------- Diálogo de conta ---------- */
  const cDlg = document.getElementById("conta-dialog");
  const cForm = document.getElementById("conta-form");
  let contaEditando = null, icoSel = "bank";
  cForm.querySelector("#ico-chips").classList.add("ico-grid");
  cForm.querySelector("#ico-chips").innerHTML = ICONES_CONTA.map((i) => `<button type="button" class="chip ico-chip" data-ico="${i}" aria-pressed="false" aria-label="${i}">${ic(i, 20)}</button>`).join("");
  const marcaIco = () => cForm.querySelectorAll("[data-ico]").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.ico === icoSel)));
  cForm.querySelector("#ico-chips").addEventListener("click", (e) => { const b = e.target.closest("[data-ico]"); if (!b) return; icoSel = b.dataset.ico; marcaIco(); Sfx.play("tap"); });
  function openConta(id) {
    const c = id ? contaById(id) : null;
    contaEditando = c ? c.id : null;
    cForm.reset();
    cForm.nome.value = c ? c.nome : "";
    cForm.saldo.value = c ? moneyStr(c.saldo) : "";
    icoSel = c ? c.ico : "bank"; marcaIco();
    cDlg.querySelector("#conta-title").textContent = c ? "Editar conta" : "Nova conta";
    cDlg.querySelector("#conta-del").hidden = !c;
    const colocar = cDlg.querySelector("#conta-colocar");
    colocar.hidden = !c;
    colocar.onclick = () => { cDlg.close(); openDialog("renda", { destino: "livre", origem: "outro", contaId: c.id }); };
    cDlg.querySelector("#conta-hint").textContent = c ? `Atualizado ${haQuanto(c.atualizado)}. Ajuste o saldo para ficar igual ao do app do banco.` : "Coloque o saldo que aparece hoje no app do banco ou o dinheiro que tem na carteira.";
    document.getElementById("conta-error").hidden = true;
    cDlg.querySelector("#conta-ler").onclick = async () => {
      const itens = await Importar.lerSo(cDlg.querySelector("#conta-ler"), "Print do app do banco com o saldo");
      if (!itens) return;
      const sal = itens.find((x) => x.tipo === "saldo") || itens.slice().sort((a, b) => b.valor - a.valor)[0];
      if (!sal) { toast("Não achei um saldo nessa imagem"); Sfx.play("erro"); return; }
      cForm.saldo.value = moneyStr(sal.valor);
      if (!cForm.nome.value.trim() && sal.descricao) cForm.nome.value = sal.descricao.slice(0, 30);
      Sfx.play("coin"); toast(`Saldo lido: ${brl(sal.valor)}`);
    };
    cDlg.showModal ? cDlg.showModal() : cDlg.setAttribute("open", "");
    Sfx.play("whoosh");
    setTimeout(() => (c ? cForm.saldo : cForm.nome).focus(), 50);
  }
  cDlg.querySelector("[data-close]").addEventListener("click", () => cDlg.close());
  cDlg.addEventListener("click", (e) => { if (e.target === cDlg) cDlg.close(); });
  cForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const err = document.getElementById("conta-error");
    const nome = cForm.nome.value.trim();
    const saldo = parseMoney(cForm.saldo.value);
    if (!nome) { err.textContent = "Dê um nome para a conta (ex.: Nubank)."; err.hidden = false; Sfx.play("erro"); return; }
    if (!Number.isFinite(saldo)) { err.textContent = "Digite o saldo (pode ser 0 ou negativo, ex.: -50)."; err.hidden = false; Sfx.play("erro"); return; }
    const c = contaEditando ? contaById(contaEditando) : null;
    if (c) Object.assign(c, { nome, saldo, ico: icoSel, atualizado: todayISO() });
    else state.contas.push({ id: uid(), nome, saldo, ico: icoSel, atualizado: todayISO() });
    save(); cDlg.close(); Sfx.play("coin"); toast(c ? "Saldo atualizado" : `${nome} adicionada`); render();
  });
  cDlg.querySelector("#conta-del").addEventListener("click", () => {
    const c = contaById(contaEditando); if (!c) return;
    if (!confirm(`Remover a conta "${c.nome}"? Os lançamentos continuam salvos.`)) return;
    state.contas = state.contas.filter((x) => x.id !== c.id);
    save(); cDlg.close(); Sfx.play("pop"); toast("Conta removida"); render();
  });

  /* ---------- Exportar imagem (resumo do mês em PNG) ---------- */
  const logoImg = new Image(); logoImg.src = "/icons/icon-192.png";
  async function exportarImagem(k, botao) {
    if (botao) { botao.disabled = true; botao.dataset.txt = botao.textContent; botao.textContent = "Gerando…"; }
    try {
      try { await Promise.all(["400 40px 'Instrument Serif'", "500 20px 'Geist'", "500 20px 'Geist Mono'"].map((f) => document.fonts.load(f))); } catch { /* usa fonte do sistema */ }
      const cv = desenharResumo(k);
      const blob = await new Promise((res) => cv.toBlob(res, "image/png"));
      const nome = `contai-${monthPrefix(k)}.png`;
      const file = new File([blob], nome, { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file], title: `ContAi · ${nomeMesAno(k)}` }); Sfx.play("coin"); return; }
        catch (e) { if (e && e.name === "AbortError") return; }
      }
      baixar(nome, blob, "image/png"); Sfx.play("coin"); toast("Imagem salva");
    } catch { Sfx.play("erro"); toast("Não consegui gerar a imagem"); }
    finally { if (botao) { botao.disabled = false; botao.textContent = botao.dataset.txt; } }
  }
  function desenharResumo(k) {
    const W = 1080, H = 1350, cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    const g = cv.getContext("2d");
    const F = { d: "'Instrument Serif', Georgia, serif", b: "'Geist', system-ui, sans-serif", m: "'Geist Mono', ui-monospace, monospace" };
    const C = { bg: "#0F0F0E", card: "#181816", line: "#2B2A27", txt: "#F2EDE4", mut: "#8F8A80", acc: "#FF6B2C", coral: "#D8D1C4", teal: "#7FB8A4", amber: "#E9A23B", neg: "#F2555A" };
    const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    const card = (x, y, w, h) => { rr(x, y, w, h, 28); g.fillStyle = C.card; g.fill(); g.strokeStyle = C.line; g.lineWidth = 2; g.stroke(); };
    const text = (t, x, y, font, cor, al = "left") => { g.font = font; g.fillStyle = cor; g.textAlign = al; g.fillText(t, x, y); };
    const corta = (t, max, font) => { g.font = font; if (g.measureText(t).width <= max) return t; while (t.length && g.measureText(t + "…").width > max) t = t.slice(0, -1); return t + "…"; };

    const plan = buildPlan(state.settings), r = resumoMes(plan, k);
    const entrou = r.rendaLivre + r.rendaMoto;
    // Fundo com brilho
    g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
    const grad = g.createRadialGradient(W, 0, 0, W, 0, 700); grad.addColorStop(0, "rgba(198,243,107,.14)"); grad.addColorStop(1, "rgba(198,243,107,0)");
    g.fillStyle = grad; g.fillRect(0, 0, W, H);
    // Cabeçalho
    if (logoImg.complete && logoImg.naturalWidth) g.drawImage(logoImg, 72, 72, 64, 64);
    else { rr(72, 72, 64, 64, 18); g.fillStyle = C.acc; g.fill(); text("C", 104, 117, `800 38px ${F.d}`, "#1A0D05", "center"); }
    text("Cont", 152, 118, `400 52px ${F.d}`, C.txt); const wc = g.measureText("Cont").width;
    text("Ai", 152 + wc, 118, `italic 400 52px ${F.d}`, C.acc);
    text(`RESUMO DE ${nomeMesAno(k).toUpperCase()}`, 72, 210, `600 24px ${F.m}`, C.mut);
    text(r.disponivel >= 0 ? "Mês dentro do plano" : "Mês acima do plano", 72, 272, `400 64px ${F.d}`, r.disponivel >= 0 ? C.acc : C.neg);
    // Três números
    const boxes = [["ENTROU", `+${brl(entrou)}`, C.acc], ["SAIU", `−${brl(r.gastoTotal)}`, C.coral], [r.disponivel >= 0 ? "SOBROU" : "FALTOU", brl(Math.abs(r.disponivel)), r.disponivel >= 0 ? C.txt : C.neg]];
    const bw = (W - 144 - 32) / 3;
    boxes.forEach(([l, v, cor], j) => {
      const x = 72 + j * (bw + 16); card(x, 310, bw, 150);
      text(l, x + 28, 362, `600 20px ${F.m}`, C.mut);
      let size = 52; g.font = `400 ${size}px ${F.d}`; while (g.measureText(v).width > bw - 56 && size > 26) { size -= 2; g.font = `400 ${size}px ${F.d}`; }
      text(v, x + 28, 428, `400 ${size}px ${F.d}`, cor);
    });
    // Categorias
    card(72, 490, W - 144, 360);
    text("Gastos por categoria", 104, 550, `400 36px ${F.d}`, C.txt);
    const cats = CATS.map((c) => ({ ...c, v: soma(gastosDoMes(k).filter((x) => x.cat === c.id)) + soma(state.fixos.filter((f) => f.cat === c.id)) }))
      .filter((c) => c.v).sort((a, b) => b.v - a.v).slice(0, 5);
    const maxV = Math.max(1, ...cats.map((c) => c.v));
    if (!cats.length) text("Nenhum gasto neste mês.", 104, 620, `500 26px ${F.b}`, C.mut);
    cats.forEach((c, j) => {
      const y = 600 + j * 50;
      text(c.label, 104, y + 8, `500 24px ${F.b}`, C.txt);
      rr(380, y - 12, 440, 22, 11); g.fillStyle = "#22211E"; g.fill();
      rr(380, y - 12, Math.max(22, 440 * (c.v / maxV)), 22, 11); g.fillStyle = c.color; g.fill();
      text(brl(c.v), W - 104, y + 8, `600 24px ${F.m}`, C.txt, "right");
    });
    // Lançamentos
    card(72, 880, W - 144, 250);
    text("Lançamentos do mês", 104, 940, `400 36px ${F.d}`, C.txt);
    const its = itensExtrato(gastosDoMes(k), rendasDoMes(k)).slice(0, 4);
    if (!its.length) text("Nada lançado ainda.", 104, 1000, `500 26px ${F.b}`, C.mut);
    its.forEach((it, j) => {
      const y = 990 + j * 38;
      text(`${fmtDate(it.data)}`, 104, y, `500 22px ${F.m}`, C.mut);
      text(corta(it.desc, 480, `500 24px ${F.b}`), 230, y, `500 24px ${F.b}`, C.txt);
      text(`${it.tipo === "renda" ? "+" : "−"}${brl(it.valor)}`, W - 104, y, `600 24px ${F.m}`, it.tipo === "renda" ? C.acc : C.coral, "right");
    });
    // Meta da moto + saldo
    const guard = totalGuardado(), meta = state.settings.meta, pct = meta ? Math.min(1, guard / meta) : 0;
    text(`Entrada da ${nomeMoto()}`, 72, 1194, `400 34px ${F.d}`, C.txt);
    text(`${brl(guard)} de ${brl(meta)} · ${Math.round(pct * 100)}%`, W - 72, 1192, `600 24px ${F.m}`, C.acc, "right");
    rr(72, 1212, W - 144, 26, 13); g.fillStyle = "#22211E"; g.fill();
    rr(72, 1212, Math.max(26, (W - 144) * pct), 26, 13); g.fillStyle = C.acc; g.fill();
    if (state.contas.length) text(`Saldo nas contas: ${brl(saldoTotal())}`, 72, 1290, `500 24px ${F.b}`, C.mut);
    text("feito com ContAi", W - 72, 1290, `500 22px ${F.b}`, C.mut, "right");
    return cv;
  }

  /* ---------- Incentivo ---------- */
  const sorteia = (arr) => arr[Math.floor(Math.random() * arr.length)];
  function sequenciaGuardando() {
    let n = 0;
    const fim = isPreYear() ? -1 : currentMonthIndex();
    for (let i = fim; i >= 0; i--) {
      if (realMoto(i) != null) n++;
      else if (i === fim) continue; // o mês atual ainda pode ser guardado
      else break;
    }
    return n;
  }
  let incentivoIdx = null;
  function mensagensIncentivo({ guardado, faltam, idxMeta, sem, nb, adiantou }) {
    const s = state.settings, moto = nomeMoto(), pct = s.meta ? guardado / s.meta : 0;
    const meses = s.motoMes ? Math.ceil(faltam / s.motoMes) : 0;
    const seq = sequenciaGuardando();
    const out = [];
    if (faltam <= 0) out.push({ k: "Conquista", t: "Meta batida!", m: `A entrada da ${moto} está pronta. Agora é escolher a moto com calma e conferir a documentação.` });
    if (seq >= 2) out.push({ k: "Sequência", t: `${seq} meses seguidos guardando`, m: "Constância vence tudo. Não quebra a sequência!" });
    if (pct >= 0.75 && faltam > 0) out.push({ k: "Meta", t: "Reta final!", m: `Faltam só ${brl(faltam)}. A ${moto} já está quase na garagem.` });
    else if (pct >= 0.5 && faltam > 0) out.push({ k: "Meta", t: "Mais da metade!", m: `Você já passou dos 50%. Faltam ${brl(faltam)} para a entrada.` });
    else if (pct >= 0.25 && faltam > 0) out.push({ k: "Meta", t: "Um quarto do caminho", m: "O começo é a parte mais difícil, e você já passou por ela." });
    if (adiantou) out.push({ k: "Renda extra", t: "Freela vale ouro", m: `Seus trabalhos extras adiantaram a moto em ${plural(adiantou, "mês", "meses")}. Cada cliente novo conta!` });
    if (faltam > 0 && meses > 0) out.push({ k: "Meta", t: `${plural(meses, "mês", "meses")} para a ${moto}`, m: `Guardando ${brl(s.motoMes)} por mês, a entrada fica pronta em ${nomeMeta(idxMeta).toLowerCase()}.` });
    if (sem.limite > 0 && sem.resta >= 0 && sem.gasto > 0) out.push({ k: "Semana", t: "Semana sob controle", m: `Ainda dá para gastar ${brl(sem.resta)} até domingo sem sair do plano.` });
    if (sem.resta < 0) out.push({ k: "Semana", t: "Semana apertada", m: "Passou um pouco do limite. Segurar os gastos nos próximos dias já resolve." });
    if (nb.quitado) out.push({ k: "Notebook", t: "Notebook quitado!", m: `São ${brl(s.notebook)} a mais livres todo mês. Que tal mandar parte para a moto?` });
    else if (nb.total && nb.pagas / nb.total >= 0.5) out.push({ k: "Notebook", t: `Notebook: ${nb.pagas}/${nb.total}`, m: "Mais da metade paga. Logo essa parcela vira dinheiro livre." });
    if (isPreYear()) out.push({ k: "Começo", t: "Começa em dezembro", m: `O plano já começa em dezembro: separe os primeiros ${brl(s.motoMes)} e toque em Guardei.` });
    out.push(sorteia([
      { k: "Lembrete", t: "Um mês de cada vez", m: "Disciplina hoje, moto na garagem amanhã." },
      { k: "Dica", t: "Dica do dia", m: "Antes de comprar algo, espere 24h. Se ainda quiser, compre sem culpa." },
      { k: "Foco", t: "Foco no objetivo", m: `Cada ${brl(50)} não gasto é um passo a mais até a ${moto}.` },
    ]));
    return out;
  }
  function incentivoCard(ctx) {
    const lista = mensagensIncentivo(ctx);
    if (incentivoIdx == null) incentivoIdx = new Date().getDate() % lista.length;
    const m = lista[incentivoIdx % lista.length];
    return `<section class="incentivo" aria-live="polite">
      <span class="inc-kicker">${esc(m.k || "Para você")}</span>
      <div class="inc-txt"><b>${esc(m.t)}</b><span>${esc(m.m)}</span></div>
      ${lista.length > 1 ? `<button class="icon-btn inc-next" type="button" aria-label="Outra mensagem" onclick="this.dispatchEvent(new CustomEvent('proxima', { bubbles: true }))">${ic("refresh")}</button>` : ""}
    </section>`;
  }
  view.addEventListener("proxima", () => {
    incentivoIdx = (incentivoIdx ?? 0) + 1; Sfx.play("tap");
    const ctxEl = view.querySelector(".incentivo"); if (!ctxEl) return;
    renderPainel();
  });

  /* ---------- Guardar o que sobrou ---------- */
  const Sobra = (() => {
    const d = document.createElement("dialog");
    d.className = "sheet"; d.id = "sobra-dialog";
    document.body.append(d);
    d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
    function abrir(k) {
      const plan = buildPlan(state.settings), r = resumoMes(plan, k);
      const valor = Math.floor(r.disponivel * 100) / 100;
      if (!(valor >= 1)) { Sfx.play("erro"); toast(`Não sobrou dinheiro em ${nomeMes(k).toLowerCase()}`); return; }
      const destinoPadrao = state.contas.find((c) => c.ico === "moto" || c.ico === "piggy");
      const opts = (sel) => state.contas.map((c) => `<option value="${esc(c.id)}" ${sel === c.id ? "selected" : ""}>${esc(c.nome)} · ${brl(c.saldo)}</option>`).join("");
      d.innerHTML = `<form method="dialog" class="sheet-body" novalidate>
        <header class="sheet-head"><h2>Guardar o que sobrou</h2>
          <button type="button" class="icon-btn" data-x aria-label="Fechar">${ic("plus", 18).replace("<svg", '<svg style="transform:rotate(45deg)"')}</button></header>
        <p class="sobra-lead">Sobrou <b>${brl(valor)}</b> em ${nomeMesAno(k).toLowerCase()}. Mande para a ${esc(nomeMoto())} e esse valor sai do disponível do mês.</p>
        <label class="field"><span>Quanto guardar</span>
          <div class="money-input"><span>R$</span><input name="v" inputmode="decimal" value="${moneyStr(valor)}" /></div>
          <div class="chips" style="margin-top:8px">${[0.5, 1].map((f) => `<button type="button" class="chip" data-f="${f}" aria-pressed="${f === 1}">${f === 1 ? "Tudo" : "Metade"}</button>`).join("")}</div>
        </label>
        ${state.contas.length ? `<div class="settings-grid">
          <label class="field"><span>Sai de</span><select name="de">${opts(state.contas[0].id)}</select></label>
          <label class="field"><span>Vai para</span><select name="para"><option value="">Mesma conta (só marcar)</option>${opts(destinoPadrao && destinoPadrao.id)}</select></label>
        </div>
        <p class="hint" style="margin:-6px 0 14px">Se escolher outra conta, o app move o saldo entre elas. Faça a transferência de verdade no app do banco também.</p>` : ""}
        <p class="form-error" data-err hidden></p>
        <button class="btn btn-primary" type="submit">Guardar para a moto</button>
      </form>`;
      const f = d.querySelector("form"), inp = f.v;
      d.querySelector("[data-x]").onclick = () => d.close();
      f.querySelectorAll("[data-f]").forEach((b) => b.addEventListener("click", () => {
        inp.value = moneyStr(Math.floor(valor * Number(b.dataset.f) * 100) / 100);
        f.querySelectorAll("[data-f]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      }));
      f.addEventListener("submit", (e) => {
        e.preventDefault();
        const v = parseMoney(inp.value), err = f.querySelector("[data-err]");
        if (!(v > 0)) { err.textContent = "Digite um valor maior que zero."; err.hidden = false; Sfx.play("erro"); return; }
        if (v > valor + 0.005) { err.textContent = `O máximo que sobrou é ${brl(valor)}.`; err.hidden = false; Sfx.play("erro"); return; }
        const antes = totalGuardado();
        setReal(k, { sobra: Math.round((sobraGuardada(k) + v) * 100) / 100 });
        const de = f.de && f.de.value, para = f.para && f.para.value;
        if (de && para && de !== para) { moverSaldo(de, -v); moverSaldo(para, v); }
        save(); d.close(); render();
        setTimeout(() => celebrarGuardado(antes, v), 60);
      });
      d.showModal ? d.showModal() : d.setAttribute("open", "");
      Sfx.play("whoosh");
    }
    return { abrir };
  })();

  /* ---------- Comemorações ---------- */
  function celebrarGuardado(antes, valor, freela = false) {
    const depois = totalGuardado(), meta = state.settings.meta;
    if (antes < meta && depois >= meta) {
      Sfx.play("success"); confete(160);
      toast(`Meta batida! Entrada da ${nomeMoto()} pronta!`);
      return;
    }
    const marcos = [0.75, 0.5, 0.25].find((m) => antes / meta < m && depois / meta >= m); // o maior marco cruzado
    Sfx.play("coin"); if (marcos) confete(90);
    if (marcos) toast(`${Math.round(marcos * 100)}% da meta! Continua assim!`);
    else toast(sorteia(freela
      ? [`+${brl(valor)} direto para a moto!`, `Mais ${brl(valor)} para a ${nomeMoto()}`]
      : [`Boa! ${brl(valor)} guardados`, `Mais ${brl(valor)} perto da ${nomeMoto()}`, `Disciplina é tudo! +${brl(valor)}`]));
  }
  function celebrarParcela(i) {
    const st = nbStatus(state.settings);
    if (st.quitado) { Sfx.play("success"); confete(140); toast("Notebook quitado! Parabéns!"); return; }
    Sfx.play("coin");
    toast(sorteia([`Parcela ${nbNumero(state.settings, i)}/${st.total} paga`, `Uma a menos! ${st.pagas}/${st.total} pagas`]));
  }

  /* ---------- Sons (sintetizados, sem arquivos) ---------- */
  const Sfx = (() => {
    let ac;
    const ctx = () => {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      if (!ac) ac = new C();
      if (ac.state === "suspended") ac.resume();
      return ac;
    };
    function tom(freq, ini, dur, tipo = "sine", vol = 0.15, ate) {
      const a = ctx(); if (!a) return;
      const t = a.currentTime + ini, o = a.createOscillator(), g = a.createGain();
      o.type = tipo; o.frequency.setValueAtTime(freq, t);
      if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.03);
    }
    const sons = {
      coin: () => { tom(988, 0, 0.09, "square", 0.06); tom(1319, 0.08, 0.32, "square", 0.06); },
      pop: () => tom(520, 0, 0.12, "sine", 0.14, 260),
      tap: () => tom(720, 0, 0.05, "sine", 0.05),
      whoosh: () => tom(260, 0, 0.16, "sine", 0.05, 820),
      erro: () => tom(240, 0, 0.22, "sawtooth", 0.05, 150),
      success: () => [523.25, 659.25, 783.99, 1046.5].forEach((f, k) => tom(f, k * 0.09, 0.42, "triangle", 0.11)),
    };
    const vib = { success: [30, 40, 30, 40, 60], coin: 18, erro: [40, 30, 40] };
    return {
      play(nome, forcar = false) {
        if (!forcar && !state.prefs.som) return;
        try { sons[nome] && sons[nome](); } catch { /* sem áudio */ }
        if (navigator.vibrate && vib[nome]) navigator.vibrate(vib[nome]);
      },
    };
  })();

  /* ---------- Animações ---------- */
  const semMovimento = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  function confete(qtd = 80) {
    if (semMovimento()) return;
    const cv = document.createElement("canvas");
    cv.className = "confete"; document.body.append(cv);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
    const g = cv.getContext("2d"); g.scale(dpr, dpr);
    const cores = ["#FF6B2C", "#E9A23B", "#7FB8A4", "#D8D1C4", "#8C9EFF", "#D98BB0"];
    const ps = Array.from({ length: qtd }, () => ({
      x: innerWidth / 2 + (Math.random() - 0.5) * 120, y: innerHeight * 0.35,
      vx: (Math.random() - 0.5) * 11, vy: -Math.random() * 11 - 4, r: Math.random() * 6 + 4,
      a: Math.random() * Math.PI, va: (Math.random() - 0.5) * 0.35, c: cores[(Math.random() * cores.length) | 0],
    }));
    const t0 = performance.now();
    (function frame(t) {
      const dt = t - t0;
      g.clearRect(0, 0, innerWidth, innerHeight);
      for (const p of ps) {
        p.vy += 0.32; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.a += p.va;
        g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.globalAlpha = Math.max(0, 1 - dt / 1800);
        g.fillStyle = p.c; g.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); g.restore();
      }
      if (dt < 1800) requestAnimationFrame(frame); else cv.remove();
    })(t0);
  }
  const ultimosValores = new Map();
  let ultimoAnel = null;
  function animarTela() {
    const mover = !semMovimento();
    // Números contando até o valor
    view.querySelectorAll("[data-count]").forEach((el, k) => {
      const alvo = Number(el.dataset.count);
      const chave = (location.hash || "#painel") + k;
      const de = ultimosValores.has(chave) ? ultimosValores.get(chave) : 0;
      ultimosValores.set(chave, alvo);
      if (!mover || de === alvo || !Number.isFinite(alvo)) return;
      const t0 = performance.now(), dur = 750;
      (function passo(t) {
        const f = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - f, 3);
        el.textContent = brl(Math.round((de + (alvo - de) * e) * 100) / 100);
        if (f < 1) requestAnimationFrame(passo); else el.textContent = brl(alvo);
      })(t0);
    });
    // Anel e barras crescendo
    requestAnimationFrame(() => requestAnimationFrame(() => {
      view.querySelectorAll("[data-off]").forEach((c) => { c.setAttribute("stroke-dashoffset", c.dataset.off); ultimoAnel = Number(c.dataset.off); });
      view.querySelectorAll("[data-w]").forEach((b) => { b.style.width = b.dataset.w + "%"; });
    }));
  }
  new MutationObserver(animarTela).observe(view, { childList: true });
  new MutationObserver((ms) => { if (ms.some((m) => m.target.id === "sim-out")) animarTela(); }).observe(view, { childList: true, subtree: true });

  /* ---------- IA (servidor do Vercel em /api/assistente) ---------- */
  const IA = (() => {
    let cache = null;
    async function status(forcar = false) {
      if (cache && !forcar) return cache;
      if (!navigator.onLine) return (cache = { ok: false, motivo: "sem internet" });
      try {
        const r = await fetch("/api/assistente", { cache: "no-store" });
        const d = await r.json();
        cache = !d.configurado ? { ok: false, motivo: "não configurado" }
          : d.precisaCodigo && !state.prefs.iaToken ? { ok: false, motivo: "falta o código" } : { ok: true, motivo: "ligado" };
      } catch { cache = { ok: false, motivo: "indisponível" }; }
      return cache;
    }
    async function chamar(corpo) {
      const r = await fetch("/api/assistente", {
        method: "POST", headers: { "content-type": "application/json", "x-contai-token": state.prefs.iaToken || "" },
        body: JSON.stringify({ hoje: todayISO(), ...corpo }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { if (r.status === 401 || r.status === 503) cache = null; throw new Error(d.erro || "O assistente não respondeu."); }
      return d;
    }
    return { status, chamar };
  })();

  /** Resumo das finanças para a IA (sem dados de identificação) */
  function contextoIA() {
    const s = state.settings, plan = buildPlan(s), now = currentMonthIndex(), r = resumoMes(plan, now);
    const nb = nbStatus(s), sem = semanaAtual(plan), idx = mesDaMeta(plan, true);
    const ult = (arr) => arr.slice().sort((a, b) => b.data.localeCompare(a.data)).slice(0, 60);
    return JSON.stringify({
      hoje: todayISO(), mesAtual: nomeMesAno(now),
      renda: { salario: s.salario }, contasFixasDoPlano: { notebook: s.notebook, matricula: s.matricula, mesesMatricula: s.matriculaMeses.map((m) => MESES[m]) },
      gastosFixos: state.fixos.map((f) => ({ nome: f.desc, valor: f.valor, categoria: catById(f.cat).label })),
      mesAtualResumo: { sobraPlanejada: r.m.sobra, gastoDiaADia: r.variaveis, fixos: r.fixos, rendaExtra: r.rendaLivre + r.rendaMoto, disponivel: r.disponivel },
      semana: { limite: Math.round(sem.limite), gasto: sem.gasto, resta: Math.round(sem.resta) },
      metaMoto: { moto: nomeMoto(), meta: s.meta, guardado: totalGuardado(), guardaPorMes: s.motoMes, previsao: nomeMeta(idx) },
      notebook: { pagas: nb.pagas, total: nb.total, falta: nb.falta },
      contas: state.contas.map((c) => ({ nome: c.nome, saldo: c.saldo })), saldoTotal: saldoTotal(),
      simulador: { moto: nomeMoto(), preco: state.sim.preco, juros: state.sim.juros, prazo: state.sim.prazo, parcela: Math.round(calcSim().parcela) },
      porMes: plan.map((m) => ({ mes: nomeMesAno(m.i), sobra: m.sobra, gastos: soma(gastosDoMes(m.i)), renda: soma(rendasDoMes(m.i)), guardouMoto: realMoto(m.i), sobraGuardada: sobraGuardada(m.i) })),
      ultimosGastos: ult(state.gastos).map((g) => ({ data: g.data, desc: g.desc, cat: catById(g.cat).label, valor: g.valor })),
      ultimasRendas: ult(state.rendas).map((x) => ({ data: x.data, desc: x.desc, valor: x.valor, destino: x.destino })),
      contasAPagar: state.apagar.map((b) => ({ desc: b.desc, valor: b.valor, vencimento: b.venc, paga: !!b.pagoEm, todoMes: b.recorrente })),
    });
  }

  /* ---------- Imagens: preparar, ler (IA ou OCR) ---------- */
  async function carregarImagem(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((ok, falha) => { const i = new Image(); i.onload = () => ok(i); i.onerror = falha; i.src = url; });
      return img;
    } finally { setTimeout(() => URL.revokeObjectURL(url), 2000); }
  }
  function redimensionar(img, max, cinza = false) {
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const cv = document.createElement("canvas");
    cv.width = Math.round(img.naturalWidth * k); cv.height = Math.round(img.naturalHeight * k);
    const g = cv.getContext("2d"); g.drawImage(img, 0, 0, cv.width, cv.height);
    if (cinza) { // melhora a leitura do OCR: tons de cinza com mais contraste
      const d = g.getImageData(0, 0, cv.width, cv.height), p = d.data;
      let soma2 = 0; for (let i = 0; i < p.length; i += 4) soma2 += 0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2];
      const escuro = soma2 / (p.length / 4) < 128; // tema escuro do banco: inverte
      for (let i = 0; i < p.length; i += 4) {
        let v = 0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2];
        if (escuro) v = 255 - v;
        v = Math.max(0, Math.min(255, (v - 128) * 1.5 + 128));
        p[i] = p[i + 1] = p[i + 2] = v;
      }
      g.putImageData(d, 0, 0);
    }
    return cv;
  }
  const OCR = {
    lib: "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js",
    worker: "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js",
    core: "https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.1",
    lang: "https://cdn.jsdelivr.net/npm/@tesseract.js-data/por@1.0.0/4.0.0_best_int",
  };
  async function lerComOCR(img, progresso) {
    if (!window.Tesseract) {
      await new Promise((ok, falha) => { const sc = document.createElement("script"); sc.src = OCR.lib; sc.onload = ok; sc.onerror = () => falha(new Error("Sem internet para baixar o leitor de imagens.")); document.head.append(sc); });
    }
    const w = await window.Tesseract.createWorker("por", 1, {
      workerPath: OCR.worker, corePath: OCR.core, langPath: OCR.lang,
      logger: (m) => { if (m.status === "recognizing text") progresso(0.3 + m.progress * 0.7); else if (m.progress) progresso(m.progress * 0.3); },
    });
    try { const { data } = await w.recognize(redimensionar(img, 1800, true)); return data.text || ""; }
    finally { w.terminate(); }
  }
  const MES_RE = { jan: 1, fev: 2, mar: 3, abr: 4, mai: 5, jun: 6, jul: 7, ago: 8, set: 9, out: 10, nov: 11, dez: 12 };
  function acharData(l) {
    const hoje = new Date();
    let m = l.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/);
    if (m) {
      let y = m[3] ? Number(m[3]) : hoje.getFullYear(); if (y < 100) y += 2000;
      const mm = Number(m[2]), dd = Number(m[1]);
      if (mm >= 1 && mm <= 12 && dd >= 1 && dd <= 31) return `${y}-${pad(mm)}-${pad(dd)}`;
    }
    m = l.toLowerCase().match(/\b(\d{1,2})\s*(?:de\s+)?(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[a-zç]*\.?(?:\s*(?:de\s+)?(\d{4}))?/);
    if (m) return `${m[3] || hoje.getFullYear()}-${pad(MES_RE[m[2]])}-${pad(Number(m[1]))}`;
    if (/\bhoje\b/i.test(l)) return todayISO();
    if (/\bontem\b/i.test(l)) { const d = new Date(); d.setDate(d.getDate() - 1); return toISO(d); }
    return null;
  }
  function adivinhaCat(t) {
    const propria = CATS.find((c) => !CATS_PADRAO.some((p) => p.id === c.id) && c.label.length > 2 && t.includes(c.label.toLowerCase()));
    if (propria) return propria.id;
    return catValida(adivinhaPadrao(t), "outros");
  }
  function adivinhaPadrao(t) {
    if (/ifood|99 ?food|restaurante|lanche|lanchonete|mercadinho|supermercado|\bmercado\b|atacad|atacarejo|hortifruti|padaria|a[cç]a[ií]|pizza|burger|hambur|\bbar\b|subway|salgad|dog[aã]o|espresso|expresso|cafeteria|food/.test(t)) return "alimentacao";
    if (/uber|\b99\b|[oô]nibus|passagem|gasolina|posto|combust|metr[oô]|estacion/.test(t)) return "transporte";
    if (/claro|vivo|\btim\b|\boi\b|internet|recarga|telefone/.test(t)) return "celular";
    if (/faculdade|mensalidade|matr[ií]cula|curso|livro|xerox/.test(t)) return "faculdade";
    if (/netflix|spotify|cinema|show|ingresso|jogo|steam|prime|disney/.test(t)) return "lazer";
    return "outros";
  }
  function interpretarTexto(txt) {
    const linhas = txt.replace(/R\s?S\s?\$|R\s?S(?=\s?\d)/g, "R$").split(/\n+/).map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean);
    const re = /([+\-−–]?)\s*(?:R\s?\$)?\s*(\d{1,3}(?:\.\d{3})*,\d{2}|\d+,\d{2})/g;
    const itens = []; let ultData = null;
    linhas.forEach((l, k) => {
      const d = acharData(l); if (d) ultData = d;
      let m; re.lastIndex = 0;
      while ((m = re.exec(l))) {
        const valor = parseMoney(m[2]); if (!(valor > 0)) continue;
        const limpa = (t) => t.replace(new RegExp(re.source, "g"), " ") // regex nova: não mexe no lastIndex do laço
          .replace(/R\s?\$|\b\d{1,2}\/\d{1,2}(\/\d{2,4})?\b|\d{2}:\d{2}/g, " ").replace(/[|•·*_=<>+−–]+|\s-\s|-$/g, " ").replace(/\s+/g, " ").trim();
        let desc = limpa(l);
        if (desc.replace(/[^a-zA-ZÀ-ú]/g, "").length < 3 && k > 0) desc = limpa(linhas[k - 1]);
        const low = (l + " " + desc).toLowerCase();
        const tipo = /saldo/.test(low) ? "saldo" : /caixinha|cofrinho|guardad|reserva|poupan/.test(low) ? "guardado"
          : (m[1] === "+" || /receb|entrada|dep[oó]sito|estorno|reembolso|sal[aá]rio/.test(low)) ? "renda" : "gasto";
        itens.push({ tipo, descricao: desc.slice(0, 60) || "Lançamento", valor, data: ultData, categoria: adivinhaCat(low) });
      }
    });
    const vistos = new Set();
    return itens.filter((i) => { const ch = i.tipo + i.valor + i.descricao; if (vistos.has(ch)) return false; vistos.add(ch); return true; }).slice(0, 30);
  }
  /** Lê uma imagem: tenta a IA; sem IA, usa OCR no aparelho */
  async function lerImagem(file, progresso, dica) {
    const img = await carregarImagem(file);
    const st = await IA.status();
    if (st.ok) {
      try {
        progresso(0.15, "Enviando para a IA…");
        const data = redimensionar(img, 1400).toDataURL("image/jpeg", 0.82).split(",")[1];
        progresso(0.45, "A IA está lendo a imagem…");
        const r = await IA.chamar({ modo: "imagem", imagem: { media_type: "image/jpeg", data }, dica });
        progresso(1);
        return { itens: r.itens || [], observacao: r.observacao || "", fonte: "IA" };
      } catch (e) { progresso(0.1, "IA indisponível, lendo no aparelho…"); }
    }
    progresso(0.05, "Lendo a imagem no aparelho…");
    const txt = await lerComOCR(img, (p) => progresso(p, "Lendo a imagem no aparelho…"));
    return { itens: interpretarTexto(txt), observacao: "", fonte: "OCR", texto: txt };
  }
  const escolherArquivo = (accept = "image/*") => new Promise((ok) => {
    const inp = Object.assign(document.createElement("input"), { type: "file", accept });
    inp.onchange = () => ok(inp.files[0] || null);
    inp.click();
  });

  /* ---------- Extrato do banco (OFX ou CSV) ---------- */
  async function lerTextoArquivo(file) {
    const buf = await file.arrayBuffer();
    let t = new TextDecoder("utf-8").decode(buf);
    if (t.includes("�")) t = new TextDecoder("iso-8859-1").decode(buf); // OFX antigos vêm em latin1
    return t;
  }
  const numBR = (v) => { // aceita -18.90, -18,90, 1.234,56, 1,234.56
    let t = String(v || "").trim().replace(/[R$\s]/g, "");
    if (/,\d{1,2}$/.test(t)) t = t.replace(/\./g, "").replace(",", ".");
    else t = t.replace(/,/g, "");
    const n = Number(t); return Number.isFinite(n) ? n : NaN;
  };
  const dataBR = (v) => {
    v = String(v || "").trim();
    let m = v.match(/^(\d{4})-(\d{2})-(\d{2})/); if (m) return `${m[1]}-${m[2]}-${m[3]}`;
    m = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/); if (m) return `${m[3].length === 2 ? "20" + m[3] : m[3]}-${pad(m[2])}-${pad(m[1])}`;
    m = v.match(/^(\d{4})(\d{2})(\d{2})/); if (m) return `${m[1]}-${m[2]}-${m[3]}`;
    return null;
  };
  function linhasCSV(txt) {
    const prim = txt.split(/\r?\n/)[0] || "";
    const sep = (prim.match(/;/g) || []).length > (prim.match(/,/g) || []).length ? ";" : ",";
    const out = []; let row = [], cel = "", aspas = false;
    for (let i = 0; i < txt.length; i++) {
      const ch = txt[i];
      if (aspas) { if (ch === '"' && txt[i + 1] === '"') { cel += '"'; i++; } else if (ch === '"') aspas = false; else cel += ch; continue; }
      if (ch === '"') aspas = true;
      else if (ch === sep) { row.push(cel); cel = ""; }
      else if (ch === "\n" || ch === "\r") { if (ch === "\r" && txt[i + 1] === "\n") i++; row.push(cel); cel = ""; if (row.some((c) => c.trim())) out.push(row); row = []; }
      else cel += ch;
    }
    row.push(cel); if (row.some((c) => c.trim())) out.push(row);
    return out;
  }
  /** Classifica uma movimentação do extrato. sinal: >0 entrou, <0 saiu (na visão da conta) */
  function classificar(desc, valor, cartao) {
    const d = desc.toLowerCase();
    if (cartao) {
      if (valor < 0) return { tipo: "renda", ok: false, nota: /pagamento/.test(d) ? "pagamento da fatura (não é compra)" : "estorno/crédito no cartão" };
      return { tipo: "gasto", ok: true };
    }
    if (/pagamento de fatura|pagamento da fatura|pgto fatura/.test(d)) return { tipo: "gasto", ok: true, nota: "fatura do cartão (desmarque se também importar as compras do cartão)", categoria: "contas" };
    if (/aplica[cç][aã]o rdb|dinheiro guardado|guardado na caixinha|caixinha|cofrinho|aplica[cç][aã]o/.test(d) && valor < 0) return { tipo: "guardado", ok: false, nota: "foi para a caixinha: não é gasto. Marque só se esse dinheiro for da moto" };
    if (/resgate rdb|resgate|dinheiro resgatado/.test(d)) return { tipo: "renda", ok: false, nota: "voltou da caixinha: não é dinheiro novo" };
    return valor < 0 ? { tipo: "gasto", ok: true } : { tipo: "renda", ok: true };
  }
  function limpaDescExtrato(d) {
    d = d.replace(/\s+/g, " ").trim();
    const pix = d.match(/^Transfer[êe]ncia (recebida|enviada)(?: pelo Pix)?(?: via Open Banking)? - ([^-]+?)(?: - |$)/i);
    if (pix) {
      let nome = pix[2].trim();
      if (/^PIX Marketplace$/i.test(nome)) return "Compra online via Pix";
      if (nome === nome.toUpperCase()) nome = nome.toLowerCase().replace(/(^|\s)\S/g, (x) => x.toUpperCase()).replace(/ (De|Da|Do|Dos|Das|E) /g, (x) => x.toLowerCase());
      nome = nome.replace(/ (Ltda|S\.?A|Instituicao de Pagamento|Pagamentos)\b.*$/i, "").trim();
      return `Pix ${/recebida/i.test(pix[1]) ? "de" : "para"} ${nome}`.slice(0, 60);
    }
    const est = d.match(/^Estorno - (.*)$/i);
    if (est) return ("Estorno: " + limpaDescExtrato(est[1])).slice(0, 60);
    if (/^D[ée]bito autom[áa]tico - /i.test(d)) return d.replace(/^D[ée]bito autom[áa]tico - /i, "").replace(/\s*\(.*\)\s*$/, "").trim().slice(0, 60);
    return d.replace(/\s+/g, " ").replace(/^(Compra no d[ée]bito( via NuPay)?|Transfer[êe]ncia (recebida|enviada)( pelo Pix)?) - /i, "").replace(/ - \d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}/g, "").replace(/ - \d{3}\.\d{3}\.\d{3}-\d{2}|•••\.\d{3}\.\d{3}-••|\*{3}\.\d{3}\.\d{3}-\*{2}/g, "")
      .replace(/ - (NU PAGAMENTOS|BCO|BANCO|ITAÚ|CAIXA)[^-]*/gi, "").replace(/Agência: ?\d+ Conta: ?[\d-]+/gi, "").trim().slice(0, 60);
  }
  const semAcento = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  /** Regras com o extrato inteiro em mãos */
  function refinarExtrato(itens) {
    const nomeDe = (b) => { const m = String(b).match(/^Transfer[êe]ncia (?:recebida|enviada)(?: pelo Pix)?(?: via Open Banking)? - ([^-]+?) - /i); return m ? semAcento(m[1]).trim() : ""; };
    // 1) Estorno anula a compra: os dois ficam de fora
    for (const e of itens.filter((i) => /^estorno/i.test(i.bruto) && i.sinal > 0)) {
      const alvo = semAcento(e.bruto.replace(/^Estorno - /i, ""));
      const c = itens.find((i) => i !== e && !i.estornado && i.sinal < 0 && Math.abs(i.valor - e.valor) < 0.01 && semAcento(i.bruto) === alvo && i.data <= e.data);
      e.ok = false; e.tipo = "renda"; e.nota = "estorno: a compra foi devolvida";
      if (c) { c.ok = false; c.estornado = true; c.nota = "compra estornada (o dinheiro voltou)"; }
    }
    // 2) Transferência entre as suas contas: o seu nome é o que mais aparece recebendo
    const conta = {};
    for (const i of itens) if (i.sinal > 0) { const n = nomeDe(i.bruto); if (n.split(" ").length >= 3) conta[n] = (conta[n] || 0) + 1; }
    const meuNome = semAcento(state.prefs.nome || "").trim() || Object.entries(conta).filter(([, q]) => q >= 3).sort((a, b) => b[1] - a[1]).map(([n]) => n)[0] || "";
    const sal = state.settings.salario;
    for (const i of itens) {
      if (!meuNome || nomeDe(i.bruto) !== meuNome) continue;
      if (i.sinal > 0 && sal && Math.abs(i.valor - sal) <= sal * 0.05) {
        i.ok = false; i.tipo = "renda"; i.nota = "salário: já conta no plano, não precisa importar"; i.descricao = "Salário";
      } else {
        i.ok = false; i.tipo = i.sinal > 0 ? "renda" : "gasto";
        i.nota = i.sinal > 0 ? "veio de outra conta sua: não é dinheiro novo (marque se for 13º ou renda)" : "foi para outra conta sua: não é gasto";
        i.descricao = i.sinal > 0 ? "Transferência da sua outra conta" : "Transferência para sua outra conta";
      }
    }
    // 3) Conta de telefone/assinatura que já é gasto fixo: marca o fixo como pago em vez de lançar de novo
    for (const i of itens.filter((x) => x.ok && x.sinal < 0)) {
      const t = semAcento(i.bruto + " " + i.descricao);
      const f = state.fixos.find((fx) => {
        const n = semAcento(fx.desc).split(" ")[0];
        return (n.length > 2 && t.includes(n)) || (fx.cat === "celular" && /\b(vivo|claro|tim|oi)\b/.test(t));
      });
      const k = indiceDaData(i.data);
      if (f && k >= 0 && !fixoPago(k, f.id)) { i.fixo = f.id; i.nota = `é o fixo “${f.desc}”: vou marcá-lo como pago em vez de lançar de novo`; i.categoria = f.cat; }
    }
    // 4) Já lançado à mão: mesmo valor em até 1 dia
    const dia = (d) => Date.parse(d + "T12:00:00");
    for (const i of itens.filter((x) => x.ok)) {
      const lista = i.sinal < 0 ? state.gastos : state.rendas;
      const igual = lista.find((g) => !g.ext && Math.abs(g.valor - i.valor) < 0.01 && Math.abs(dia(g.data) - dia(i.data)) <= 864e5);
      if (igual) { i.ok = false; i.nota = `parece já lançado: “${igual.desc}” em ${fmtDate(igual.data)}`; }
    }
    // Pix de empresas conhecidas
    for (const i of itens) if (/MERCADO PAGO INSTITUICAO/i.test(i.bruto) && i.sinal < 0) { i.descricao = "Mercado Pago (fatura/boleto)"; i.categoria = catValida("contas", "outros"); }
  }
  /** Lê OFX ou CSV e devolve itens no mesmo formato da importação de imagem */
  function interpretarExtrato(txt, nome) {
    const itens = []; let saldo = null, banco = "";
    if (/<OFX>|<STMTTRN>/i.test(txt)) {
      banco = ((txt.match(/<ORG>([^<\r\n]+)/i) || [])[1] || "").trim();
      const cartao = /<CCSTMTRS>|CREDITCARDMSGSRSV1/i.test(txt);
      const blocos = txt.split(/<STMTTRN>/i).slice(1);
      for (const b of blocos) {
        const tag = (n) => ((b.match(new RegExp(`<${n}>([^<\\r\\n]+)`, "i")) || [])[1] || "").trim();
        let valor = numBR(tag("TRNAMT")); if (!Number.isFinite(valor) || !valor) continue;
        if (cartao) valor = -valor; // no OFX do cartão a compra vem negativa: vira gasto positivo
        const desc = limpaDescExtrato(tag("MEMO") || tag("NAME") || "Lançamento");
        const c = classificar(desc, cartao ? -valor : valor, false);
        itens.push({ ...c, descricao: desc, bruto: tag("MEMO") || tag("NAME") || "", sinal: Math.sign(cartao ? -valor : valor), valor: Math.abs(valor), data: dataBR(tag("DTPOSTED")) || todayISO(), categoria: c.categoria || adivinhaCat(desc.toLowerCase()), ext: tag("FITID") || "" });
      }
      const bal = txt.match(/<LEDGERBAL>[\s\S]*?<BALAMT>([^<\r\n]+)/i);
      if (bal && !cartao) saldo = numBR(bal[1]);
    } else {
      const rows = linhasCSV(txt);
      if (rows.length < 2) throw new Error("Não encontrei movimentações nesse arquivo.");
      const h = rows[0].map((c) => c.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""));
      const col = (...nomes) => h.findIndex((c) => nomes.some((n) => c === n || c.includes(n)));
      const iData = col("data", "date"), iValor = col("valor", "amount", "value"), iDesc = col("descricao", "title", "description", "historico", "estabelecimento", "memo");
      const iId = col("identificador", "id");
      if (iData < 0 || iValor < 0) throw new Error("Não reconheci as colunas de data e valor desse CSV.");
      const cartao = h.includes("title") && h.includes("amount"); // CSV da fatura do Nubank
      for (const r of rows.slice(1)) {
        const valorBruto = numBR(r[iValor]); if (!Number.isFinite(valorBruto) || !valorBruto) continue;
        const desc = limpaDescExtrato((iDesc >= 0 ? r[iDesc] : "") || "Lançamento");
        const c = classificar(desc, valorBruto, cartao);
        itens.push({ ...c, descricao: desc, bruto: (iDesc >= 0 ? r[iDesc] : "") || "", sinal: Math.sign(cartao ? -valorBruto : valorBruto), valor: Math.abs(valorBruto), data: dataBR(r[iData]) || todayISO(), categoria: c.categoria || adivinhaCat(desc.toLowerCase()),
          ext: iId >= 0 && r[iId] ? r[iId].trim() : "" });
      }
      banco = /nubank|nu_/i.test(nome) ? "Nubank" : "";
    }
    refinarExtrato(itens);
    // Não repetir o que já está no app
    const chave = (d, v, t) => `${d}|${Math.round(v * 100)}|${t.toLowerCase().slice(0, 12)}`;
    const ja = new Set([...state.gastos, ...state.rendas].map((g) => chave(g.data, g.valor, g.desc)));
    const exts = new Set([...state.gastos, ...state.rendas].map((g) => g.ext).filter(Boolean).concat(state.importados));
    for (const i of itens) {
      i.chave = i.ext || chave(i.data, i.valor, i.descricao);
      if (exts.has(i.chave) || ja.has(chave(i.data, i.valor, i.descricao))) { i.ok = false; i.nota = "já está no ContAi"; }
    }
    itens.sort((a, b) => b.data.localeCompare(a.data));
    if (saldo != null) itens.unshift({ tipo: "saldo", ok: true, descricao: banco || "Conta do extrato", valor: Math.abs(saldo), data: todayISO(), categoria: "outros", nota: "saldo no fim do extrato" });
    return { itens, banco };
  }

  /* ---------- Importar de imagem: revisão e lançamento ---------- */
  const Importar = (() => {
    const dlgI = document.createElement("dialog");
    dlgI.className = "sheet sheet-wide"; dlgI.id = "import-dialog";
    document.body.append(dlgI);
    dlgI.addEventListener("click", (e) => { if (e.target === dlgI) dlgI.close(); });
    let itens = [];
    const TIPOS = [["gasto", "Gasto"], ["renda", "Entrada"], ["guardado", "Guardado p/ moto"], ["saldo", "Saldo de conta"]];

    function quadro(conteudo) {
      dlgI.innerHTML = `<div class="sheet-body"><header class="sheet-head"><h2>Importar</h2>
        <button type="button" class="icon-btn" data-close aria-label="Fechar">${ic("plus", 18).replace("<svg", '<svg style="transform:rotate(45deg)"')}</button></header>${conteudo}</div>`;
      dlgI.querySelector("[data-close]").onclick = () => dlgI.close();
      if (!dlgI.open) (dlgI.showModal ? dlgI.showModal() : dlgI.setAttribute("open", ""));
    }
    function inicio() {
      quadro(`<p class="muted" style="margin-top:-6px">Traga as movimentações do banco para o ContAi. Você revisa tudo antes de salvar.</p>
        <div class="import-drop" data-extrato><span class="drop-ic">${ic("download", 30)}</span><b>Extrato do banco</b><small>arquivo OFX ou CSV (conta ou fatura do cartão)</small></div>
        <details class="imp-ajuda"><summary>Como pegar o extrato no Nubank</summary>
          <ol><li><b>Conta:</b> no app, toque no saldo da conta → ícone de documento ou "Pedir extrato" → escolha o período → receba por e-mail.</li>
          <li><b>Cartão:</b> na tela do cartão, abra a fatura → "Exportar fatura" (ou peça pelo e-mail).</li>
          <li>Abra o e-mail no celular, salve o arquivo <b>.ofx</b> ou <b>.csv</b> em Arquivos e escolha ele aqui.</li></ol></details>
        <div class="import-drop" data-imagem style="margin-top:10px"><span class="drop-ic">${ic("image", 30)}</span><b>Imagem</b><small>print do app, comprovante de Pix ou nota fiscal</small></div>
        <label class="field" style="margin-top:12px"><span>Dica para ler a imagem (opcional)</span><input id="imp-dica" maxlength="120" placeholder="Ex.: é o extrato do Nubank de dezembro" /></label>`);
      dlgI.querySelector("[data-imagem]").onclick = async () => { const f = await escolherArquivo(); if (f) ler(f, dlgI.querySelector("#imp-dica").value.trim()); };
      dlgI.querySelector("[data-extrato]").onclick = async () => {
        const f = await escolherArquivo(".ofx,.csv,.txt,application/x-ofx,text/csv,text/plain");
        if (f) lerExtrato(f);
      };
    }
    async function lerExtrato(file) {
      try {
        const txt = await lerTextoArquivo(file);
        const { itens: lidos, banco } = interpretarExtrato(txt, file.name);
        itens = lidos.map((i) => ({ conta: "", ...i, ok: i.ok !== false }));
        const contaBanco = state.contas.find((c) => banco && c.nome.toLowerCase().includes(banco.toLowerCase().split(" ")[0]));
        for (const i of itens) if (i.tipo === "saldo" && contaBanco) i.conta = contaBanco.id;
        const novos = itens.filter((i) => i.ok).length, repetidos = itens.filter((i) => i.nota === "já está no ContAi").length;
        Sfx.play("pop");
        revisar({ fonte: "arquivo", observacao: `${banco ? banco + ": " : ""}${plural(itens.length, "movimentação encontrada", "movimentações encontradas")}, ${plural(novos, "marcada", "marcadas")} para importar${repetidos ? ` (${repetidos} já estavam no app)` : ""}.` });
      } catch (e) {
        Sfx.play("erro");
        quadro(`<div class="empty"><b>Não consegui ler o arquivo</b>${esc(e.message || "Use o arquivo .ofx ou .csv que o banco manda por e-mail.")}</div><button class="btn btn-primary" type="button" id="imp-de-novo">Tentar de novo</button>`);
        dlgI.querySelector("#imp-de-novo").onclick = inicio;
      }
    }
    async function ler(file, dica) {
      const prev = URL.createObjectURL(file);
      quadro(`<div class="import-prog"><img src="${prev}" alt="Imagem escolhida" /><div><b id="imp-msg">Preparando…</b>${bar(0)}<small class="muted">Pode levar alguns segundos.</small></div></div>`);
      const msg = dlgI.querySelector("#imp-msg"), barra = dlgI.querySelector(".meter span");
      try {
        const r = await lerImagem(file, (p, t) => { barra.style.width = Math.round(p * 100) + "%"; if (t) msg.textContent = t; }, dica);
        URL.revokeObjectURL(prev);
        itens = r.itens.map((i) => ({ ...i, ok: true, data: i.data || todayISO(), conta: "" }));
        revisar(r);
      } catch (e) {
        Sfx.play("erro");
        quadro(`<div class="empty"><b>Não consegui ler a imagem</b>${esc(e.message || "Tente outra imagem, mais nítida.")}</div><button class="btn btn-primary" type="button" id="imp-de-novo">Tentar outra imagem</button>`);
        dlgI.querySelector("#imp-de-novo").onclick = inicio;
      }
    }
    function linha(it, k) {
      const contasOpt = state.contas.map((c) => `<option value="${esc(c.id)}" ${it.conta === c.id ? "selected" : ""}>${esc(c.nome)}</option>`).join("");
      return `<li class="imp-item ${it.ok ? "" : "off"}" data-k="${k}">
        <label class="imp-check"><input type="checkbox" data-f="ok" ${it.ok ? "checked" : ""} aria-label="Importar este item" /></label>
        <div class="imp-fields">
          <div class="imp-row">
            <select data-f="tipo" aria-label="Tipo">${TIPOS.map(([v, l]) => `<option value="${v}" ${it.tipo === v ? "selected" : ""}>${l}</option>`).join("")}</select>
            <div class="money-input"><span>R$</span><input data-f="valor" inputmode="decimal" value="${moneyStr(it.valor)}" aria-label="Valor" /></div>
          </div>
          <input class="input" data-f="descricao" maxlength="60" value="${esc(it.descricao)}" aria-label="Descrição" placeholder="Descrição" />
          <div class="imp-row">
            ${it.tipo === "saldo" ? `<select data-f="conta" aria-label="Conta">${contasOpt}<option value="" ${!it.conta ? "selected" : ""}>+ Criar conta nova</option></select>`
              : `<input class="input" type="date" data-f="data" value="${it.data}" aria-label="Data" />`}
            ${it.tipo === "gasto" ? `<select data-f="categoria" aria-label="Categoria">${CATS.map((c) => `<option value="${c.id}" ${it.categoria === c.id ? "selected" : ""}>${c.label}</option>`).join("")}</select>`
              : it.tipo === "renda" && state.contas.length ? `<select data-f="conta" aria-label="Conta"><option value="">Sem conta</option>${contasOpt}</select>` : ""}
          </div>
          ${it.nota ? `<small class="imp-nota">${esc(it.nota)}</small>` : ""}
        </div></li>`;
    }
    function revisar(r) {
      const n = itens.filter((i) => i.ok).length;
      quadro(`${r.observacao ? `<p class="imp-obs">${esc(r.observacao)}</p>` : ""}
        <p class="hint" style="margin:-4px 0 10px">${r.fonte === "arquivo" ? "Lido do arquivo do banco. Os itens já lançados e os pagamentos de fatura vêm desmarcados." : `Lido ${r.fonte === "IA" ? "pela IA" : "no aparelho (OCR)"}.`} Confira o tipo de cada item antes de salvar.</p>
        ${itens.length > 4 ? `<div class="actions" style="margin-bottom:10px"><button class="btn btn-sm" type="button" id="imp-todos">${itens.every((i) => i.ok) ? "Desmarcar todos" : "Marcar todos"}</button></div>` : ""}
        ${itens.length ? `<ul class="imp-list">${itens.map(linha).join("")}</ul>`
          : `<div class="empty"><b>Nenhum valor encontrado</b>Tente uma imagem mais nítida ou adicione manualmente.</div>`}
        <div class="actions" style="margin-top:12px">
          <button class="btn btn-sm" type="button" id="imp-add">+ Item manual</button>
          <button class="btn btn-sm" type="button" id="imp-outra">Outro arquivo ou imagem</button>
        </div>
        <button class="btn btn-primary" type="button" id="imp-salvar" style="margin-top:12px" ${n ? "" : "disabled"}>Importar ${plural(n, "item", "itens")}</button>`);
      dlgI.querySelectorAll(".imp-item").forEach((li) => {
        const it = itens[Number(li.dataset.k)];
        li.querySelectorAll("[data-f]").forEach((el) => el.addEventListener("change", () => {
          const f = el.dataset.f;
          if (f === "ok") it.ok = el.checked;
          else if (f === "valor") it.valor = parseMoney(el.value);
          else it[f] = el.value;
          if (f === "tipo" || f === "ok") revisar(r);
        }));
      });
      dlgI.querySelector("#imp-add").onclick = () => { itens.push({ tipo: "gasto", descricao: "", valor: 0, data: todayISO(), categoria: "outros", ok: true, conta: "" }); revisar(r); };
      dlgI.querySelector("#imp-outra").onclick = inicio;
      const todos = dlgI.querySelector("#imp-todos");
      if (todos) todos.onclick = () => { const v = !itens.every((i) => i.ok); itens.forEach((i) => { i.ok = v; }); revisar(r); };
      dlgI.querySelector("#imp-salvar").onclick = () => salvar();
    }
    function salvar() {
      const sel = itens.filter((i) => i.ok);
      if (sel.some((i) => !(i.valor > 0))) { Sfx.play("erro"); toast("Confira os valores: todos precisam ser maiores que zero"); return; }
      const antes = totalGuardado(); let n = 0;
      for (const i of sel) {
        const desc = (i.descricao || "").trim() || (i.tipo === "gasto" ? "Gasto" : i.tipo === "renda" ? "Entrada" : "Importado");
        const ext = i.ext ? { ext: i.ext } : {};
        if (i.fixo) {
          const k = indiceDaData(i.data), f = state.fixos.find((x) => x.id === i.fixo);
          if (f && k >= 0 && !fixoPago(k, f.id)) { (state.fixosPagos[k] ||= {})[f.id] = { data: i.data, valor: i.valor }; if (i.conta) moverSaldo(i.conta, -i.valor); }
          if (i.chave) state.importados.push(i.chave);
          n++; continue;
        }
        if (i.tipo === "gasto") { state.gastos.push({ id: uid(), data: i.data, desc, cat: catById(i.categoria).id, valor: i.valor, ...ext, ...(i.conta ? { contaId: i.conta } : {}) }); if (i.conta) moverSaldo(i.conta, -i.valor); }
        else if (i.tipo === "renda") { state.rendas.push({ id: uid(), data: i.data, desc, valor: i.valor, destino: "livre", origem: "outro", ...ext, ...(i.conta ? { contaId: i.conta } : {}) }); if (i.conta) moverSaldo(i.conta, i.valor); }
        else if (i.tipo === "guardado") {
          const k = indiceDaData(i.data);
          if (k >= 0) setReal(k, { moto: Math.round(((realMoto(k) ?? 0) + i.valor) * 100) / 100 });
          else state.rendas.push({ id: uid(), data: i.data, desc, valor: i.valor, destino: "moto" });
        } else if (i.tipo === "saldo") {
          const c = contaById(i.conta);
          if (c) Object.assign(c, { saldo: i.valor, atualizado: todayISO() });
          else state.contas.push({ id: uid(), nome: desc.slice(0, 30), ico: "bank", saldo: i.valor, atualizado: todayISO() });
        }
        if (i.chave) state.importados.push(i.chave);
        n++;
      }
      state.importados = state.importados.slice(-3000);
      save(); dlgI.close();
      if (totalGuardado() > antes) celebrarGuardado(antes, totalGuardado() - antes);
      else { Sfx.play("coin"); toast(plural(n, "item importado", "itens importados")); }
      render();
    }
    /** Só lê (sem tela de revisão): usado para preencher o saldo de uma conta */
    async function lerSo(botao, dica) {
      const f = await escolherArquivo(); if (!f) return null;
      const txt = botao.textContent; botao.disabled = true;
      try { const r = await lerImagem(f, (p) => { botao.textContent = `Lendo… ${Math.round(p * 100)}%`; }, dica); return r.itens; }
      catch (e) { Sfx.play("erro"); toast(e.message || "Não consegui ler a imagem"); return null; }
      finally { botao.disabled = false; botao.textContent = txt; }
    }
    return { abrir: () => { inicio(); Sfx.play("whoosh"); }, lerSo, comArquivo: (f, dica) => { quadro(""); ler(f, dica); } };
  })();

  /* ---------- Tela: Assistente ---------- */
  const CHAT_KEY = "contai.chat";
  let chat = (() => { try { return JSON.parse(localStorage.getItem(CHAT_KEY)) || []; } catch { return []; } })();
  const salvaChat = () => { try { localStorage.setItem(CHAT_KEY, JSON.stringify(chat.slice(-40))); } catch { /* cheio */ } };
  function mdSimples(t) {
    const linhas = esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").split("\n");
    let html = "", lista = false;
    for (const l of linhas) {
      const m = l.match(/^\s*(?:[-•*]|\d+[.)])\s+(.*)/);
      if (m) { if (!lista) { html += "<ul>"; lista = true; } html += `<li>${m[1]}</li>`; continue; }
      if (lista) { html += "</ul>"; lista = false; }
      html += l.trim() ? `<p>${l}</p>` : "";
    }
    return html + (lista ? "</ul>" : "");
  }
  const SUGESTOES = ["Analise meus gastos deste mês", "Quando consigo comprar a moto?", "Como economizar R$ 100 por mês?", "Estou dentro do limite da semana?", "Crosser ou Bros: qual cabe melhor no meu bolso?"];
  let enviando = false;
  async function renderAssistente() {
    view.innerHTML = `
      ${pageHead("Pergunte sobre o seu dinheiro", "Assistente")}
      <div class="chat-wrap">
        <div id="ia-aviso"></div>
        <div class="chat" id="chat" aria-live="polite">
          ${chat.length ? chat.map((m) => bolha(m)).join("") : `<div class="chat-vazio"><span class="chat-vazio-ic">${ic("chat", 28)}</span><b>Oi! Eu analiso seus gastos, sua meta da moto e leio imagens.</b><small>Escolha uma sugestão ou escreva sua pergunta.</small></div>`}
        </div>
        <div class="chips sugestoes">${SUGESTOES.map((t) => `<button type="button" class="chip" data-sug="${esc(t)}">${esc(t)}</button>`).join("")}</div>
        <form class="chat-form" id="chat-form">
          <button type="button" class="icon-btn" id="chat-img" aria-label="Enviar imagem para importar">${ic("image", 20)}</button>
          <textarea id="chat-txt" rows="1" maxlength="1000" placeholder="Pergunte algo…" aria-label="Mensagem"></textarea>
          <button type="submit" class="btn btn-sm btn-primary chat-send" aria-label="Enviar">${ic("send", 18)}</button>
        </form>
        ${chat.length ? `<button type="button" class="link-more" id="chat-limpar" style="background:none;border:0;cursor:pointer">Limpar conversa</button>` : ""}
      </div>`;
    const box = view.querySelector("#chat");
    box.scrollTop = box.scrollHeight;
    const form = view.querySelector("#chat-form"), txt = view.querySelector("#chat-txt");
    txt.addEventListener("input", () => { txt.style.height = "auto"; txt.style.height = Math.min(140, txt.scrollHeight) + "px"; });
    txt.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
    form.addEventListener("submit", (e) => { e.preventDefault(); perguntar(txt.value); });
    view.querySelectorAll("[data-sug]").forEach((b) => b.addEventListener("click", () => perguntar(b.dataset.sug)));
    view.querySelector("#chat-img").addEventListener("click", async () => { const f = await escolherArquivo(); if (f) Importar.comArquivo(f, txt.value.trim()); });
    const limpar = view.querySelector("#chat-limpar");
    if (limpar) limpar.addEventListener("click", () => { chat = []; salvaChat(); renderAssistente(); });
    const st = await IA.status();
    if (!st.ok && location.hash === "#assistente") {
      view.querySelector("#ia-aviso").innerHTML = `<div class="reminder ${st.motivo === "falta o código" ? "aviso" : "atraso"}"><span class="r-ico">${ic("alert")}</span><span class="r-txt">${
        st.motivo === "não configurado" ? "O assistente ainda não foi ligado no Vercel. Veja o passo a passo no README do projeto."
        : st.motivo === "falta o código" ? "Coloque o código de acesso em Ajustes para usar o assistente."
        : "Sem conexão com o assistente agora. A importação de imagens continua funcionando no aparelho."}</span>${st.motivo === "falta o código" ? `<a class="btn btn-sm" href="#ajustes">Ajustes</a>` : ""}</div>`;
    }
  }
  function bolha(m) {
    return `<div class="msg ${m.role === "user" ? "eu" : "ia"}">${m.role === "user" ? esc(m.content) : mdSimples(m.content)}</div>`;
  }
  async function perguntar(texto) {
    texto = String(texto || "").trim();
    if (!texto || enviando) return;
    enviando = true;
    chat.push({ role: "user", content: texto }); salvaChat();
    renderAssistente();
    const box = view.querySelector("#chat");
    box.insertAdjacentHTML("beforeend", `<div class="msg ia digitando"><span></span><span></span><span></span></div>`);
    box.scrollTop = box.scrollHeight;
    Sfx.play("whoosh");
    try {
      const r = await IA.chamar({ modo: "chat", mensagens: chat.slice(-12), contexto: contextoIA() });
      chat.push({ role: "assistant", content: r.texto || "…" }); Sfx.play("tap");
    } catch (e) {
      chat.push({ role: "assistant", content: `${e.message}` }); Sfx.play("erro");
    }
    salvaChat(); enviando = false;
    if (location.hash === "#assistente") renderAssistente();
  }

  /* ---------- Toast ---------- */
  let tt;
  function toast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg; el.classList.add("show");
    clearTimeout(tt); tt = setTimeout(() => el.classList.remove("show"), 2200);
  }

  /* ---------- Rotas ---------- */
  const ROUTES = { painel: renderPainel, gastos: renderGastos, plano: renderPlano, moto: renderMoto, ajustes: renderAjustes, assistente: renderAssistente };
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
