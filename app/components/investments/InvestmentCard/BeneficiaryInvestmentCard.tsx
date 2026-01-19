"use client";

import { Investment, TransformedInvestment } from "@/app/data/investmentModel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useInvestment } from "@/contexts/investment-context";
import { Edit, PauseCircle, Trash2 } from "lucide-react";
import { AppDialogRef, ApplicationDialog } from "../../dialog";
import { useRef, useState } from "react";

type BeneficiaryInvestmentCardProps = {
  investment: Investment;
  onEdit?: () => void;
};

export const BeneficiaryInvestmentCard = ({
  investment: defaultInvestment,
  onEdit,
}: BeneficiaryInvestmentCardProps) => {
  const { transformedInvestment, amountDisplay, handleDelete } =
    useInvestment();
  const investment: TransformedInvestment =
    transformedInvestment(defaultInvestment);
  const confirmationDialogRef = useRef<AppDialogRef>(null);
  const [isDisabled, setIsDisabled] = useState(false);

  const profit =
    (investment.currentAmount || 0) - (investment.initialAmount || 0);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const onDelete = async () => {
    try {
      setIsDisabled(true);
      await handleDelete?.(investment.id);
      confirmationDialogRef.current?.close();
    } catch (error) {
      console.error(error);
      setIsDisabled(false);
    }
  };

  const isInitialized = investment.status === "initialize";
  const isInactive = investment.status === "inactive";

  return (
    <>
      <Card className="transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 cursor-pointer">
        <CardHeader className="pb-3 md:pb-4">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
            {/* LEFT SIDE (Title + Info) */}
            <div className="flex items-start gap-2 md:gap-3 min-w-0 flex-1">
              <div className="min-w-0 flex-1">
                <CardTitle className="text-base md:text-lg flex items-center gap-2 flex-wrap">
                  <span className="truncate">{investment.name}</span>
                  <PauseCircle className="w-4 h-4 text-yellow-800 dark:text-yellow-200" />
                  {isInitialized && (
                    <Badge
                      variant="secondary"
                      className="text-xs flex-shrink-0"
                    >
                      From {investment.createdByName}
                    </Badge>
                  )}
                </CardTitle>

                <CardDescription className="flex flex-col md:flex-row md:items-center gap-1 md:gap-2 mt-1 text-xs md:text-sm">
                  {investment.startDate ? (
                    <span className="whitespace-nowrap">
                      {formatDate(investment.startDate)} -{" "}
                      {formatDate(investment.endDate || "")}
                    </span>
                  ) : (
                    <span className="text-gray-500 italic">N/A</span>
                  )}

                  <Badge
                    variant="outline"
                    className={`w-fit ${
                      isInactive
                        ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                        : "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
                    }`}
                  >
                    inactive
                  </Badge>
                </CardDescription>
              </div>
            </div>

            {/* RIGHT SIDE (Buttons for Beneficiary) */}
            {isInactive && (
              <div className="flex flex-wrap md:flex-nowrap items-center gap-2 md:gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-1 w-full md:w-auto"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit?.();
                  }}
                >
                  <Edit className="w-4 h-4" />
                  Edit
                </Button>

                <Button
                  variant="destructive"
                  size="sm"
                  className="flex items-center gap-1 w-full md:w-auto"
                  onClick={(e) => {
                    e.stopPropagation();
                    confirmationDialogRef.current?.open();
                  }}
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </Button>
              </div>
            )}
          </div>
        </CardHeader>

        {/* BODY SECTION */}
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {/* Initial Amount */}
            <div>
              <p className="text-xs md:text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                Initial Amount
              </p>
              <p className="text-lg md:text-xl font-bold text-gray-900 dark:text-white">
                {amountDisplay(investment.initialAmount)}
              </p>
            </div>

            {/* Current Value */}
            <div>
              <p className="text-xs md:text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                Current Value
              </p>
              <div className="space-y-1">
                <p className="text-lg md:text-xl font-bold text-green-600 dark:text-green-400">
                  {amountDisplay(investment.currentAmount)}
                </p>
                <p className="text-xs md:text-sm text-green-600 dark:text-green-400">
                  +{amountDisplay(profit)} profit
                </p>
              </div>
            </div>

            {/* Rate & Duration */}
            <div>
              <p className="text-xs md:text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                {isInactive ? "Duration" : "Rate & Duration"}
              </p>
              {isInactive ? (
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {`${investment.duration} months`}
                </span>
              ) : (
                <div className="space-y-1 md:space-y-2">
                  <div className="flex justify-between text-xs md:text-sm">
                    {`${investment.beneficiaryRate}% monthly`}
                    <span className="font-medium">
                      {`${investment.profitPaymentsCount}/${investment.duration} months`}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Progress Section */}
            <div>
              <p className="text-xs md:text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                Progress
              </p>
              <div className="space-y-1 md:space-y-2">
                <Progress
                  value={0}
                  className="h-2 bg-gray-200 dark:bg-gray-700 [&>*]:bg-gray-400 dark:[&>*]:bg-gray-600"
                />
                <div className="flex justify-between text-xs md:text-sm">
                  <span className="text-gray-500 italic dark:text-gray-400 font-medium">
                    Not started
                  </span>
                  <span className="text-yellow-500 flex items-center gap-1 dark:text-yellow-400">
                    <PauseCircle className="w-3 h-3" />
                    {isInactive ? "Awaiting approval" : "Awaiting activation"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Delete Confirmation (only for beneficiary) */}
      {isInactive && (
        <ApplicationDialog
          isDisabled={isDisabled}
          componentType="dialog"
          title="Delete Investment"
          description="This action cannot be undone."
          icon="alert-triangle"
          onSubmit={onDelete}
          ref={confirmationDialogRef}
          maxWidth="sm"
          submitButtonProps={{ content: "Confirm" }}
        >
          <DeleteInvestmentForm investmentName={investment.name} />
        </ApplicationDialog>
      )}
    </>
  );
};

type DeleteInvestmentFormProps = {
  investmentName?: string;
};

function DeleteInvestmentForm({ investmentName }: DeleteInvestmentFormProps) {
  return (
    <div className="space-y-6">
      <p className="text-gray-600 text-sm leading-relaxed">
        Are you sure you want to delete{" "}
        <span className="font-semibold text-red-600">
          {investmentName ? `${investmentName} investment` : "this investment"}
        </span>
        ? This action cannot be undone.
      </p>
    </div>
  );
}
