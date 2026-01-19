"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  validateAmount,
  validateBeneficiaryRate,
  validateInvestmentName,
} from "@/lib/utils/formValidation";
import { AlertCircle, CheckCircle, Plus, X } from "lucide-react";
import { useEffect, useImperativeHandle, useState } from "react";
import { InvestmentFormSummary } from "./InvestmentFormSummary";
import { useAdmin } from "@/contexts/admin-provider";
import { formatCurrency, getTotalInDollars } from "@/ultils/helpers";
import { useInvestment } from "@/contexts/investment-context";
import { SelectCurrency } from "../../selectCurrency";
import { DURATION_OPTIONS, INTEREST_RATE } from "@/ultils/constants/investment";

interface FormErrors {
  name?: string;
  email?: string;
  investmentName?: string;
  amount?: string;
  beneficiaryRate?: string;
  walletAddress?: string;
  verificationCode?: string;
  cardNumber?: string;
  expiryDate?: string;
  cvv?: string;
  cardName?: string;
  general?: string;
}

export interface MultiBeneficiary {
  id: string;
  type: "self" | "friend";
  beneficiaryId?: string;
  beneficiaryName: string;
  amount: string;
  percentage: string; // Only for friends
  currency: string;
  rate: string;
  fromUser?: boolean;
}

export interface newInvestmentProps {
  name: string;
  amount: string;
  duration: string;
  network: string;
  isForSelf: boolean;
  beneficiaryId: string;
  beneficiaryRate: string;
}

export type AdminCreateInvestmentFormType = {
  id?: string;
  name: string;
  duration: string;
  beneficiaries: MultiBeneficiary[];
};

export type InvestmentFormRefProps = {
  investmentData: () => AdminCreateInvestmentFormType | undefined;
  reset: () => void;
  validate: () => boolean;
};

export const defaultNewInvestment: AdminCreateInvestmentFormType = {
  name: "",
  duration: "3",
  beneficiaries: [],
};

type InvestmentFormProps = {
  onChange?: (data: any) => void;
  ref: React.Ref<InvestmentFormRefProps>;
  initialInvestment?: AdminCreateInvestmentFormType;
  beneficiaryInvestments?: AdminCreateInvestmentFormType[];
};

const validateObject = {
  name: {
    func: validateInvestmentName,
    errorKey: "investmentName",
  },
  investmentName: {
    func: validateInvestmentName,
    errorKey: "investmentName",
  },
  amount: {
    func: validateAmount,
    errorKey: "amount",
  },
  beneficiaryRate: {
    func: validateBeneficiaryRate,
    errorKey: "beneficiaryRate",
  },
};

function buildErrors(
  newErrors: FormErrors,
  field: keyof typeof validateObject,
  value: string
) {
  const obj = validateObject[field];
  const _errorKey = obj.errorKey as keyof FormErrors;
  const err = obj.func(value);
  if (err) {
    newErrors[_errorKey] = err;
  } else {
    delete newErrors[_errorKey];
  }
  // }
}

