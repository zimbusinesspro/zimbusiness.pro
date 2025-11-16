export type UserRole = 'individual' | 'corporate' | 'accountant';

export interface User {
  id: string;
  email: string;
  password: string;
  role: UserRole;
  firstName: string;
  lastName: string;
  bpNumber?: string;
  companyName?: string;
  registrationNumber?: string;
  createdAt: string;
}

export interface TaxReturn {
  id: string;
  userId: string;
  type: 'individual' | 'corporate' | 'vat' | 'paye';
  taxYear: number;
  status: 'draft' | 'submitted' | 'approved' | 'rejected';
  data: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface IncomeTaxData {
  employmentIncome: number;
  businessIncome: number;
  rentalIncome: number;
  investmentIncome: number;
  otherIncome: number;
  allowableDeductions: number;
  medicalAidContributions: number;
  pensionContributions: number;
}

export interface CorporateTaxData {
  companyName: string;
  registrationNumber: string;
  grossIncome: number;
  operatingExpenses: number;
  capitalAllowances: number;
  taxableIncome: number;
  taxPaid: number;
}

export interface VATReturn {
  period: string;
  standardRatedSupplies: number;
  zeroRatedSupplies: number;
  exemptSupplies: number;
  outputVAT: number;
  inputVAT: number;
  netVAT: number;
}

export interface TaxCalculation {
  grossIncome: number;
  taxableIncome: number;
  taxPayable: number;
  effectiveRate: number;
  breakdown: {
    bracket: string;
    amount: number;
    rate: number;
    tax: number;
  }[];
}
