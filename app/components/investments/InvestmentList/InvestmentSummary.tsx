"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useInvestment } from "@/contexts/investment-context";


type InvestmentSummaryProps = {
  tabStatus: string;
};

export const InvestmentSummary = ({
  tabStatus,
}: InvestmentSummaryProps) => {
  const { buildSummaryCard, isAdmin } = useInvestment();
  const summaryCards = buildSummaryCard(tabStatus)

  return (
    <div className={`grid grid-cols-2 md:grid-cols-2 lg:grid-cols-${isAdmin ? 4 : 3} gap-3 md:gap-6 mb-6 md:mb-8`}>
      {summaryCards.map(
        (
          { title, value, description, Icon, iconClass, bgClass, trend },
          idx
        ) => (
          <Card key={idx}>
            <CardContent className="p-4 md:p-6">
              <div className="flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <p className="text-xs md:text-sm font-medium text-gray-600 dark:text-gray-400 truncate">
                    {title}
                  </p>
                  <p
                    className={`text-lg md:text-2xl font-bold ${trend
                      ? "text-green-600 dark:text-green-400"
                      : "text-gray-900 dark:text-white"
                      } truncate`}
                  >
                    {value}
                  </p>
                </div>
                <div
                  className={`p-2 md:p-3 rounded-full flex-shrink-0 ml-2 ${bgClass}`}
                >
                  <Icon className={`w-4 h-4 md:w-6 md:h-6 ${iconClass}`} />
                </div>
              </div>
              {description && (
                <div className="mt-1 md:mt-2">
                  <span className="text-xs md:text-sm text-gray-500 dark:text-gray-400">
                    {description}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>
        )
      )}
    </div>
  );
};


