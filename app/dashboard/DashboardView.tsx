"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Activity, Plus, Wallet, XCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Investment, InvestmentStatus } from "@/app/data/investmentModel";
import { useInvestment } from "@/contexts/investment-context";

import { Button } from "@/components/ui/button";
import { AppDrawerRef } from "../components/dialog";
import { InvestmentCard } from "../components/investments/InvestmentCard";
import { BeneficiaryInvestmentCard } from "../components/investments/InvestmentCard/BeneficiaryInvestmentCard";
import {
  BeneficiaryInvestmentForm,
  BeneficiaryInvestmentType,
} from "../components/investments/InvestmentCreateDialog/BeneficiaryCreateInvestmentForm";
import { CreateInvestmentDialog } from "../components/investments/InvestmentCreateDialog/CreateInvestmentDialog";
import { InvestmentSummary } from "../components/investments/InvestmentList/InvestmentSummary";

type InvestmentListProps = {};

export const DashboardView = ({}: InvestmentListProps) => {
  const { investments, user } = useInvestment();
  const [selectedInvestmentId, setSelectedInvestmentId] = useState("");
  const [tabStatus, setTabStatus] = useState<string>("active");
  const statuses: string[] = ["active", "closed", "all"];

  const appDrawerRef = useRef<AppDrawerRef | null>(null);

  const onDrawerOpen = () => {
    appDrawerRef.current?.open();
  };

  // const onEditInvestment = (investmentToEdit: Investment) => {
  //     setSelectedInvestmentId(investmentToEdit.id);
  //     onDrawerOpen();
  // };

  const onEditInvestment = (investmentToEdit: Investment) => {
    setSelectedInvestmentId(investmentToEdit.id);
  };

  useEffect(() => {
    if (selectedInvestmentId) {
      appDrawerRef.current?.open();
    }
  }, [selectedInvestmentId]);

  const onClose = () => {
    setSelectedInvestmentId("");
    appDrawerRef.current?.close();
  };

  const onCreateInvestment = () => {
    setSelectedInvestmentId("");
    onDrawerOpen();
  };

  const isInactive = investments.some(
    (investment) =>
      investment.status === InvestmentStatus.INACTIVE ||
      investment.status === InvestmentStatus.INITIALIZE
  );

  return (
    <>
      {/* Header */}
      <div className="flex flex-col space-y-4 mb-6 md:mb-8 md:flex-row md:items-center md:justify-between md:space-y-0">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
            Investment Manager
          </h1>
          <p className="text-sm md:text-base text-gray-600 dark:text-gray-300">
            Manage your USDT investments and track compound growth
          </p>
        </div>
        <Button
          onClick={onCreateInvestment}
          className="bg-[#245c1a] hover:bg-[#1a4513] dark:bg-green-600 dark:hover:bg-green-700 flex items-center justify-center gap-2 h-11 md:h-10"
          size="default"
          disabled={isInactive}
        >
          <Plus className="w-4 h-4" />
          New Investment
        </Button>
      </div>

      {/* Overview Cards */}
      <InvestmentSummary tabStatus={tabStatus} />
      <Tabs value={tabStatus} onValueChange={setTabStatus} className="mb-6">
        <TabsList className="grid w-full grid-cols-3 h-12 md:h-10">
          {statuses.map((status) => (
            <TabsTrigger
              key={status}
              value={status}
              onClick={() => setTabStatus(status)}
              className="text-xs md:text-sm"
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </TabsTrigger>
          ))}
        </TabsList>
        {statuses.map((status) => {
          const filteredInvestments = investments.filter((investment) => {
            const displayStatus = investment.status;
            if (status === "all") {
              return (
                displayStatus === "active" ||
                displayStatus === "closed" ||
                displayStatus === "inactive" ||
                displayStatus === "matured" ||
                displayStatus === "initialize"
              );
            }
            if (status === "active") {
              return displayStatus === "active" || displayStatus === "matured";
            }
            if (status === "closed") {
              return displayStatus === "closed";
            }
            return displayStatus === status;
          });
          return (
            <TabsContent key={status} value={status} className="mt-4 md:mt-6">
              <InvestmentTabContent
                status={status as "active" | "closed" | "all"}
                isEmpty={filteredInvestments.length === 0}
              >
                {filteredInvestments.map((investment) => {
                  const isUserCreated = investment.user === user?.id;
                  const isInitialized =
                    investment.status === InvestmentStatus.INITIALIZE;
                  if (isInitialized || isUserCreated) {
                    return (
                      <BeneficiaryInvestmentCard
                        key={investment.id}
                        investment={investment}
                        onEdit={() => onEditInvestment(investment)}
                      />
                    );
                  }

                  return (
                    <InvestmentCard
                      key={investment.id}
                      investment={investment}
                      onClick={() => onEditInvestment(investment)}
                      onEdit={() => onEditInvestment(investment)}
                      onTabStatus={setTabStatus}
                    />
                  );
                })}
              </InvestmentTabContent>
            </TabsContent>
          );
        })}
      </Tabs>
      {/* Create Investment Drawer  onClose, - Fixed Scrolling for All Screen Sizes */}
      <CreateInvestmentDialog
        key={selectedInvestmentId || "newInvestment"}
        ref={appDrawerRef}
        title="Create an Investment"
        description="Create a new USDT investment and watch your earnings grow with compound interest."
        selectedInvestmentId={selectedInvestmentId}
        onClose={onClose}
        onTabChange={setTabStatus}
        submitButtonText="Create Investment"
      >
        {({ onChange, ref, buildInitialInvestment }) => (
          <BeneficiaryInvestmentForm
            ref={ref}
            onChange={onChange}
            initialInvestment={
              buildInitialInvestment() as BeneficiaryInvestmentType
            }
          />
        )}
      </CreateInvestmentDialog>
    </>
  );
};

