// Assistente do ContAi: função serverless do Vercel que conversa com o Claude.
// Variáveis de ambiente no Vercel:
//   ANTHROPIC_API_KEY  (obrigatória) chave da API da Anthropic
//   CONTAI_TOKEN       (recomendada) código de acesso; o app envia no cabeçalho x-contai-token
//   CLAUDE_MODEL       (opcional) modelo; padrão claude-haiku-5-5

const MODELO_PADRAO = "claude-haiku-5-5";
const CATEGORIAS = ["transporte", "alimentacao", "faculdade", "celular", "lazer", "outros"];

const SISTEMA_CHAT = `Você é o assistente financeiro do ContAi, um app pessoal de controle de gastos.
Fale em português do Brasil, de forma curta, clara e amigável (no máximo uns 8 parágrafos curtos ou uma lista).
Use os dados do usuário enviados em <dados> para responder com números reais. Nunca invente valores que não estejam nos dados.
Ajude a: entender para onde o dinheiro vai, cumprir a meta da entrada da moto, controlar o limite da semana, pagar o notebook e a matrícula, e usar bem a renda extra (freelas).
Quando der sugestões, seja prático (valores e prazos). Não dê recomendações de investimentos específicos; se o assunto for complexo, sugira procurar um profissional.
Use **negrito** para destacar números importantes. Não use tabelas.`;

const SISTEMA_IMAGEM = `Você lê imagens (prints de app de banco, extratos, comprovantes, notas fiscais, recibos) para o app ContAi.
Responda SOMENTE com um JSON válido, sem texto antes ou depois, no formato:
{"itens":[{"tipo":"gasto|renda|saldo|guardado","descricao":"texto curto","valor":123.45,"data":"AAAA-MM-DD ou null","categoria":"${CATEGORIAS.join("|")}"}],"observacao":"uma frase curta sobre o que você viu"}
Regras:
- "gasto": dinheiro que saiu (compra, Pix enviado, pagamento, boleto). "renda": dinheiro que entrou (Pix recebido, salário, depósito, freela).
- "saldo": o saldo disponível de uma conta (ex.: "Saldo disponível R$ 850,40"); a descrição deve ser o nome do banco/conta.
- "guardado": dinheiro separado em caixinha, cofrinho, poupança ou reserva.
- valor sempre positivo, em reais, com ponto decimal. Ignore limites de cartão, totais repetidos e valores que não são movimentações.
- Comprovante ou nota fiscal: um único item com o valor total.
- Se não houver valores legíveis, devolva {"itens":[],"observacao":"..."}.
- No máximo 30 itens.`;

function lerCorpo(req) {
  if (req.body && typeof req.body === "object") return Promise.resolve(req.body);
  return new Promise((ok, falha) => {
    let raw = "";
    req.on("data", (c) => { raw += c; if (raw.length > 6e6) { falha(new Error("grande")); req.destroy(); } });
    req.on("end", () => { try { ok(JSON.parse(raw || "{}")); } catch (e) { falha(e); } });
    req.on("error", falha);
  });
}

function json(res, status, obj) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(obj));
}

module.exports = async function handler(req, res) {
  const chave = process.env.ANTHROPIC_API_KEY;
  const token = process.env.CONTAI_TOKEN;

  if (req.method === "GET") {
    return json(res, 200, { ok: true, configurado: !!chave, precisaCodigo: !!token });
  }
  if (req.method !== "POST") return json(res, 405, { erro: "Método não permitido" });
  if (!chave) return json(res, 503, { erro: "O assistente ainda não foi configurado no Vercel (falta ANTHROPIC_API_KEY)." });
  if (token && req.headers["x-contai-token"] !== token) return json(res, 401, { erro: "Código de acesso inválido. Confira em Ajustes." });

  let corpo;
  try { corpo = await lerCorpo(req); } catch { return json(res, 400, { erro: "Pedido inválido ou imagem grande demais." }); }

  const modo = corpo.modo === "imagem" ? "imagem" : "chat";
  const contexto = String(corpo.contexto || "").slice(0, 20000);
  const imagem = corpo.imagem && typeof corpo.imagem.data === "string" ? corpo.imagem : null;
  if (imagem && !/^image\/(jpeg|png|webp|gif)$/.test(imagem.media_type || "")) return json(res, 400, { erro: "Formato de imagem não suportado." });

  let messages;
  if (modo === "imagem") {
    if (!imagem) return json(res, 400, { erro: "Envie uma imagem." });
    messages = [{
      role: "user",
      content: [
        { type: "image", source: { type: "base64", media_type: imagem.media_type, data: imagem.data } },
        { type: "text", text: `Hoje é ${String(corpo.hoje || "").slice(0, 10)}. Extraia as movimentações desta imagem no formato pedido.${corpo.dica ? " Dica do usuário: " + String(corpo.dica).slice(0, 200) : ""}` },
      ],
    }];
  } else {
    const hist = Array.isArray(corpo.mensagens) ? corpo.mensagens.slice(-12) : [];
    messages = hist
      .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
      .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }));
    if (!messages.length || messages[messages.length - 1].role !== "user") return json(res, 400, { erro: "Envie uma pergunta." });
    while (messages.length && messages[0].role !== "user") messages.shift();
    const ultima = messages[messages.length - 1];
    const blocos = [{ type: "text", text: `<dados>\n${contexto}\n</dados>\n\n${ultima.content}` }];
    if (imagem) blocos.unshift({ type: "image", source: { type: "base64", media_type: imagem.media_type, data: imagem.data } });
    messages[messages.length - 1] = { role: "user", content: blocos };
  }

  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": chave, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: process.env.CLAUDE_MODEL || MODELO_PADRAO,
        max_tokens: modo === "imagem" ? 2000 : 900,
        system: modo === "imagem" ? SISTEMA_IMAGEM : SISTEMA_CHAT,
        messages,
      }),
    });
    const dados = await r.json().catch(() => ({}));
    if (!r.ok) {
      const msg = (dados && dados.error && dados.error.message) || `Erro ${r.status}`;
      return json(res, r.status === 401 ? 502 : r.status, { erro: `A IA não respondeu: ${msg}` });
    }
    const texto = (dados.content || []).filter((b) => b.type === "text").map((b) => b.text).join("\n").trim();
    if (modo === "imagem") {
      const ini = texto.indexOf("{"), fim = texto.lastIndexOf("}");
      let saida = { itens: [], observacao: "" };
      try { saida = JSON.parse(texto.slice(ini, fim + 1)); } catch { /* resposta fora do formato */ }
      const itens = (Array.isArray(saida.itens) ? saida.itens : []).slice(0, 30).map((i) => ({
        tipo: ["gasto", "renda", "saldo", "guardado"].includes(i.tipo) ? i.tipo : "gasto",
        descricao: String(i.descricao || "").slice(0, 60),
        valor: Math.abs(Number(i.valor)) || 0,
        data: /^\d{4}-\d{2}-\d{2}$/.test(i.data || "") ? i.data : null,
        categoria: CATEGORIAS.includes(i.categoria) ? i.categoria : "outros",
      })).filter((i) => i.valor > 0);
      return json(res, 200, { itens, observacao: String(saida.observacao || "").slice(0, 300) });
    }
    return json(res, 200, { texto });
  } catch (e) {
    return json(res, 502, { erro: "Não consegui falar com a IA agora. Tente de novo em instantes." });
  }
};
