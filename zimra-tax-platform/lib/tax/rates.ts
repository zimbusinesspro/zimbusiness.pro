// ZIMRA Tax Rates for 2024/2025
// Source: Zimbabwe Revenue Authority

export const INCOME_TAX_BRACKETS = [
  { min: 0, max: 60000, rate: 0, description: 'Tax-free threshold' },
  { min: 60000, max: 180000, rate: 20, description: '20% on income above $60,000' },
  { min: 180000, max: 360000, rate: 25, description: '25% on income above $180,000' },
  { min: 360000, max: 600000, rate: 30, description: '30% on income above $360,000' },
  { min: 600000, max: Infinity, rate: 40, description: '40% on income above $600,000' },
];

export const CORPORATE_TAX_RATE = 24; // 24% for most companies
export const SPECIAL_MINING_LEASE_RATE = 15; // 15% for special mining leases
export const VAT_RATE = 15; // 15% VAT (Value Added Tax)
export const VAT_REGISTRATION_THRESHOLD = 60000; // $60,000 annual turnover

export const WITHHOLDING_TAX_RATES = {
  dividends: 10,
  interest: 15,
  royalties: 15,
  fees: 10,
  rent: 10,
};

export const CAPITAL_GAINS_TAX_RATE = 20; // 20% on capital gains

export const PRESUMPTIVE_TAX_RATES = [
  { min: 0, max: 12000, amount: 120 },
  { min: 12000, max: 24000, amount: 240 },
  { min: 24000, max: 36000, amount: 360 },
  { min: 36000, max: 60000, amount: 600 },
];

export const TAX_DEADLINES = {
  individual: {
    filing: 'March 31',
    payment: 'March 31',
  },
  corporate: {
    filing: '120 days after year-end',
    payment: '120 days after year-end',
  },
  vat: {
    filing: '25th of following month',
    payment: '25th of following month',
  },
  paye: {
    filing: '10th of following month',
    payment: '10th of following month',
  },
};
