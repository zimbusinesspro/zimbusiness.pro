import { INCOME_TAX_BRACKETS, CORPORATE_TAX_RATE, VAT_RATE, CAPITAL_GAINS_TAX_RATE } from './rates';
import { TaxCalculation } from '@/types';

export function calculateIncomeTax(taxableIncome: number): TaxCalculation {
  let taxPayable = 0;
  const breakdown: TaxCalculation['breakdown'] = [];

  for (let i = 0; i < INCOME_TAX_BRACKETS.length; i++) {
    const bracket = INCOME_TAX_BRACKETS[i];
    const nextBracket = INCOME_TAX_BRACKETS[i + 1];

    if (taxableIncome > bracket.min) {
      const taxableInBracket = nextBracket
        ? Math.min(taxableIncome, nextBracket.min) - bracket.min
        : taxableIncome - bracket.min;

      const taxInBracket = (taxableInBracket * bracket.rate) / 100;
      taxPayable += taxInBracket;

      if (taxableInBracket > 0) {
        breakdown.push({
          bracket: `$${bracket.min.toLocaleString()} - ${nextBracket ? `$${nextBracket.min.toLocaleString()}` : 'above'}`,
          amount: taxableInBracket,
          rate: bracket.rate,
          tax: taxInBracket,
        });
      }
    }
  }

  return {
    grossIncome: taxableIncome,
    taxableIncome,
    taxPayable: Math.round(taxPayable * 100) / 100,
    effectiveRate: taxableIncome > 0 ? (taxPayable / taxableIncome) * 100 : 0,
    breakdown,
  };
}

export function calculateCorporateTax(taxableIncome: number, rate: number = CORPORATE_TAX_RATE): number {
  return Math.round((taxableIncome * rate) / 100 * 100) / 100;
}

export function calculateVAT(amount: number, isInclusive: boolean = false): {
  amount: number;
  vat: number;
  total: number;
} {
  if (isInclusive) {
    const vat = (amount * VAT_RATE) / (100 + VAT_RATE);
    return {
      amount: amount - vat,
      vat: Math.round(vat * 100) / 100,
      total: amount,
    };
  } else {
    const vat = (amount * VAT_RATE) / 100;
    return {
      amount,
      vat: Math.round(vat * 100) / 100,
      total: amount + vat,
    };
  }
}

export function calculateCapitalGainsTax(capitalGain: number): number {
  return Math.round((capitalGain * CAPITAL_GAINS_TAX_RATE) / 100 * 100) / 100;
}

export function calculateNetVAT(outputVAT: number, inputVAT: number): {
  netVAT: number;
  status: 'payable' | 'refundable';
} {
  const netVAT = outputVAT - inputVAT;
  return {
    netVAT: Math.abs(Math.round(netVAT * 100) / 100),
    status: netVAT >= 0 ? 'payable' : 'refundable',
  };
}

export function calculatePAYE(monthlyIncome: number): number {
  const annualIncome = monthlyIncome * 12;
  const annualTax = calculateIncomeTax(annualIncome).taxPayable;
  return Math.round((annualTax / 12) * 100) / 100;
}
