"use client";

import {
  createOrUpdateInvestment,
  deleteInvestment,
  processWithdrawalPayment,
} from "@/app/admin/actions";
import {
  Investment,
  InvestmentStatus,
  TransformedInvestment,
} from "@/app/data/investmentModel";
import { useToast } from "@/hooks/use-toast";
import {
  buildInitialAmount,
  determineInvestmentCardDisplay,
  formatCurrency,
} from "@/ultils/helpers";
import { Activity, DollarSign, TrendingUp, Users } from "lucide-react";
import { createContext, useContext, useState, useEffect } from "react";
import { useAdmin } from "./admin-provider";
import { INTEREST_RATE } from "@/ultils/constants/investment";

interface InvestmentContextType {
  investments: Investment[];
  setInvestments: React.Dispatch<React.SetStateAction<Investment[]>>;
  beneficiaryInvestments: Investment[];
  setBeneficiaryInvestments: React.Dispatch<React.SetStateAction<Investment[]>>;
  exchangeRates: any;
}

const InvestmentContext = createContext<InvestmentContextType | undefined>(
  undefined
);

interface InvestmentProviderProps {
  children: React.ReactNode;
  investments: {
    investments: Investment[];
    beneficiaryInvestments?: Investment[];
    exchangeRates?: any;
  };
}

export function InvestmentProvider({
  children,
  investments: initialInvestments,
}: InvestmentProviderProps) {
  const [investments, setInvestments] = useState<Investment[]>(
    initialInvestments.investments
  );
  const [beneficiaryInvestments, setBeneficiaryInvestments] = useState<
    Investment[]
  >(initialInvestments.beneficiaryInvestments || []);
  const value = {
    investments,
    setInvestments,
    beneficiaryInvestments,
    setBeneficiaryInvestments,
    exchangeRates: initialInvestments.exchangeRates,
  };

  return (
    <InvestmentContext.Provider value={value}>
      {children}
    </InvestmentContext.Provider>
  );
}

export type UseInvestmentType = ReturnType<typeof useInvestment>;

