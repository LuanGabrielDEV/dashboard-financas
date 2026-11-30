# ContAi — dashboard de finanças

Painel pessoal (PWA) para acompanhar o orçamento de dezembro/2026 a dezembro/2027, a meta da entrada da moto e os gastos do dia a dia.

- **Saldo total:** cadastre suas contas (banco, carteira, poupança) e veja o saldo somado; gastos e rendas lançados numa conta atualizam o saldo.
- **Exportar imagem:** gera um PNG com o resumo do mês (entrou, saiu, categorias, lançamentos e meta) para salvar ou compartilhar.
- **Painel:** quanto já foi guardado para a moto, previsão de quando a meta é batida, sobra e gastos do mês, reserva da faculdade e gráficos.
- **Gastos:** lançamento rápido pelo botão **+**, com categoria e data.
- **Notebook:** acompanhamento das parcelas (ex.: 3/12 pagas), próxima parcela e quanto falta.
- **Plano:** os 12 meses de 2027; toque em **Guardei** quando separar o dinheiro da moto e marque cada parcela do notebook como paga.
- **Renda extra:** lance freelas e escolha se o dinheiro vai para a moto ou fica livre; o painel mostra quantos meses isso adiantou a meta.
- **Limite da semana:** o que sobra no mês dividido por semana, com barra de progresso.
- **Gastos fixos:** contas que se repetem todo mês (ex.: celular R$ 35); dá para adicionar quantos quiser.
- **Fechamento do mês:** resumo com gasto, sobra, quanto guardou e comparação por categoria com o mês anterior.
- **Simulador da moto:** Crosser 150, Bros 160 ou outra; parcela, juros, total pago, entrada ideal (parcela até 25% do salário), custos para rodar e se cabe no orçamento.
- **Incentivo e comemorações:** mensagens de motivação conforme o progresso, confete e efeitos sonoros (desligáveis em Ajustes) ao guardar, receber freela, pagar parcela e bater metas.
- **Lembretes:** avisos no painel (parcela, dia de guardar, matrícula) e exportação para o calendário do celular (.ics).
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
