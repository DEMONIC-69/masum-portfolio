export type InvestmentMode = 'sip' | 'lumpSum';

export interface InvestmentPoint {
  year: number;
  invested: number;
  value: number;
}

export function sipMonthlyGrowth(annualReturn: number) {
  return Math.exp(Math.log1p(annualReturn / 100) / 12);
}

export function projectInvestment(
  mode: InvestmentMode,
  amount: number,
  annualReturn: number,
  years: number,
): InvestmentPoint[] {
  const annualRate = annualReturn / 100;

  if (mode === 'lumpSum') {
    return Array.from({ length: years + 1 }, (_, year) => ({
      year,
      invested: amount,
      value: amount * Math.pow(1 + annualRate, year),
    }));
  }

  const monthlyGrowth = sipMonthlyGrowth(annualReturn);
  const amounts: InvestmentPoint[] = [{ year: 0, invested: 0, value: 0 }];
  let value = 0;

  for (let month = 1; month <= years * 12; month += 1) {
    value = (value + amount) * monthlyGrowth;
    if (month % 12 === 0) {
      amounts.push({ year: month / 12, invested: month * amount, value });
    }
  }

  return amounts;
}
