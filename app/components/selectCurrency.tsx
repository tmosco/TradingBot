"use client"

import { Label } from "@/components/ui/label"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"
import { AlertCircle } from "lucide-react"

interface CurrencyOption {
  value: string;
  label: string;
}

interface SelectCurrencyProps {
  value: string;
  onChange?: (value: string) => void;
  onTouched?: () => void;
  error?: string;
  touched?: boolean;
  isLoading?: boolean;
  label?: string;
  required?: boolean;
  currencies?: CurrencyOption[]
  isDisabled?: boolean;
  placeholder?: string;
}

export const defaultCurrencies: CurrencyOption[] = [
  { value: "USD", label: "US Dollar" },
  { value: "NGN", label: "Nigerian Naira" },
  { value: "GBP", label: "British Pound" },
  { value: "EUR", label: "Euro" },
];

export const SelectCurrency=({
  value,
  onChange,
  onTouched,
  error,
  touched,
  isLoading = false,
  label = "Select Currency",
  required = false,
  currencies = defaultCurrencies, 
  isDisabled = false,
  placeholder = "Choose currency",
}: SelectCurrencyProps) =>{
  const hasError = Boolean(error && touched)
  const isValid = Boolean(touched && !error && value)

  return (
    <div className="space-y-1.5">
      <Label htmlFor="currency" className="text-sm md:text-base">
        {label} {required && <span className="text-red-500">*</span>}
      </Label>

      <Select
        value={value}
        onValueChange={onChange}
        onOpenChange={() => onTouched?.()}
        disabled={isLoading || isDisabled}
      >
        <SelectTrigger
          id="currency"
          className={`h-11 md:h-10 ${
            hasError
              ? "border-red-500 focus:ring-red-500 focus:border-red-500"
              : isValid
              ? "border-green-500 focus:ring-green-500 focus:border-green-500"
              : ""
          }`}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>

        <SelectContent>
          {currencies.map(({ value, label }) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {hasError && (
        <p className="text-sm text-red-600 flex items-center gap-1">
          <AlertCircle className="w-3 h-3" />
          {error}
        </p>
      )}
    </div>
  )
}