export function useInvestment() {
  const {
    circleMembers,
    deleteCircleMember,
    onRemoveCircleMember,
    user,
    wallet,
  } = useAdmin();
  const { toast } = useToast();
  const context = useContext(InvestmentContext);

  if (context === undefined) {
    throw new Error("useInvestment must be used within an InvestmentProvider");
  }

  const {
    investments,
    setInvestments,
    beneficiaryInvestments,
    setBeneficiaryInvestments,
    exchangeRates,
  } = context;

  const [_investmentId, setInvestmentId] = useState<string | undefined>("");

  const getInitialAmount = (investment: Investment) => {
    return buildInitialAmount({ investment, user: user as any, circleMembers });
  };

  const isAdmin = user?.role === "admin";
  const transformedInvestment = (investment: Investment) => {
    const {
      initialAmount,
      currentValue,
      profit: profitSoFar,
      interestRate: beneficiaryRate,
      beneficiaries,
      adminUser,
    } = determineInvestmentCardDisplay({
      investment,
      user,
      circleMembers,
      isAdmin,
    });

    const canWithdraw = investment.status === "matured";
    const isForSelf = investment.multiSetupData
      .map((o) => o.userId)
      .includes(user?.id!);

    const startDate = investment.startDate
      ? new Date(investment.startDate)
      : null;
    const duration = investment.duration; // in months
    const endDate = startDate ? new Date(startDate) : null; // clone startDate
    let monthsElapsed = 0;
    if (endDate && startDate) {
      endDate.setMonth(endDate.getMonth() + duration);
      const currentDate = new Date();
      monthsElapsed =
        (currentDate.getFullYear() - startDate.getFullYear()) * 12 +
        (currentDate.getMonth() - startDate.getMonth());
      if (currentDate.getDate() < startDate.getDate()) {
        monthsElapsed--;
      }
    }
    const network = wallet?.network || "TRC20";
    const walletAddress = wallet?.address || "";
    const paymentMethod = "crypto";

    const targetAmount =
      initialAmount * (1 + (beneficiaryRate || 0) / 100) ** duration;

    const totalProfit = targetAmount - initialAmount;

    let progressPercentage = 0;
    if (totalProfit > 0) {
      progressPercentage = (profitSoFar / totalProfit) * 100;
    }

    const verifyingPayment = investment.verifyingPayment || false;

    const updatedBeneficiaries = beneficiaries.map((b) => {
      return {
        ...b,
        currentAmount: b.currentAmount * b.rate,
        amount: b.amount * b.rate,
        adminProfit: b.adminProfit * b.rate,
        currency: b.currency,
      };
    });

    const status =
      !isAdmin && investment.status === "matured"
        ? "active"
        : investment.status;

    return {
      user: investment.user || "unknown user",
      currentAmount: currentValue,
      status,
      canWithdraw,
      id: investment.id,
      name: investment.name,
      isForSelf,
      beneficiaryName: beneficiaries.map((b) => b.name),
      createdByName: adminUser?.name || "Unknown",
      interestRate: investment.interestRate,
      startDate: investment.startDate,
      endDate: endDate ? endDate.toISOString().split("T")[0] : "n/a",
      initialAmount,
      beneficiaryRate,
      monthsElapsed,
      network,
      walletAddress,
      duration,
      paymentMethod,
      multiSetupData: updatedBeneficiaries,
      progressPercentage,
      verifyingPayment,
      profitPaymentsCount: investment.paymentsCount || 0,
      withdrawn_at: investment.withdrawn_at,
    };
  };
  const amountDisplay = (amount?: number) => {
    const currency = user?.currency || "USD";
    return formatCurrency({ amount: amount || 0, currency });
  };

  const onUpdateInvestment = (investment: Investment) => {
    const existing = investments.find((inv) => inv.id === investment.id);
    if (existing) {
      setInvestments((prev) =>
        prev.map((inv) => (inv.id === investment.id ? investment : inv))
      );
    } else {
      setInvestments((prev) => [investment, ...prev]);
    }
  };

  const onSubmit = async (payload?: {
    formData?: any;
    investmentId?: string;
    isAdmin?: boolean; // flag to differentiate admin vs user
  }) => {
    const { formData, investmentId, isAdmin } = payload || {};

    if (formData) {
      const newInvestment = await createOrUpdateInvestment(
        formData,
        investmentId
      );
      onUpdateInvestment(newInvestment);
      setInvestmentId(newInvestment.id);

      if (isAdmin) {
        setBeneficiaryInvestments((prev) =>
          prev.filter((inv) => inv.duration !== Number(formData.duration))
        );
      }
    } else if (isAdmin) {
      const investment_Id = investmentId ? investmentId : _investmentId;
      const investment = investments.find((inv) => inv.id === investment_Id);

      if (investment) {
        try {
          const result = await processWithdrawalPayment(investment);
          if (investment_Id && result.success) {
            updateInvestment(investment_Id, { verifyingPayment: true });
          }
        } catch (error) {
          console.error(error);
        }
      }
    }
  };

  const updateInvestment = (id: string, updates: Partial<Investment>) => {
    const updatedInvestments = investments.map((inv) =>
      inv.id === id ? { ...inv, ...updates } : inv
    );
    setInvestments(updatedInvestments);
  };

  const handleDeleteInvestment = async (id: string) => {
    try {
      await deleteInvestment(id);
      setInvestments((prev) => prev.filter((inv) => inv.id !== id));
      toast({
        title: "Investment deleted",
        description: "The investment has been successfully removed.",
      });
    } catch (error) {
      console.error(error);
      toast({
        title: "Error deleting investment",
        description: "Something went wrong.",
        variant: "destructive",
      });
    }
  };

  const hasAnyInvestment = (id: string, status?: "active" | "closed") => {
    const relevantInvestments = investments.filter((inv) => {
      if (!status) {
        return true;
      }
      return inv.status === status;
    });
    return relevantInvestments.some((inv) => inv.circleMembers.includes(id));
  };

  const removeOrDeleteMember = async (id: string) => {
    const hasClosed = hasAnyInvestment(id, "closed");
    const noInvestment = !hasAnyInvestment(id);

    if (hasClosed) {
      await onRemoveCircleMember(id);
      return;
    }
    if (noInvestment) {
      await deleteCircleMember(id);
      return;
    }
    throw {
      title: "Cannot Remove",
      description:
        "User has an active investment. Please close the investment before removing the user.",
    };
  };

  const buildSummaryCard = (tabStatus: string) => {
    const transformedInvestments = investments.map((investment) =>
      transformedInvestment(investment)
    );

    const noOfUsers = isAdmin ? circleMembers.length : undefined;
    const summaryCards = generateSummaryCard({
      investments: transformedInvestments,
      tabStatus,
      noOfUsers,
      userCurrency: user?.currency || "USD",
    });
    return summaryCards;
  };

  // Transform array of exchange rates to object format
  const transformExchangeRates = (ratesArray: any[]) => {
    if (!Array.isArray(ratesArray)) return null;

    const ratesObject: Record<string, number> = {};
    ratesArray.forEach((item) => {
      ratesObject[item.currency] = item.rate;
    });

    return { rates: ratesObject };
  };

  const buildBeneficiaryInvestments = beneficiaryInvestments.map(
    (inv) => {
      const member = circleMembers.find((member) => member.id === inv.user);
      return {
        name: inv.name,
        duration: inv.duration?.toString(),
        beneficiaries: [
          {
            id: inv.id,
            type: "friend" as const,
            beneficiaryId: member?.id || inv.user,
            beneficiaryName: member?.name || inv.name,
            amount: inv.initialAmount?.toString()!,
            currency: member?.currency!,
            rate: "1",
            percentage: INTEREST_RATE.toString(),
            fromUser: true,
          },
        ],
      };
    }
  );

  return {
    isAdmin,
    investments,
    onUpdateInvestment: onSubmit,
    transformedInvestment,
    getInitialAmount,
    circleMembers,
    updateInvestment,
    wallet,
    removeOrDeleteMember,
    buildSummaryCard,
    amountDisplay,
    handleDelete: handleDeleteInvestment,
    user,
    beneficiaryInvestments: buildBeneficiaryInvestments,
    exchangeRates: transformExchangeRates(exchangeRates),
  };
}

