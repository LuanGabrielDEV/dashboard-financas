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
    salario: number; notebook: number; notebookParcelas: number; // parcelas a partir de jan
    matricula: number; matriculaMeses: number[];                  // 0 = jan
    motoMes: number; motoJan: number; meta: number; inicial: number;
  };
  real: Record<number /*mês 0-11*/, { moto?: number }>;          // quanto foi guardado de fato
  gastos: { id: string; data: string /*YYYY-MM-DD*/; desc: string; cat: string; valor: number }[];
};
```

## Regras do plano (mesmas da planilha)
- Matrícula de janeiro sai do salário (nesse mês não se guarda para a moto).
- Nos outros meses guarda-se `ceil(matrícula / 5)` para a reserva da faculdade; a matrícula de julho sai da reserva.
- Sobra livre = salário − notebook − reserva − moto − (matrícula, se paga pelo salário).
- Previsão da meta: soma o inicial + o real guardado (quando marcado) ou o planejado, mês a mês.

## Telas
Painel · Gastos · Plano · Ajustes (navegação inferior no celular, lateral no desktop).

## Critérios de aceite
1. Com os valores padrão, a previsão da meta mostra **Setembro/2027** e a sobra mensal R$ 491 (jan: R$ 314).
2. Adicionar e apagar um gasto atualiza totais, gráfico por categoria e "disponível no mês".
3. Marcar "Guardei" num mês aumenta o total real da moto.
4. Recarregar a página mantém os dados; o app abre offline depois da primeira visita.
5. Exportar → importar devolve os mesmos dados.