export const AdminCreateInvestmentForm = ({
  onChange,
  ref,
  initialInvestment,
  beneficiaryInvestments,
}: InvestmentFormProps) => {
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<{ [key: string]: boolean }>({});
  const [newInvestment, setNewInvestment] = useState(
    initialInvestment || defaultNewInvestment
  );

  //the duration is in beneficiaryInvestment.duration
  const [duration, setDuration] = useState<string>(
    initialInvestment?.duration?.toString() ||
      beneficiaryInvestments?.[0]?.duration?.toString() ||
      ""
  );

  // Now initialize state by merging them with the initialInvestment beneficiaries
  const [multiSetup, setMultiSetup] = useState<MultiBeneficiary[]>([
    ...filterByDuration(duration),
    ...(initialInvestment?.beneficiaries ?? []),
  ]);

  //filter the beneficiaries by the duration and merge them
  function filterByDuration(_duration: string) {
    const filtered =
      beneficiaryInvestments?.flatMap((investment) =>
        investment.duration === _duration ? investment.beneficiaries || [] : []
      ) ?? [];

    return filtered;
  }

  const handleDurationChange = (newDuration: string) => {
    setDuration(newDuration);

    //filter the new beneficiaries from the old using the fromUser props
    const newBeneficiaries = multiSetup.filter(
      (beneficiary) => !beneficiary.fromUser
    );

    const merged = [...newBeneficiaries, ...filterByDuration(newDuration)];
    setMultiSetup(merged);
  };

  const isValid = (newErrors: FormErrors, multiSetup: MultiBeneficiary[]) => {
    return Object.keys(newErrors).length === 0 && multiSetup.length > 0;
  };

  const newInvestmentData = {
    id: newInvestment.id,
    beneficiaries: multiSetup,
    name: newInvestment.name,
    duration: duration,
  };

  const validateForm = () => {
    const newErrors: FormErrors = {};

    // Validate investment name
    if (!newInvestment.name.trim()) {
      newErrors.investmentName = "Investment name is required";
    } else {
      const nameError = validateInvestmentName(newInvestment.name);
      if (nameError) {
        newErrors.investmentName = nameError;
      }
    }

    // Validate duration
    if (!newInvestment.duration) {
      newErrors.general = "Duration is required";
    }

    // Validate beneficiaries
    if (multiSetup.length === 0) {
      newErrors.general = "At least one beneficiary is required";
    }

    setErrors(newErrors);
    setTouched({ investmentName: true, duration: true });

    return Object.keys(newErrors).length === 0;
  };

  const reset = () => {
    setNewInvestment({
      name: "",
      duration: "",
      beneficiaries: [],
    });
    setErrors({});
    setMultiSetup([]);
  };

  const handleInvestmentInputChange = (
    field: keyof typeof validateObject,
    value: string
  ) => {
    if (field in validateObject) {
      const _newInvestment = { ...newInvestment, [field]: value };
      setNewInvestment(_newInvestment);
    }

    // Clear errors when user starts typing
    const errorKey = field === "name" ? "investmentName" : field;
    if (errors[errorKey as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [errorKey]: undefined }));
    }

    // Real-time validation for touched fields
    const newErrors = { ...errors };

    if (touched[errorKey]) {
      Object.keys(validateObject).forEach((key) => {
        if (key === field) {
          buildErrors(newErrors, field, value);
        }
      });
      setErrors(newErrors);
    }
    if (onChange) {
      onChange(isValid(newErrors, multiSetup));
    }
  };

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));

    // Validate field on blur
    const newErrors = { ...errors };

    if (field === "investmentName") {
      buildErrors(newErrors, "investmentName", newInvestment.name);
      setErrors(newErrors);
    }
  };

  useImperativeHandle(ref, () => ({
    investmentData: () => {
      if (isValid(errors, multiSetup)) {
        return newInvestmentData;
      }
      return undefined;
    },
    reset,
    validate: validateForm,
  }));

  return (
    <div className="flex-1 overflow-y-auto px-4 pb-4">
      <div className="grid gap-4 md:gap-6 py-2 md:py-4">
        {errors.general && (
          <Alert className="border-red-200 bg-red-50">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800 text-sm">
              {errors.general}
            </AlertDescription>
          </Alert>
        )}
        {/* Amount and Duration - Side by side for all single investment types */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Investment Name - Always show */}
          <div className="space-y-2">
            <Label htmlFor="investment-name" className="text-sm md:text-base">
              Investment Name
            </Label>
            <div className="relative">
              <Input
                id="investment-name"
                placeholder="e.g., 6-Month USDT Investment"
                value={newInvestment.name}
                onChange={(e) =>
                  handleInvestmentInputChange("name", e.target.value)
                }
                onBlur={() => handleBlur("investmentName")}
                className={`pr-10 h-11 md:h-10 ${
                  errors.investmentName && touched.investmentName
                    ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                    : touched.investmentName &&
                      !errors.investmentName &&
                      newInvestment.name.trim()
                    ? "border-green-500 focus:ring-green-500 focus:border-green-500"
                    : ""
                }`}
              />
              {touched.investmentName &&
                !errors.investmentName &&
                newInvestment.name.trim() && (
                  <CheckCircle className="absolute right-3 top-3 h-4 w-4 text-green-500" />
                )}
            </div>
            {errors.investmentName && touched.investmentName && (
              <p className="text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                {errors.investmentName}
              </p>
            )}
          </div>
          <SelectFormField
            label="Duration"
            value={duration}
            placeholder="Select Duration"
            onChange={(value) => {
              handleDurationChange(value);
              setNewInvestment((prev) => ({ ...prev, duration: value }));
              // Clear duration error when user selects a value
              if (errors.general && errors.general.includes("Duration")) {
                setErrors((prev) => ({ ...prev, general: undefined }));
              }
            }}
            options={DURATION_OPTIONS}
            error={
              touched.duration && !newInvestment.duration
                ? "Duration is required"
                : undefined
            }
            disabled={Boolean(initialInvestment?.duration)}
          />
        </div>

        {/* Multi-Setup Interface */}
        <AddBeneficiaryFormField
          initialMultiSetup={multiSetup}
          onChange={(beneficiaries) => {
            setMultiSetup(beneficiaries);
            onChange?.(
              Object.keys(errors).length === 0 && beneficiaries.length > 0
            );
          }}
        />

        {/* Investment Summary */}
        {multiSetup.length > 0 && newInvestment.duration && (
          <InvestmentFormSummary investment={newInvestmentData} detailed />
        )}
      </div>
    </div>
  );
};