type GenerateSummaryProps = {
  investments: TransformedInvestment[];
  tabStatus: string;
  noOfUsers?: number;
  userCurrency: string;
};

const generateSummaryCard = ({
  investments,
  tabStatus,
  noOfUsers,
  userCurrency,
}: GenerateSummaryProps) => {
  // --- Filter based on tabStatus ---
  let filteredInvestments: TransformedInvestment[] = [];

  if (tabStatus === InvestmentStatus.ACTIVE) {
    filteredInvestments = investments.filter(
      (inv) => inv.status === InvestmentStatus.ACTIVE
    );
  } else if (tabStatus === InvestmentStatus.MATURED) {
    filteredInvestments = investments.filter(
      (inv) => inv.status === InvestmentStatus.MATURED
    );
  } else if (tabStatus === InvestmentStatus.CLOSED) {
    filteredInvestments = investments.filter((inv) =>
      noOfUsers
        ? inv.status === InvestmentStatus.CLOSED ||
          inv.status === InvestmentStatus.MATURED
        : inv.status === InvestmentStatus.CLOSED
    );
  }

  // --- Totals ---
  const totalInvested = filteredInvestments.reduce((sum, inv) => {
    return sum + (inv.initialAmount || 0);
  }, 0);

  const totalCurrentValue = filteredInvestments.reduce(
    (sum, inv) => sum + (inv.currentAmount || 0),
    0
  );

  const totalForClosed =
    tabStatus === InvestmentStatus.CLOSED ? totalCurrentValue : totalInvested;

  const totalProfit = totalCurrentValue - totalInvested;

  const activeInvestments = investments.filter(
    (inv) => inv.status === InvestmentStatus.ACTIVE
  ).length;
  const maturedInvestments = investments.filter(
    (inv) => inv.status === InvestmentStatus.MATURED
  ).length;

  const summaryCards = [
    {
      value: formatCurrency({
        amount:
          tabStatus === InvestmentStatus.CLOSED
            ? totalForClosed
            : totalInvested,
        currency: userCurrency,
      }),
      title:
        tabStatus === InvestmentStatus.CLOSED
          ? "Total Value"
          : "Total Invested",
      description:
        tabStatus === InvestmentStatus.CLOSED
          ? noOfUsers
            ? "Matured & closed"
            : "closed"
          : "Active only",
      Icon: DollarSign,
      iconClass: "text-blue-600 dark:text-blue-400",
      bgClass: "bg-blue-100 dark:bg-blue-900",
    },
    {
      value: formatCurrency({
        amount: totalProfit,
        currency: userCurrency,
      }),
      // title: "Current Value",
      title: "Profit",
      description: `${formatCurrency({
        amount: totalInvested,
        currency: userCurrency,
      })} invested`,
      Icon: TrendingUp,
      iconClass: "text-green-600 dark:text-green-400",
      bgClass: "bg-green-100 dark:bg-green-900",
      trend: true,
    },
    {
      value: activeInvestments,
      title: "Active Investments",
      description: `${maturedInvestments} ready for withdrawal`,
      Icon: Activity,
      iconClass: "text-[#245c1a] dark:text-green-400",
      bgClass: "bg-[#245c1a]/10 dark:bg-green-600/20",
    },
  ];
  if (noOfUsers !== undefined) {
    summaryCards.push({
      value: noOfUsers,
      title: "Circle Members",
      description: "People in your circle",
      Icon: Users,
      iconClass: "text-purple-600 dark:text-purple-400",
      bgClass: "bg-purple-100 dark:bg-purple-900",
    });
  }

  return summaryCards;
};