type InvestmentTabContenttProps = {
  children: React.ReactNode;
  isEmpty?: boolean;
  status: "active" | "closed" | "all";
};

export const InvestmentTabContent = ({
  children,
  isEmpty,
  status,
}: InvestmentTabContenttProps) => {
  const content = {
    active: {
      title: "No Active Investments",
      description: `You don’t have any active investments yet. Start your first investment to begin growing your earnings.`,
      icon: {
        component: Activity,
        className: "text-blue-600 dark:text-blue-400",
        bgClass: "bg-blue-100 dark:bg-blue-900/20",
      },
    },
    closed: {
      title: "No Closed Investments",
      description: `You don’t have any closed investments yet. Once your investments are fully completed, they will appear here.`,
      icon: {
        component: XCircle,
        className: "text-gray-600 dark:text-gray-400",
        bgClass: "bg-gray-100 dark:bg-gray-800",
      },
    },
    all: {
      title: "No Investments Yet",
      description: `You haven’t made any investments yet. Start your investment journey today and grow your funds with secure returns.`,
      icon: {
        component: Wallet,
        className: "text-blue-600 dark:text-blue-400",
        bgClass: "bg-blue-100 dark:bg-blue-900/20",
      },
    },
  };

  const item = content[status];
  const Icon = item.icon.component;

  return (
    <div className="grid gap-4 md:gap-6">
      {isEmpty ? (
        <div className="text-center py-8 md:py-12">
          <div
            className={`mx-auto w-16 h-16 md:w-24 md:h-24 ${item.icon.bgClass} rounded-full flex items-center justify-center mb-4`}
          >
            <Icon
              className={`w-8 h-8 md:w-12 md:h-12 ${item.icon.className}`}
            />
          </div>
          <h3 className="text-base md:text-lg font-semibold text-gray-900 dark:text-white mb-2">
            {item.title}
          </h3>
          <p className="text-sm md:text-base text-gray-500 dark:text-gray-400 mb-4 md:mb-6 max-w-md mx-auto px-4">
            {item.description}
          </p>
        </div>
      ) : (
        <>{children}</>
      )}
    </div>
  );
};
