"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUser } from "@/contexts/user-provider";
import { validateAmount } from "@/lib/utils/formValidation";
import { AlertCircle, CheckCircle } from "lucide-react";
import { useImperativeHandle, useState } from "react";
import { SelectFormField } from "./AdminCreateInvestmentForm";
import { DURATION_OPTIONS } from "@/ultils/constants/investment";


interface FormErrors {
  amount?: string;
  duration?: string;
  general?: string;
}

export interface BeneficiaryInvestmentType {
  id?: string;
  amount: string;
  duration: string;
}

type BeneficiaryInvestmentFormProps = {
  onChange?: (isValid: boolean) => void;
  ref?: React.Ref<any>;
  initialInvestment?: BeneficiaryInvestmentType;
};

export const BeneficiaryCreateInvestmentForm = ({
  onChange,
  ref,
  initialInvestment,
}: BeneficiaryInvestmentFormProps) => {
  const { currency } = useUser();
  const [investment, setInvestment] = useState<BeneficiaryInvestmentType>(
    initialInvestment || { amount: "", duration: "3" }
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const handleChange = (
    field: keyof BeneficiaryInvestmentType,
    value: string
  ) => {
    const updated = { ...investment, [field]: value };
    setInvestment(updated);

    // Validation on change
    const newErrors = { ...errors };
    if (touched[field]) {
      if (field === "amount") {
        const err = validateAmount(value);
        if (err) newErrors.amount = err;
        else delete newErrors.amount;
      }
      if (field === "duration") {
        if (!value.trim()) newErrors.duration = "Duration is required";
        else delete newErrors.duration;
      }
    }

    setErrors(newErrors);
    checkFormValidity(updated, newErrors);
  };

  const checkFormValidity = (
    investmentData: BeneficiaryInvestmentType,
    currentErrors: FormErrors
  ): boolean => {
    const isFormComplete =
      investmentData?.amount?.trim() !== "" &&
      investmentData.duration.trim() !== "" &&
      Object.keys(currentErrors).length === 0;

    if (onChange) {
      onChange(isFormComplete);
    }

    return isFormComplete;
  };

  const handleBlur = (field: keyof BeneficiaryInvestmentType) => {
    setTouched((prev) => ({ ...prev, [field]: true }));

    const newErrors = { ...errors };
    if (!investment.amount) return;
    if (field === "amount") {
      const err = validateAmount(investment.amount);
      if (err) newErrors.amount = err;
      else delete newErrors.amount;
    }
    if (field === "duration") {
      if (!investment.duration.trim())
        newErrors.duration = "Duration is required";
      else delete newErrors.duration;
    }

    setErrors(newErrors);
  };

  const validateForm = () => {
    const newErrors: FormErrors = {};
    if (!investment.amount) return false;

    if (!investment?.amount.trim()) newErrors.amount = "Amount is required";
    else {
      const err = validateAmount(investment.amount);
      if (err) newErrors.amount = err;
    }

    if (!investment.duration.trim())
      newErrors.duration = "Duration is required";

    setErrors(newErrors);
    setTouched({ name: true, amount: true, duration: true });

    return Object.keys(newErrors).length === 0;
  };

  const reset = () => {
    setInvestment({ amount: "", duration: "" });
    setErrors({});
    setTouched({});
  };

  useImperativeHandle(ref, () => ({
    investmentData: () => {
      const isValid = checkFormValidity(investment, errors);
      if (!isValid) return undefined;

      return {
        duration: investment.duration,
        amount: investment.amount,
      };
    },
    reset,
    validate: validateForm,
  }));

  return (
    <div className="flex-1 overflow-y-auto px-4 pb-8 bg-gradient-to-b from-white to-gray-50">
      <div className="max-w-lg mx-auto space-y-6 py-6">
        {/* Error Alert */}
        {errors.general && (
          <Alert className="border-red-300 bg-red-100/70 backdrop-blur-md shadow-sm">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
              <AlertDescription className="text-red-700 text-sm font-medium">
                {errors.general}
              </AlertDescription>
            </div>
          </Alert>
        )}

        {/* Amount */}
        <div className="space-y-2">
          <Label
            htmlFor="investment-amount"
            className="text-sm font-semibold text-gray-800"
          >
            {`Amount in ${currency}`}
          </Label>
          <div className="relative">
            <Input
              id="investment-amount"
              type="number"
              min="100"
              placeholder="e.g., 500"
              value={investment.amount}
              onChange={(e) => handleChange("amount", e.target.value)}
              onBlur={() => handleBlur("amount")}
              className={`h-11 pr-10 rounded-xl border transition-all duration-200 focus:ring-2 focus:ring-[#245c1a]/30 ${
                errors.amount && touched.amount
                  ? "border-red-500 focus:ring-red-300"
                  : touched.amount &&
                    !errors.amount &&
                    investment?.amount?.trim()
                  ? "border-green-500 focus:ring-green-300"
                  : "border-gray-300 hover:border-gray-400"
              }`}
            />
            {touched.amount && !errors.amount && investment?.amount?.trim() && (
              <CheckCircle className="absolute right-3 top-3 h-4 w-4 text-green-500" />
            )}
          </div>
          {errors.amount && touched.amount && (
            <p className="text-sm text-red-600 flex items-center gap-1">
              <AlertCircle className="w-4 h-4" />
              {errors.amount}
            </p>
          )}
        </div>

        {/* Duration */}
        <div className="space-y-2">
          <SelectFormField
            label="Duration"
            value={investment.duration}
            placeholder="Duration"
            onChange={(value) => {
              const updated = { ...investment, duration: value };
              setInvestment(updated);
              const newErrors = { ...errors };
              if (errors.duration) delete newErrors.duration;
              setErrors(newErrors);
            }}
            options={DURATION_OPTIONS}
            error={
              touched.duration && !investment.duration
                ? "Duration is required"
                : undefined
            }
          />
        </div>
      </div>
    </div>
  );
};

export { BeneficiaryCreateInvestmentForm as BeneficiaryInvestmentForm };
