import {
  InvestmentFormType,
  MultiBeneficiary,
} from "@/app/components/investments/InvestmentCreateDialog/AdminCreateInvestmentForm";
import { BeneficiaryInvestmentType } from "@/app/components/investments/InvestmentCreateDialog/BeneficiaryCreateInvestmentForm";
import { CircleMember } from "@/app/components/investments/InvestmentList/CircleMembersList";
import { Investment } from "@/app/data/investmentModel";
import { getDBService } from "@/lib/services/db";

export async function validateSuperUserRequest(req: Request) {
  const token = req.headers.get("Authorization")?.replace("Bearer ", "");
  if (!token) {
    throw new Error("No token found");
  }

  const dbService = await getDBService();
  const user = await dbService.getSuperUserFromToken(token);

  if (!user) {
    throw new Error("Unauthorized");
  }
  return { user, token, dbService };
}

type GetInitialAmountProps = {
  investment: Investment;
  user: {
    id: string;
    name: string;
    email: string;
    created: string;
  };
  circleMembers?: CircleMember[];
};
export const buildInitialAmount = ({
  investment,
  user,
  circleMembers = [],
}: GetInitialAmountProps) => {
  const adminUserInfo: {
    id: string;
    name: string;
    email: string;
    addedAt: string;
  } = {
    id: user?.id!,
    name: user?.name!,
    email: user?.email!,
    addedAt: user?.created!,
  };
  // create circle member

  const fullCircleMembers = investment.circleMembers
    .map((o) => {
      const member = circleMembers.find((m) => m.id === o);
      return member;
    })
    .filter(Boolean);

  const beneficiaries = investment.multiSetupData.map((o) => {
    const member = fullCircleMembers.find((m) => m?.id === o.userId);
    const foundMember = member || adminUserInfo;
    return {
      ...o,
      id: o.userId,
      type: o.userId === adminUserInfo.id ? "self" : "friend",
      name: foundMember.name || foundMember.email,
      beneficiaryName: foundMember.name,
      fromUser: o.fromUser,
    };
  });

  const totalInitialAmount = beneficiaries.reduce(
    (sum: number, b: any) => sum + (Number(b.amount) * Number(b.rate) || 0),
    0
  );

  return {
    initialAmount: investment.initialAmount || totalInitialAmount,
    adminUser: adminUserInfo,
    beneficiaries,
  };
};

export function determineInvestmentCardDisplay({
  investment,
  user,
  circleMembers,
  isAdmin,
}: {
  investment: Investment;
  user: any;
  circleMembers: CircleMember[];
  isAdmin: boolean;
}) {
  let {
    adminUser,
    initialAmount: totalInitialAmount,
    beneficiaries,
  } = buildInitialAmount({
    investment,
    user: isAdmin ? user : user.expand.admin,
    circleMembers,
  });

  //compute the admin cut

  const _beneficiaries = beneficiaries.map((b) => {
    const adminCutPercentage = investment.interestRate! - b.percentage;
    const _currentAmount =
      b.amount * (1 + b.percentage / 100) ** (investment.paymentsCount || 0);
    const adminProfit =
      b.amount * (adminCutPercentage / 100) ** (investment.paymentsCount || 0);

    return {
      ...b,
      currentAmount: _currentAmount,
      adminProfit: investment.paymentsCount ? adminProfit : 0,
    };
  });

  const beneficiary = _beneficiaries.find((b) => b.id === user?.id);

  let currentValue = investment.currentAmount || totalInitialAmount;
  let profit = (currentValue || 0) - (totalInitialAmount || 0);

  return {
    initialAmount: isAdmin ? totalInitialAmount || 0 : beneficiary?.amount || 0,
    currentValue: isAdmin ? currentValue : beneficiary?.currentAmount! || 0,
    profit: isAdmin
      ? profit
      : beneficiary?.currentAmount! - beneficiary?.amount!,
    interestRate: isAdmin ? investment.interestRate : beneficiary?.percentage,
    beneficiaries: _beneficiaries,
    adminUser,
  };
}

