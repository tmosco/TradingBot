export const InvestmentStatus = {
  ACTIVE: "active",
  MATURED: "matured",
  CLOSED: "closed",
  INITIALIZE: "initialize",
  INACTIVE:"inactive"
} as const;

// Type of the values of InvestmentStatus
export type InvestmentStatusType =
  (typeof InvestmentStatus)[keyof typeof InvestmentStatus];

// models/investmentModel.ts
export interface Investment {
  id: string;
  name: string;
  initialAmount?: number;
  currentAmount?: number;
  duration: number; // in months
  interestRate?: number; // monthly rate (10% for creator, custom for beneficiary)
  startDate?: string;
  status: InvestmentStatusType;
  createdAt?: string;
  updateAt?: string;
  verifyingPayment?: boolean;
  paymentsCount?: number;
  withdrawn_at?: string;
  withdrawal_request?: string;
  user?: string;
  // Circle-related fields
  circleMembers: string[];
  // Add multi-setup data
  multiSetupData: {
    currency:string;
    rate:number;
    userId: string;
    amount: number;
    percentage: number;
    fromUser:boolean;
  }[];
}

export type TransformedInvestment = {
  id: string;
  name: string;
  status: InvestmentStatusType;
  startDate?: string;
  endDate?: string;
  duration?: number;
  monthsElapsed?: number;
  progressPercentage?: number;
  beneficiaryRate?: number;
  paymentMethod?: string;
  network?: string;
  walletAddress?: string;
  verifyingPayment?: boolean;
  profitPaymentsCount?: number;
  withdrawn_at?: string | null;
  canWithdraw?: boolean;
  isForSelf?: boolean;
  createdByName?: string;
  beneficiaryName?: string | string[];
  adminName?: string;
  initialAmount?: number;
  currentAmount?: number;
  profitSoFar?: number;
  totalProfit?: number;
  multiSetupData?: any[];
  interestRate?: number;
  user?: string;
};
