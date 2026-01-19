"use client";

import { Button } from "@/components/ui/button";
import { useInvestment } from "@/contexts/investment-context";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft } from "lucide-react";
import { useRef, useState } from "react";
import { AppDrawerRef, ApplicationDialog } from "../../dialog";
import { BeneficiaryInvestmentType } from "./BeneficiaryCreateInvestmentForm";
import { InvestmentFormType } from "./AdminCreateInvestmentForm";
import { buildInvestment } from "@/ultils/helpers";

interface StepBasedText {
  details: string;
  payment: string;
}

type TitleOrDescription = string | StepBasedText;

type InvestmentFormRefProps = {
  investmentData: () =>
    | InvestmentFormType
    | BeneficiaryInvestmentType
    | undefined;
  reset: () => void;
  validate: () => boolean;
};

interface CreateInvestmentDialogProps {
  selectedInvestmentId?: string;
  onClose: () => void;
  onTabChange: (tab: string) => void;
  ref: React.RefObject<AppDrawerRef | null>;
  title: TitleOrDescription;
  description: TitleOrDescription;
  showBackButton?: boolean;
  submitButtonText?: string;
  secondarySubmitButtonText?: string;
  children: (params: {
    buildInitialInvestment: () =>
      | InvestmentFormType
      | BeneficiaryInvestmentType
      | undefined;
    onChange: (valid: boolean) => void;
    ref: React.RefObject<InvestmentFormRefProps | null>;
    newInvestment: any;
    paymentStep: "details" | "payment";
  }) => React.ReactNode;
}

export const CreateInvestmentDialog = ({
  ref,
  title,
  description,
  selectedInvestmentId = "",
  onClose,
  onTabChange,
  showBackButton = false,
  submitButtonText = "Proceed",
  secondarySubmitButtonText = "Submit",
  children,
}: CreateInvestmentDialogProps) => {
  const { toast } = useToast();
  const { getInitialAmount, investments, onUpdateInvestment, isAdmin } =
    useInvestment();
  const [paymentStep, setPaymentStep] = useState<"details" | "payment">(
    selectedInvestmentId ? "payment" : "details"
  );

  const investmentFormRef = useRef<InvestmentFormRefProps>(null);
  const [isDisabled, setIsDisabled] = useState(!Boolean(selectedInvestmentId));
  const [newInvestment, setNewInvestment] = useState<
    InvestmentFormType | BeneficiaryInvestmentType | undefined
  >(buildInitialInvestment());

  const hasBackButton = newInvestment?.id && showBackButton; 

  const resolveText = (text: TitleOrDescription) => {
    if (typeof text === "string") return text;
    return text[paymentStep];
  };

  const resolvedTitle = resolveText(title);
  const resolvedDescription = resolveText(description);

  const headerButton =
    hasBackButton && paymentStep === "payment" ? (
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setPaymentStep("details")}
        className="mr-2 p-1 h-8 w-8"
      >
        <ArrowLeft className="w-4 h-4" />
      </Button>
    ) : null;

  const submitButtonProps =
    paymentStep === "details"
      ? { content: submitButtonText }
      : { content: secondarySubmitButtonText };

  const onChange = (valid: boolean) => setIsDisabled(!valid);

  const validateInvestmentForm = () => {
    if (!investmentFormRef.current) {
      throw new Error("investmentFormRef is not set");
    }
    const isValid = investmentFormRef.current.validate();
    if (!isValid) {
      throw new Error("Form has errors!");
    }
    const { investmentData } = investmentFormRef.current;
    const result = investmentData();
    if (!result) {
      throw new Error("Form data is invalid");
    }
    return result;
  };

  const handleAdminSubmit = async () => {
    try {
      if (paymentStep === "details") {
        const formData = validateInvestmentForm();
        setNewInvestment(formData);
        setIsDisabled(true);

        await onUpdateInvestment({
          formData,
          investmentId: selectedInvestmentId || formData?.id,
          isAdmin: true,
        });

        onTabChange("all");
        setPaymentStep("payment");

        toast({
          title: "Investment Created",
          description:
            "Your investment details have been saved. Proceed to payment.",
        });
      } else {
        setIsDisabled(true);

        await onUpdateInvestment({
          investmentId: selectedInvestmentId,
          isAdmin: true,
        });

        onTabChange!("pending");
        setPaymentStep("details");
        onClose();

        toast({
          title: "Processing Deposit",
          description:
            "Your payment is being verified. You’ll receive an update shortly.",
        });
      }
    } catch (error: any) {
      console.error(error);
      toast({
        title: "Error",
        description:
          error?.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
      setIsDisabled(false);
    } finally {
      setIsDisabled(false);
    }
  };

  const handleUserSubmit = async () => {
    try {
      setIsDisabled(true);

      const formData = validateInvestmentForm();
      setNewInvestment(formData);

      if (selectedInvestmentId) {
        // Update existing investment
        await onUpdateInvestment({
          formData,
          investmentId: selectedInvestmentId,
        });
        onTabChange("all");
        toast({
          title: "Investment Updated",
          description:
            "Your investment details have been updated successfully.",
        });
      } else {
        // Create new investment
        await onUpdateInvestment({
          formData,
        });

        toast({
          title: "Investment Created",
          description: "Your investment details have been saved.",
        });
      }

      onTabChange("all");
      onClose();
    } catch (error: any) {
      console.error(error);
      toast({
        title: "Error",
        description:
          error?.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsDisabled(false);
    }
  };



  function buildInitialInvestment() {
    return buildInvestment({
      mode: "initial",
      selectedInvestmentId,
      investments,
      isAdmin,
      getInitialAmount,
    });
  }
  return (
    <ApplicationDialog
      isDisabled={isDisabled}
      componentType="drawer"
      ref={ref}
      title={resolvedTitle}
      description={resolvedDescription}
      icon="wallet"
      headerButton={headerButton}
      submitButtonProps={submitButtonProps}
      onSubmit={isAdmin ? handleAdminSubmit : handleUserSubmit}
    >
      {children({
        buildInitialInvestment,
        onChange,
        ref: investmentFormRef,
        newInvestment,
        paymentStep,
      })}
    </ApplicationDialog>
  );
};
