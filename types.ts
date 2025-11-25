export enum PaymentFrequency {
  DAILY = 'Diário',
  WEEKLY = 'Semanal',
  MONTHLY = 'Mensal'
}

export type UserRole = 'admin' | 'employee';

export type PaymentMethod = 'pix' | 'money';

export interface Installment {
  number: number;
  amount: number;
  dueDate: string;
  status: 'pending' | 'paid' | 'late';
  paymentMethod?: PaymentMethod;
  paidAt?: string;
  penalty?: number;
}

export interface ClientLoan {
  id: string;
  name: string;
  rg: string;
  cpf: string;
  address: string;
  phone: string;
  loanDate: string;
  originalAmount: number;
  interestRate: number; // Percentage
  totalAmount: number; // Calculated with interest
  paymentPlan: PaymentFrequency;
  numberOfInstallments: number;
  installments: Installment[];
  status: 'active' | 'paid' | 'late';
}

export interface AIAnalysisResult {
  type: 'contract' | 'risk' | 'schedule';
  content: string;
}