type AddBeneficiaryFormFieldProps = {
  onChange: (beneficiaries: MultiBeneficiary[]) => void;
  initialMultiSetup?: MultiBeneficiary[];
};

const initialMultiBeneficiary: MultiBeneficiary = {
  id: "",
  type: "self",
  beneficiaryId: "",
  beneficiaryName: "",
  amount: "",
  percentage: INTEREST_RATE.toString(),
  currency: "USD",
  rate: "1",
  fromUser: false,
};

const AddBeneficiaryFormField = ({
  onChange,
  initialMultiSetup,
}: AddBeneficiaryFormFieldProps) => {
  const { circleMembers: initialCircleMembers, user } = useAdmin();
  const { amountDisplay, exchangeRates } = useInvestment();
  const circleMembers = initialCircleMembers.map((member) => ({
    ...member,
    name: member.name || member.email,
  }));
  const [currentMultiBeneficiary, setCurrentMultiBeneficiary] = useState(
    initialMultiBeneficiary
  );
  const [multiSetup, setMultiSetup] = useState<MultiBeneficiary[]>(
    initialMultiSetup || []
  );

  useEffect(() => {
    setMultiSetup(initialMultiSetup || []);
  }, [initialMultiSetup]);

  const [errors, setErrors] = useState<FormErrors>({});
  const [selectedBeneficiary, setSelectedBeneficiary] =
    useState<MultiBeneficiary | null>(null);

  const toNumber = (value: string | number, fallback = 0): number => {
    const num = Number(value);
    return isNaN(num) ? fallback : num;
  };

  const circleMemberCurrency =
    circleMembers.find((m) => m.id === currentMultiBeneficiary.beneficiaryId)
      ?.currency || "";

  // Get the exchange rate for the current currency
  const getDefaultExchangeRate = () => {
    if (!circleMemberCurrency || !exchangeRates?.rates) return "1";
    const rate =
      exchangeRates.rates[
        circleMemberCurrency as keyof typeof exchangeRates.rates
      ];
    return rate ? rate.toString() : "1";
  };

  const addMultiBeneficiary = () => {
    const newBeneficiary: MultiBeneficiary = {
      id: `multi_${Date.now()}`,
      type: currentMultiBeneficiary.type,
      beneficiaryId:
        currentMultiBeneficiary.type === "friend"
          ? currentMultiBeneficiary.beneficiaryId
          : user?.id,
      beneficiaryName:
        currentMultiBeneficiary.type === "self"
          ? "You"
          : circleMembers.find(
              (m) => m.id === currentMultiBeneficiary.beneficiaryId
            )?.name || "",
      amount: currentMultiBeneficiary.amount,
      percentage:
        currentMultiBeneficiary.type === "self"
          ? INTEREST_RATE.toString()
          : currentMultiBeneficiary.percentage,
      currency: circleMemberCurrency || currentMultiBeneficiary.currency,
      rate: currentMultiBeneficiary.rate,
      fromUser: currentMultiBeneficiary.fromUser,
    };

    if (!newBeneficiary.amount || toNumber(newBeneficiary.amount) < 100) {
      setErrors({ general: "Amount must be at least $100 USDT" });
      return;
    }
    if (
      !newBeneficiary.percentage ||
      toNumber(newBeneficiary.percentage) > 10 ||
      toNumber(newBeneficiary.percentage) < 0
    ) {
      setErrors({ general: "Percentage must be between 1 and 10%" });
      return;
    }

    if (newBeneficiary.type === "friend" && !newBeneficiary.beneficiaryId) {
      setErrors({ general: "Please select a beneficiary" });
      return;
    }

    // compute the new array first
    let updated: MultiBeneficiary[];
    if (newBeneficiary.type === "self") {
      updated = [
        ...multiSetup.filter((b) => b.type !== "self"),
        newBeneficiary,
      ];
    } else {
      updated = [newBeneficiary, ...multiSetup];
    }

    // update local state
    setMultiSetup(updated);

    // now safely notify parent
    onChange(updated);

    // reset form
    setCurrentMultiBeneficiary(initialMultiBeneficiary);

    setErrors({});
  };

  const removeMultiBeneficiary = (id: string) => {
    setMultiSetup((prev) => prev.filter((b) => b.id !== id));
    if (selectedBeneficiary?.id === id) {
      setSelectedBeneficiary(null);
      setCurrentMultiBeneficiary(initialMultiBeneficiary);
    }
    onChange(multiSetup.filter((b) => b.id !== id));
  };

  const getMultiSetupTotal = getTotalInDollars(
    multiSetup,
    exchangeRates?.rates
  );
  const displayAmount = (beneficiary: { amount: string; currency: string }) => {
    return formatCurrency({
      amount: Number(beneficiary.amount),
      currency: beneficiary.currency,
    });
  };

  const renderBeneficiaryRate = (beneficiary: MultiBeneficiary) => {
    const amount = Number(beneficiary.amount) || 0;
    let rate;

    if (beneficiary.rate === "1" && beneficiary.currency !== "USD") {
      rate = 1 / (exchangeRates?.rates?.[beneficiary.currency] || 1);
    } else {
      rate = Number(beneficiary.rate);
    }
    const total = amount * rate;
    const rateInUSD = (1 / rate).toFixed(2);
    const { currency, percentage } = beneficiary;

    return (
      <div className="text-xs text-gray-500 mt-1">
        {displayAmount(beneficiary)}{" "}
        {currency === "USD" ? (
          <>• {percentage}% rate</>
        ) : (
          <>
            = {amountDisplay(total)} @ {currency}
            {rateInUSD}/USD • {percentage}% rate
          </>
        )}
      </div>
    );
  };

  const calculateRate = (value: string): string => {
    const num = toNumber(value, 1);
    return (1 / num).toString();
  };

  const getMemberRateInfo = (memberId: string) => {
    const member = circleMembers.find((m) => m.id === memberId);
    const memberCurrency = member?.currency || "";
    const defaultRate =
      memberCurrency && exchangeRates
        ? exchangeRates.rates[
            memberCurrency as keyof typeof exchangeRates.rates
          ]?.toString() || "1"
        : "1";

    return { member, memberCurrency, defaultRate };
  };

  const handleSelectBeneficiary = (beneficiary: MultiBeneficiary) => {
    if (selectedBeneficiary?.id === beneficiary.id) {
      setSelectedBeneficiary(null);
      setCurrentMultiBeneficiary(initialMultiBeneficiary);
    } else {
      setSelectedBeneficiary(beneficiary);

      const { defaultRate } = getMemberRateInfo(
        beneficiary.beneficiaryId || ""
      );
      setCurrentMultiBeneficiary({
        ...beneficiary,
        rate: calculateRate(defaultRate),
      });
    }
  };

  const updateMultiBeneficiary = () => {
    if (!selectedBeneficiary) return;

    const updatedBeneficiary: MultiBeneficiary = {
      ...selectedBeneficiary,
      amount: currentMultiBeneficiary.amount,
      percentage: currentMultiBeneficiary.percentage,
      currency: currentMultiBeneficiary.currency,
      rate: currentMultiBeneficiary.rate,
    };

    const updatedMultiSetup = multiSetup.map((b) =>
      b.id === updatedBeneficiary.id ? updatedBeneficiary : b
    );

    setMultiSetup(updatedMultiSetup);
    onChange(updatedMultiSetup);
    setSelectedBeneficiary(null);
    setCurrentMultiBeneficiary(initialMultiBeneficiary);
  };

  return (
    <>
      <div className="space-y-4 p-4 border rounded-lg bg-gray-50 dark:bg-gray-800">
        <h4 className="font-medium text-sm md:text-base">
          {selectedBeneficiary ? "Update Beneficiary" : "Add Beneficiary"}
        </h4>

        {/* Current Beneficiary Form */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-sm">Beneficiary Type</Label>
            <div className="grid grid-cols-2 gap-2">
              <div
                className={`p-2 border rounded cursor-pointer text-center text-sm ${
                  currentMultiBeneficiary.type === "self"
                    ? "border-[#245c1a] bg-[#245c1a]/5"
                    : "border-gray-200"
                } ${
                  selectedBeneficiary ? "opacity-50 cursor-not-allowed" : ""
                }`}
                onClick={() => {
                  if (selectedBeneficiary) return;
                  setCurrentMultiBeneficiary({
                    ...currentMultiBeneficiary,
                    type: "self",
                    beneficiaryId: user?.id!,
                    beneficiaryName: "You",
                    percentage: INTEREST_RATE.toString(),
                  });
                }}
              >
                Myself
              </div>

              <div
                className={`p-2 border rounded cursor-pointer text-center text-sm ${
                  currentMultiBeneficiary.type === "friend"
                    ? "border-[#245c1a] bg-[#245c1a]/5"
                    : "border-gray-200"
                }`}
                onClick={() =>
                  setCurrentMultiBeneficiary({
                    ...currentMultiBeneficiary,
                    type: "friend",
                    beneficiaryId: "",
                    beneficiaryName: "",
                    percentage: "5",
                  })
                }
              >
                Friend
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-sm">Amount</Label>
            <Input
              type="number"
              placeholder="100"
              min="100"
              value={currentMultiBeneficiary.amount}
              onChange={(e) =>
                setCurrentMultiBeneficiary({
                  ...currentMultiBeneficiary,
                  amount: e.target.value,
                })
              }
              disabled={selectedBeneficiary?.fromUser ? true : false}
              className="h-10"
            />
          </div>
        </div>

        {currentMultiBeneficiary.type === "friend" && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SelectFormField
                label="Select Friend"
                options={
                  selectedBeneficiary
                    ? [
                        {
                          value: selectedBeneficiary.beneficiaryId || "",
                          label: selectedBeneficiary.beneficiaryName || "",
                        },
                      ]
                    : circleMembers
                        .filter(
                          (member) =>
                            !multiSetup.some(
                              (b) => b.beneficiaryId === member.id
                            )
                        )
                        .map((member) => ({
                          value: member.id,
                          label: member.name,
                        }))
                }
                value={currentMultiBeneficiary.beneficiaryId || ""}
                onChange={(value) => {
                  const { member, defaultRate } = getMemberRateInfo(value);
                  setCurrentMultiBeneficiary({
                    ...currentMultiBeneficiary,
                    beneficiaryId: value,
                    beneficiaryName: member?.name || "",
                    rate: calculateRate(defaultRate),
                  });
                }}
                placeholder="Choose friend"
                disabled={selectedBeneficiary ? true : false}
              />

              <div className="space-y-2">
                <Label className="text-sm">Profit Rate (%)</Label>
                <Input
                  type="number"
                  min="1"
                  max="10"
                  step="0.1"
                  placeholder="5"
                  value={currentMultiBeneficiary.percentage}
                  onChange={(e) =>
                    setCurrentMultiBeneficiary({
                      ...currentMultiBeneficiary,
                      percentage: e.target.value,
                    })
                  }
                  className="h-10"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SelectCurrency value={circleMemberCurrency} isDisabled={true} />

              <div className="space-y-2">
                <Label className="text-sm">Exchange Rate( to USD)</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder={getDefaultExchangeRate()}
                  value={
                    currentMultiBeneficiary.rate
                      ? calculateRate(currentMultiBeneficiary.rate)
                      : getDefaultExchangeRate()
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    setCurrentMultiBeneficiary({
                      ...currentMultiBeneficiary,
                      rate: calculateRate(val),
                    });
                  }}
                  className="h-10"
                />
              </div>
            </div>
          </>
        )}
        <Button
          onClick={
            selectedBeneficiary ? updateMultiBeneficiary : addMultiBeneficiary
          }
          variant="outline"
          className="w-full h-10 bg-transparent"
          disabled={
            !currentMultiBeneficiary.amount ||
            toNumber(currentMultiBeneficiary.amount) < 100 ||
            (currentMultiBeneficiary.type === "friend" &&
              !currentMultiBeneficiary.beneficiaryId)
          }
        >
          <Plus className="w-4 h-4 mr-2" />
          {selectedBeneficiary ? "Update Beneficiary" : " Add Beneficiary"}
        </Button>

        {/* Added Beneficiaries List */}
        {multiSetup.length > 0 && (
          <div className="space-y-2">
            <Label className="text-sm font-medium">
              Added Beneficiaries ({multiSetup.length})
            </Label>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {multiSetup.map((beneficiary, index) => (
                <div
                  key={index}
                  onClick={() => handleSelectBeneficiary(beneficiary)}
                  className={`flex items-center justify-between p-3 rounded border cursor-pointer transition-colors
            ${
              selectedBeneficiary?.id === beneficiary.id
                ? "bg-blue-50 dark:bg-blue-900/30 border-blue-500"
                : "bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600"
            }
          `}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">
                        {beneficiary.beneficiaryName}
                      </span>
                      <Badge variant="outline" className="text-xs">
                        {beneficiary.type === "self" ? "You" : "Friend"}
                      </Badge>
                    </div>
                    {renderBeneficiaryRate(beneficiary)}
                  </div>
                  {!beneficiary.fromUser && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeMultiBeneficiary(beneficiary.id);
                      }}
                      className="text-red-600 hover:text-red-700 h-8 w-8 p-0"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>

            <div className="p-3 bg-[#245c1a]/5 rounded border border-[#245c1a]/20">
              <div className="flex justify-between items-center">
                <span className="font-medium text-sm">
                  Total Investment Amount:
                </span>
                <span className="font-bold text-lg text-[#245c1a]">
                  {amountDisplay(getMultiSetupTotal)}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

type SelectFormFieldProps = {
  label: string;
  options: { label: string; value: string }[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
};

export const SelectFormField = ({
  label,
  options,
  value,
  onChange,
  placeholder,
  error,
  disabled,
}: SelectFormFieldProps) => {
  return (
    <div className="space-y-2">
      <Label
        htmlFor={label.toLocaleLowerCase()}
        className="text-sm md:text-base"
      >
        {label.charAt(0).toUpperCase() + label.slice(1)}
      </Label>
      <Select value={value} onValueChange={onChange} disabled={disabled}>
        <SelectTrigger
          className={`h-11 md:h-10 ${error ? "border-red-500" : ""}`}
        >
          {placeholder ? (
            <SelectValue placeholder={placeholder} />
          ) : (
            <SelectValue />
          )}
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && (
        <p className="text-sm text-red-600 flex items-center gap-1">
          <AlertCircle className="w-3 h-3" />
          {error}
        </p>
      )}
    </div>
  );
};

export { AdminCreateInvestmentForm as InvestmentForm };
export type { AdminCreateInvestmentFormType as InvestmentFormType };
