# Meu Plano 2027 — especificação (v1)

## Objetivo
Painel pessoal para acompanhar, ao longo de 2027, o orçamento mensal, a meta da entrada da moto
(Yamaha Factor 150) e os gastos do dia a dia. Instalável como app (PWA), funciona offline.

## Decisões
- **Stack:** HTML + CSS + JavaScript puro, sem build. Deploy estático no Vercel.
- **Dados:** ficam só no aparelho (localStorage). Backup/restauração por arquivo JSON.
- **Fora do escopo v1:** login, sincronização entre aparelhos, vários anos.

## Modelo de dados (`localStorage["fin2027.v1"]`)
```ts
type State = {
  settings: {
    salario: number; notebook: number; notebookTotal: number; notebookAntes: number;
    matricula: number; matriculaMeses: number[];                  // 0 = jan
    motoMes: number; meta: number; inicial: number;
  };
  rendas: { id: string; data: string; desc: string; valor: number; destino: "moto" | "livre" }[];
  fixos: { id: string; desc: string; valor: number; cat: string }[];       // padrão: Celular R$ 35
  sim: { preco; entrada|null; juros; prazo; gasolina; ipva; seguro; manutencao };
  real: Record<number /*mês 0-11*/, { moto?: number; nb?: true }>;          // quanto foi guardado de fato
  gastos: { id: string; data: string /*YYYY-MM-DD*/; desc: string; cat: string; valor: number }[];
};
```

## Regras do plano (mesmas da planilha)
- Não há matrícula em janeiro; em 2027 ela vence em julho (configurável).
- Todo mês guarda-se `ceil(matrícula / 6)` na reserva da faculdade, que paga a matrícula quando vence.
- Notebook: `notebookTotal` parcelas, `notebookAntes` já pagas antes de 2027; cada mês tem a parcela `antes + mês + 1` e pode ser marcada como paga (`real[mês].nb = true`).
- Sobra livre = salário − notebook − reserva − moto − (matrícula, se paga pelo salário).
- Previsão da meta: soma o inicial + o real guardado (quando marcado) ou o planejado, mês a mês.

## Telas
Painel · Gastos (gastos, renda extra, fixos, fechamento) · Plano · Moto (simulador) · Ajustes (inclui lembretes .ics) (navegação inferior no celular, lateral no desktop).

## Critérios de aceite
1. Com os valores padrão, a previsão da meta mostra **Agosto/2027** e a sobra mensal R$ 515.
6. Marcar uma parcela do notebook como paga atualiza o contador (ex.: 1/12) no Painel e no Plano.
2. Adicionar e apagar um gasto atualiza totais, gráfico por categoria e "disponível no mês".
3. Marcar "Guardei" num mês aumenta o total real da moto.
4. Recarregar a página mantém os dados; o app abre offline depois da primeira visita.
5. Exportar → importar devolve os mesmos dados.
