"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAdmin } from "@/contexts/admin-provider";
import { useInvestment } from "@/contexts/investment-context";
import { useMobile } from "@/hooks/use-mobile";
import { useToast } from "@/hooks/use-toast";
import { validateEmail, validateName } from "@/lib/utils/formValidation";
import {
  AlertCircle,
  CheckCircle,
  Edit,
  Loader2,
  Trash2,
  User,
  UserPlus,
  Users,
} from "lucide-react";
import { useImperativeHandle, useRef, useState } from "react";
import { ApplicationDialog } from "../../dialog";
import { SelectCurrency } from "../../selectCurrency";

type AppDrawerRef = {
  open: () => void;
  close: () => void;
  isLoading: boolean;
};

const defaultCircleMember = {
  id: "",
  name: "",
  email: "",
  currency: "",
};

export default function CircleMembersList() {
  const { circleMembers, addCircleMember } = useAdmin();
  const { removeOrDeleteMember } = useInvestment();
  const { toast } = useToast();
  const addCircelMemberDrawerRef = useRef<AppDrawerRef>(null);
  const addCircleMemberFormRef = useRef<AddCircleMemberFormRefProps>(null);
  const [isDisabled, setIsDisabled] = useState(true);
  const isMobile = useMobile();
  const [isLoading, setIsLoading] = useState<string | null>(null);
  const [selectedMember, setSelectedMember] = useState<CircleMember>(defaultCircleMember);

  const handleAddMember = async () => {
    const { member } = addCircleMemberFormRef.current!;
    const result = member();

    if (!result) {
      setIsDisabled(true);
      return;
    }
    try {
      await addCircleMember(result);
      addCircelMemberDrawerRef.current?.close();
    } catch (error) {
      console.error(error);
      toast({
        title: "Error",
        description: "Something went wrong while adding the member.",
        variant: "destructive",
      });
    }
  };

  const handleRemoveMember = async (id: string) => {
    setIsLoading(id);
    try {
      await removeOrDeleteMember(id);
    } catch (error: any) {
      if (error instanceof Error) {
        toast({
          title: "Error",
          description: error.message,
          variant: "destructive",
        });
        return;
      }
      toast({
        title: error.title,
        description: error.description,
        variant: "destructive",
      });
    } finally {
      setIsLoading(null);
    }
  };

  const openAddMemberDialog = () => {
    setSelectedMember(defaultCircleMember);
    addCircelMemberDrawerRef.current?.open();
  };

  const handleEditMember = (member: CircleMember) => {
    setSelectedMember(member);
    addCircelMemberDrawerRef.current?.open();
  };

  const isTrulyEmpty = circleMembers.length === 0;


  return (
    <>
      <div className="py-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
          <h4 className="font-medium text-base md:text-lg">
            Circle Members ({circleMembers.length})
          </h4>
          <Button
            onClick={openAddMemberDialog}
            size="sm"
            className="bg-[#245c1a] hover:bg-[#1a4513] h-10 w-full md:w-auto"
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Add Member
          </Button>
        </div>
        <div className="space-y-3 max-h-60 overflow-y-auto">
          {isTrulyEmpty ? (
            <div className="text-center py-8 text-gray-500">
              <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p className="text-sm md:text-base">
                No members in your circle yet.
              </p>
              <p className="text-xs md:text-sm">
                Add people to start creating investments for them.
              </p>
            </div>
          ) : (
            circleMembers.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between p-3 border rounded-lg"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-10 h-10 bg-[#245c1a]/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <User className="w-5 h-5 text-[#245c1a]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <p className="font-medium text-sm md:text-base truncate">{member.name}</p>
                      {member.currency && (
                        <span className="text-[10px] bg-green-100 text-green-800 px-1.5 py-0.5 rounded">
                          {member.currency}
                        </span>
                      )}
                    </div>
                    <p className="text-xs md:text-sm text-gray-500 truncate">
                      {member.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <Button
                    onClick={() => handleEditMember(member)}
                    variant="ghost"
                    size="sm"
                    className="text-green-800 hover:text-green-700 hover:bg-green-50 flex-shrink-0 h-9 w-9 p-0"
                  >
                    <Edit className="w-4 h-4" />
                  </Button>

                  <Button
                    onClick={() => handleRemoveMember(member.id)}
                    variant="ghost"
                    size="sm"
                    disabled={isLoading === member.id}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50 flex-shrink-0 h-9 w-9 p-0"
                  >
                    {isLoading === member.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>

            ))
          )}
        </div>
      </div>
      <ApplicationDialog
        componentType={isMobile ? "drawer" : "dialog"}
        title="Add Circle Member"
        description="Add someone to your trading circle to create investments for them."
        icon="user"
        onSubmit={handleAddMember}
        submitButtonProps={{ content: selectedMember.id ? "Update Currency" : "Add Member" }}
        ref={addCircelMemberDrawerRef}
        isDisabled={isDisabled}
        maxWidth="sm"
      >
        <AddCircleMemberForm
          key={selectedMember.id || "new"}
          initialCircleMember={selectedMember}
          ref={addCircleMemberFormRef}
          onChange={(valid) => {
            setIsDisabled(!valid);
          }}
        />
      </ApplicationDialog>
    </>
  );
}

export interface FormErrors {
  id?: string;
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
  currency?: string;
}

export interface CircleMember {
  id: string;
  name: string;
  email: string;
  currency: string;
}

export type CircleMemberForm = {
  name: string;
  email: string;
  currency: string;
  id?: string;
};

export type AddCircleMemberFormRefProps = {
  member: () => undefined | { name: string; email: string; currency: string; id?: string };
  reset: () => void;
};

export type AddCircleMemberFormProps = {
  isLoading?: boolean;
  onChange?: (valid: boolean) => void;
  ref?: React.Ref<AddCircleMemberFormRefProps>;
  initialCircleMember?: CircleMember;
};


interface FieldProps {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  error?: string;
  touched?: boolean;
  disabled?: boolean;
  onChange: (value: string) => void;
  onBlur: () => void;
}




export const AddCircleMemberForm = ({
  ref,
  onChange,
  initialCircleMember,
}: AddCircleMemberFormProps) => {

  const [newMember, setNewMember] = useState<CircleMemberForm>({
    name: initialCircleMember?.name || "",
    email: initialCircleMember?.email || "",
    currency: initialCircleMember?.currency || "",
    id: initialCircleMember?.id || "",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<{
    name?: boolean;
    email?: boolean;
    currency?: boolean;
  }>({});

  const [isLoading, setIsLoading] = useState(false);

  const isValid = (newErrors: FormErrors, _newMember: CircleMemberForm) => {
    return (
      Object.keys(newErrors).length === 0 &&
      !validateName(_newMember.name) &&
      !validateEmail(_newMember.email) &&
      _newMember.currency.trim() !== ""
    );
  };

  const reset = () => {
    setNewMember({ name: "", email: "", currency: "" });
    setErrors({});
    setTouched({});
  };

  useImperativeHandle(ref, () => ({
    member: () => {
      if (isValid(errors, newMember)) return newMember;
      return undefined;
    },
    reset,
  }));

  const handleMemberInputChange = (
    field: keyof Omit<CircleMemberForm, "id">,
    value: string
  ) => {
    const updatedMember = { ...newMember, [field]: value };
    setNewMember(updatedMember);

    // Remove existing field error
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }

    // Real-time validation for touched fields
    const newErrors = { ...errors };

    if (touched[field]) {
      let validationMessage: string | undefined;

      if (field === "name") {
        validationMessage = validateName(value);
      } else if (field === "email") {
        validationMessage = validateEmail(value);
      } else if (field === "currency") {
        if (!value || value.trim() === "") {
          validationMessage = "Please select a currency.";
        }
      }

      if (validationMessage) {
        newErrors[field] = validationMessage;
      } else {
        delete newErrors[field];
      }
    }

    setErrors(newErrors);

    // Notify parent if valid
    if (onChange) {
      onChange(isValid(newErrors, updatedMember));
    }
  };


  const handleBlur = (field: keyof Omit<CircleMemberForm, "id">) => {
    setTouched((prev) => ({ ...prev, [field]: true }));

    const newErrors = { ...errors };
    const value = (newMember[field] ?? "") as string;

    if (field === "name") {
      const nameError = validateName(value);
      if (nameError) newErrors.name = nameError;
      else delete newErrors.name;
    }

    if (field === "email") {
      const emailError = validateEmail(value);
      if (emailError) newErrors.email = emailError;
      else delete newErrors.email;
    }

    if (field === "currency") {
      if (!value || value.trim() === "") {
        newErrors.currency = "Please select a currency.";
      } else {
        delete newErrors.currency;
      }
    }

    setErrors(newErrors);
  };

  const isDisabled = isLoading || Boolean(initialCircleMember?.id);



  return (
    <div className="flex-1 overflow-y-auto px-4 pb-4">
      <div className="grid gap-4 py-4">
        {errors.general && (
          <Alert className="border-red-200 bg-red-50">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800 text-sm">
              {errors.general}
            </AlertDescription>
          </Alert>
        )}

        <FormField
          id="member-name"
          label="Full Name"
          placeholder="Enter their full name"
          value={newMember.name}
          error={errors.name}
          touched={touched.name}
          disabled={isDisabled}
          onChange={(value) => handleMemberInputChange("name", value)}
          onBlur={() => handleBlur("name")}
        />

        <FormField
          id="member-email"
          label="Email Address"
          placeholder="Enter their email address"
          value={newMember.email}
          error={errors.email}
          touched={touched.email}
          disabled={isDisabled}
          onChange={(value) => handleMemberInputChange("email", value)}
          onBlur={() => handleBlur("email")}
        />

        <div className="space-y-2">
          <SelectCurrency
            value={newMember.currency}
            onChange={(value) => handleMemberInputChange("currency", value)}
            onTouched={() => setTouched((prev) => ({ ...prev, currency: true }))}
            error={errors.currency}
            touched={touched.currency}
            isLoading={isLoading}
          />
        </div>
      </div>
    </div>
  );
};







interface FieldProps {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  error?: string;
  touched?: boolean;
  disabled?: boolean;
  onChange: (value: string) => void;
  onBlur: () => void;
}

const FormField = ({
  id,
  label,
  placeholder,
  value,
  error,
  touched,
  disabled,
  onChange,
  onBlur,
}: FieldProps) => {
  const isValid = touched && !error && value.trim();

  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-sm md:text-base">
        {label}
      </Label>
      <div className="relative">
        <Input
          id={id}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          disabled={disabled}
          className={`pr-10 h-11 md:h-10 ${error && touched
            ? "border-red-500 focus:ring-red-500 focus:border-red-500"
            : isValid
              ? "border-green-500 focus:ring-green-500 focus:border-green-500"
              : ""
            }`}
        />
        {isValid && <CheckCircle className="absolute right-3 top-3 h-4 w-4 text-green-500" />}
      </div>
      {error && touched && (
        <p className="text-sm text-red-600 flex items-center gap-1">
          <AlertCircle className="w-3 h-3" />
          {error}
        </p>
      )}
    </div>
  );
};