export const formatCurrency = ({
  amount,
  currency = "USD",
}: {
  amount: number;
  currency?: string;
}) => {
  const localeMap: Record<string, string> = {
    USD: "en-US",
    EUR: "de-DE",
    GBP: "en-GB",
    NGN: "en-NG",
    CAD: "en-CA",
    AUD: "en-AU",
    JPY: "ja-JP",
    INR: "en-IN",
    CNY: "zh-CN",
  };

  const locale = localeMap[currency] || "en-US";

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
  }).format(amount);
};

export function getTotalInDollars(
  multiSetup: MultiBeneficiary[],
  exchangeRates: Record<string, number> = {}
) {
  const totalInDollars = multiSetup
    .map((b) => {
      const amount = Number(b.amount || "0");
      const rate = Number(b.rate || "1");
      const currency = b.currency || "USD";

      // get exchange rate safely
      const exchangeRate = exchangeRates?.[currency] ?? 1;
      let initialAmount = 0;

      if (rate === 1 && currency !== "USD") {
        initialAmount = amount * (1 / exchangeRate);
      } else {
        initialAmount = amount * rate;
      }
      return initialAmount;
    })
    .reduce((total, value) => total + value, 0);

  return totalInDollars;
}

export function formatInvestments(investments: any) {
  const formattedInvestments = investments?.map((inv: any) => {
    const circleMembers =
      inv.beneficiaries
        ?.filter((b: any) => b.userId !== inv.user)
        .map((b: any) => b.userId) || [];

    const multiSetupData = inv.beneficiaries.map((b: any) => ({
      ...b,
      fromUser: b.beneficiary_initiated,
    }));

    return {
      id: inv.id,
      name: inv.name,
      initialAmount: inv.initial_amount,
      currentAmount: inv.initial_amount + inv.total_profit,
      duration: inv.duration,
      interestRate: inv.interest_rate,
      startDate: inv.start_date,
      status: inv.status,
      createdAt: inv.created,
      updatedAt: inv.updated,
      verifyingPayment: Boolean(inv.withdrawal_request),
      paymentsCount: inv.profit_payments_count,
      withdrawnAt: inv.withdrawn_at,
      circleMembers,
      user: inv.user,
      multiSetupData,
    };
  });

  return formattedInvestments;
}

export function buildInvestment({
  mode,
  selectedInvestmentId,
  investments,
  isAdmin,
  getInitialAmount,
}: {
  mode: "initial" | "notification";
  selectedInvestmentId?: string;
  investments: Investment[];
  isAdmin?: boolean;
  getInitialAmount: (investment: Investment) => {
    beneficiaries: any;
  };
}): InvestmentFormType | BeneficiaryInvestmentType | undefined {
  let investment;

  if (mode === "initial") {
    investment = investments.find((inv) => inv.id === selectedInvestmentId);
  } else if (mode === "notification") {
    investment = investments.find((inv) => inv.status === "initialize");
  }

  if (!investment) return undefined;

  const { beneficiaries } = getInitialAmount(investment);

  // Admin (multi-beneficiary / circle)
  if (isAdmin) {
    return {
      id: investment.id,
      name: investment.name,
      duration: investment.duration.toString(),
      beneficiaries: beneficiaries.map((b: any) => ({
        id: b.userId,
        type: b.type as "self" | "friend",
        beneficiaryId: b.userId,
        beneficiaryName: b.name,
        amount: b.amount.toString(),
        percentage: b.percentage.toString(),
        currency: b.currency,
        rate: b.rate.toString(),
        fromUser: b.fromUser,
      })),
    } as InvestmentFormType;
  }

  // Regular user (single-beneficiary)
  const beneficiary = beneficiaries?.[0];
  return {
    duration: investment.duration.toString(),
    amount: beneficiary?.amount?.toString() || "0",
  } as BeneficiaryInvestmentType;
}
