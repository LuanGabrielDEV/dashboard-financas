# Meu Plano 2027 — dashboard de finanças

Painel pessoal (PWA) para acompanhar o orçamento de 2027, a meta da entrada da moto e os gastos do dia a dia.

- **Painel:** quanto já foi guardado para a moto, previsão de quando a meta é batida, sobra e gastos do mês, reserva da faculdade e gráficos.
- **Gastos:** lançamento rápido pelo botão **+**, com categoria e data.
- **Notebook:** acompanhamento das parcelas (ex.: 3/12 pagas), próxima parcela e quanto falta.
- **Plano:** os 12 meses de 2027; toque em **Guardei** quando separar o dinheiro da moto e marque cada parcela do notebook como paga.
- **Ajustes:** salário, contas fixas, meta, backup (exportar/importar) dos dados.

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
