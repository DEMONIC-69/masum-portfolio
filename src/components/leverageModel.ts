export const startingEquity = 100;
export const brokerLoan = 100;
export const startingPosition = startingEquity + brokerLoan;
export const minStockMove = -50;
export const maxStockMove = 25;
export const chartMaximum = startingPosition * (1 + maxStockMove / 100);
export const exampleStockMove = -10;

export function calculateLeverage(stockMove: number) {
  const position = startingPosition + startingPosition * stockMove / 100;
  const equity = position - brokerLoan;
  return {
    position,
    equity,
    equityReturn: (equity - startingEquity) * 100 / startingEquity,
  };
}
