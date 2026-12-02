# ContAi — dashboard de finanças

Painel pessoal (PWA) para acompanhar o orçamento de dezembro/2026 a dezembro/2027, a meta da entrada da moto e os gastos do dia a dia.

- **Saldo total:** cadastre suas contas (banco, carteira, poupança) e veja o saldo somado; gastos e rendas lançados numa conta atualizam o saldo.
- **Exportar imagem:** gera um PNG com o resumo do mês (entrou, saiu, categorias, lançamentos e meta) para salvar ou compartilhar.
- **Painel:** quanto já foi guardado para a moto, previsão de quando a meta é batida, sobra e gastos do mês, reserva da faculdade e gráficos.
- **Gastos:** lançamento rápido pelo botão **+**, com categoria e data.
- **Notebook:** acompanhamento das parcelas (ex.: 3/12 pagas), próxima parcela e quanto falta.
- **Plano:** os 12 meses de 2027; toque em **Guardei** quando separar o dinheiro da moto e marque cada parcela do notebook como paga.
- **Entradas:** freela, 13º, salário extra, presente, venda… Escolha se vai para a moto, fica livre no mês ou só é guardado na conta (soma no saldo sem mexer no orçamento).
- **Limite da semana:** o que sobra no mês dividido por semana, com barra de progresso.
- **Guardar o que sobrou:** no fim do mês (ou no começo do seguinte) o app mostra quanto sobrou e manda para a meta da moto com um toque, podendo mover o saldo entre contas.
- **Contas a pagar:** faturas, assinaturas e boletos com vencimento; já descontam do disponível do mês, avisam no vencimento e, ao marcar como paga, viram gasto e saem do saldo (as recorrentes se repetem no mês seguinte).
- **Gastos fixos:** contas que se repetem todo mês (ex.: celular R$ 35); dá para adicionar quantos quiser.
- **Fechamento do mês:** resumo com gasto, sobra, quanto guardou e comparação por categoria com o mês anterior.
- **Simulador da moto:** Crosser 150, Bros 160 ou outra; parcela, juros, total pago, entrada ideal (parcela até 25% do salário), custos para rodar e se cabe no orçamento.
- **Incentivo e comemorações:** mensagens de motivação conforme o progresso, confete e efeitos sonoros (desligáveis em Ajustes) ao guardar, receber freela, pagar parcela e bater metas.
- **Lembretes:** avisos no painel (parcela, dia de guardar, matrícula) e exportação para o calendário do celular (.ics).
- **Categorias:** em Ajustes → Categorias (ou no chip “+ Nova” ao lançar um gasto) crie categorias e troque nome, ícone e cor. Ao excluir, os lançamentos vão para “Outros”.
- **Ajustes:** salário, contas, meta, dias de vencimento e backup (exportar/importar) dos dados.

Os dados ficam salvos só no aparelho (localStorage). Depois da primeira visita o app abre offline e pode ser instalado na tela inicial.

## Rodar localmente
```bash
python3 -m http.server 8080   # abra http://localhost:8080
```

## Deploy no Vercel
Importe o repositório no Vercel (Framework Preset: **Other**, sem comando de build, diretório raiz `/`). O `vercel.json` já configura os cabeçalhos do service worker.

## Instalar no celular
- **Android (Chrome):** menu ⋮ → *Instalar app*.
- **iPhone (Safari):** Compartilhar → *Adicionar à Tela de Início*.

## Importar extrato do banco (OFX ou CSV)
Em **Gastos → Importar → Extrato do banco** escolha o arquivo que o Nubank manda por e-mail:
- **Conta:** toque no saldo → pedir extrato → escolha o período. Aceita `.ofx` e `.csv` (`Data,Valor,Identificador,Descrição`).
- **Cartão:** abra a fatura → exportar. Aceita o `.csv` da fatura (`date,title,amount`) e `.ofx`.
- Outros bancos: qualquer CSV com colunas de data e valor (vírgula ou ponto e vírgula).

O ContAi sugere a categoria, marca aplicações RDB/caixinha como dinheiro guardado, desmarca pagamento de fatura e resgates (para não contar duas vezes) e pula o que já foi importado antes. No OFX da conta, o saldo final atualiza a conta.

## Importar imagens
Em **Gastos → Importar → Imagem** (ou no 📎 do assistente) envie um print do app do banco, extrato, comprovante ou nota fiscal.
O ContAi encontra os valores e você revisa cada item antes de salvar como **gasto**, **renda extra**, **guardado p/ moto** ou **saldo de conta**.
Na edição de uma conta, **Ler saldo de um print** preenche o saldo sozinho.
Com o assistente ligado, a leitura é feita pela IA; sem ele, o próprio aparelho lê a imagem (OCR com Tesseract, baixado na primeira vez).

## Assistente de IA (Claude)
O assistente roda numa função do Vercel (`api/assistente.js`), então a chave da IA nunca fica exposta no site.

1. Crie uma chave em https://console.anthropic.com (o uso da API é pago por consumo).
2. No Vercel, abra o projeto → **Settings → Environment Variables** e adicione:
   - `ANTHROPIC_API_KEY` = sua chave
   - `CONTAI_TOKEN` = um código só seu (ex.: uma senha longa). Protege a sua chave contra uso de outras pessoas.
   - `CLAUDE_MODEL` (opcional) = modelo a usar; o padrão é `claude-haiku-5-5`, o mais econômico.
3. Faça um novo deploy (Deployments → Redeploy).
4. No app, em **Ajustes → Assistente de IA**, coloque o mesmo código do `CONTAI_TOKEN` e salve.
