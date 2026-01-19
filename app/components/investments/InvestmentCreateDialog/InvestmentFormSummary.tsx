"use client";

import { formatCurrency, getTotalInDollars } from "@/ultils/helpers";
import { useInvestment } from "@/contexts/investment-context";
import { InvestmentFormType } from "./AdminCreateInvestmentForm";



type InvestmentSummaryProps = {
  investment: InvestmentFormType;
  detailed?: boolean;
};

export function InvestmentFormSummary({
  investment,
  detailed,
}: InvestmentSummaryProps) {
  const { name, duration, beneficiaries } = investment;
  const { amountDisplay } = useInvestment();

  const getTotal = getTotalInDollars(beneficiaries);


  // Common summary fields
  const fields = [
    { label: "Investment Group", value: name },
    { label: "Total Amount", value: amountDisplay(getTotal) },
    { label: "Beneficiaries", value: `${beneficiaries?.length} people` },
    { label: "Duration", value: `${duration} months` },
  ];

  const getBeneficiaryTotal = (b: any) => {
    const amount = parseFloat(b.amount || "0");
    const rate = parseFloat(b.rate || "1");
    return amount * rate;
  };

  return (
    <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
      <h4 className="font-medium mb-2 text-sm md:text-base">
        Investment Summary
      </h4>
      <div className="space-y-1 text-xs md:text-sm">
        {fields.map((field) => (
          <div key={field.label} className="flex justify-between items-center">
            <span>{field.label}:</span>
            <span className="font-medium">{field.value}</span>
          </div>
        ))}

        {/* Extra details if detailed = true */}
        {detailed && beneficiaries.length > 0 && (
          <div className="mt-2 pt-2 border-t">
            <div className="text-xs space-y-1">
              {beneficiaries.map((beneficiary,index) => (
                <div key={index} className="flex justify-between">
                  <span>{beneficiary.beneficiaryName}:</span>
                  <span>
                    {amountDisplay(getBeneficiaryTotal(beneficiary))}{" "}
                    @ {beneficiary.percentage}%
                  </span>

                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}