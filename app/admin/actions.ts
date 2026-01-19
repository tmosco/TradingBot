"use server";
import { WalletType } from "@/contexts/admin-provider";
import { getDBService, getIDBService } from "@/lib/services/db";
import {
  deleteMultipleCookies,
  getMultipleCookies,
  setMultipleCookies,
} from "@/lib/utils/cookie";
import { validateWalletAddress } from "@/lib/utils/formValidation";
import { formatInvestments } from "@/ultils/helpers";
import { getLoggedInUser } from "../auth/actions";
import { Investment } from "../data/investmentModel";
import { InvestmentFormType } from "../components/investments/InvestmentCreateDialog/AdminCreateInvestmentForm";

/* -----------------------------------------------
   USER MANAGEMENT
-------------------------------------------------*/

export async function getUser(userId: string) {
  try {
    const dbService = await getIDBService();
    const user = await dbService.getUserById(userId);
    return user;
  } catch (error) {
    return null;
  }
}

/* -----------------------------------------------
   INVESTMENT MANAGEMENT
-------------------------------------------------*/

export async function createOrUpdateInvestment(
  investmentData: InvestmentFormType | any,
  existingInvestmentId?: string
) {
  const user = await getLoggedInUser();
  const dbService = await getDBService();

  const isCircleMember = user?.role !== "admin";
  const formattedInvestmentData = {
    name: `${new Date()
      .toLocaleString("en-US", { month: "long" })
      .toLowerCase()}-${new Date().getDate()}-${new Date().getFullYear()}_${
      user?.name
    }`,
    duration: investmentData.duration,
    beneficiaries: [
      {
        beneficiaryId: user?.id!,
        amount: investmentData.amount,
        currency: user?.currency,
        rate: "1",
        percentage: "0",
        fromUser: true,
      },
    ],
  };

  if (isCircleMember && !existingInvestmentId) {
    const investments = await dbService.getInvestments(user!);
    const hasInvestment = investments.some((inv: any) => inv.user === user?.id);
    if (hasInvestment) {
      throw new Error(
        "You cannot create a new investment because you already have an inactive investment."
      );
    }
  }

  let result;

  if (!existingInvestmentId) {
    if (isCircleMember) {
      result = await dbService.createInvestment({
        adminId: user?.id!,
        data: formattedInvestmentData,
      });
    } else {
      const investments = await dbService.getInvestments(user!);
      const hasInitialize = investments.some(
        (inv: any) => inv.status?.toLowerCase() === "initialize"
      );

      if (hasInitialize) {
        throw new Error(
          "You cannot create a new investment because you already have an initialize investment."
        );
      }
      result = await dbService.createInvestment({
        adminId: user?.id!,
        data: investmentData,
        isAdmin: true,
      });
    }
  } else {
    result = await dbService.updateInvestment({
      investmentId: existingInvestmentId,
      data: isCircleMember ? formattedInvestmentData : investmentData,
      adminId: user?.id!,
    });
  }

  // format the result to match the Investment card interface.
  const beneficiaries = isCircleMember
    ? formattedInvestmentData.beneficiaries
    : investmentData.beneficiaries || [];

  const circleMembers = beneficiaries
    .filter((b: any) => b.beneficiaryId !== user?.id)
    .map((b: any) => b.beneficiaryId);

  const multiSetupData = beneficiaries.map((b: any) => ({
    userId: b.beneficiaryId,
    amount: b.amount,
    percentage: b.percentage,
    currency: b.currency,
    rate: b.rate,
    fromUser: b.fromUser,
  }));

  const mergedInvestment = {
    user: user?.id,
    id: existingInvestmentId || result.id,
    name: result.name,
    duration: result.duration,
    interestRate: result.interest_rate,
    status: result.status,
    createdAt: result.createdAt,
    circleMembers,
    multiSetupData,
  };

  return mergedInvestment as unknown as Investment;
}

export async function getInvestments() {
  const user = await getLoggedInUser();
  const dbService = await getDBService();
  const investments = await dbService.getInvestments(user!);
  return formatInvestments(investments);
}

//get the list of investment that where iniitated by the circleMember
export async function getMemberInvestments() {
  const user = await getLoggedInUser();
  const dbService = await getDBService();
  const investments = await dbService.getBeneficiariesInvestments(user?.id!);
  return formatInvestments(investments);
}

export async function deleteInvestment(investmentId: string) {
  const dbService = await getDBService();
  await dbService.removeInvestment(investmentId);
}

/* -----------------------------------------------
   OTP & VERIFICATION
-------------------------------------------------*/
export async function withdrawalAddressChangeVerification() {
  try {
    const user = await getLoggedInUser();
    if (!user?.email) {
      return {
        success: false,
        error: "User is not logged in or email not found",
      };
    }

    const dbService = await getDBService();
    const result = await dbService.requestOtp(user.email);

    const cookiesToSet = [
      { key: "otpId", value: result.otpId },
      { key: "otpTimestamp", value: Date.now().toString() },
    ];
    await setMultipleCookies(cookiesToSet);

    return { success: true, message: "OTP sent successfully to your email" };
  } catch (error) {
    console.error("Withdrawal OTP failed:", error);
    return { success: false, error: true };
  }
}

export async function verifyOTP(otp: string) {
  const sessionData = await getMultipleCookies(["otpId"]);
  const otpId = sessionData.otpId;

  if (!otpId) {
    return {
      success: false,
      error:
        "No OTP verification session found. Please request a new verification code first",
    };
  }

  if (!otp) {
    return { success: false, error: "OTP code is required" };
  }

  try {
    const user = await getLoggedInUser();
    if (!user?.email) {
      return { success: false, error: "User not logged in or email not found" };
    }

    const dbService = await getDBService();
    const validation = await dbService.validateOtp({
      email: user.email,
      otpId,
      otp,
    });

    if (validation?.success) {
      await deleteMultipleCookies(["otpId", "otpTimestamp"]);
      return {
        success: true,
        message: "OTP verified successfully",
        data: validation,
      };
    } else {
      return { success: false, error: "OTP verification failed - mismatch" };
    }
  } catch (error) {
    console.error("OTP verification failed:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to verify OTP",
    };
  }
}

/* -----------------------------------------------
   WALLET VALIDATION & MANAGEMENT
-------------------------------------------------*/

function validateInputs(wallet: WalletType, code: string) {
  if (!wallet.address || !wallet.network) {
    return {
      field: "walletAddress",
      error: "Wallet address and network are required.",
    };
  }

  if (!code) {
    return {
      field: "verificationCode",
      error: "Verification code is required.",
    };
  }

  const validationError = validateWalletAddress(wallet.address, wallet.network);
  if (validationError) {
    return { field: "walletAddress", error: validationError };
  }

  return null;
}

export type UpdateWithdrawalResponse =
  | { success: true; data: WalletType }
  | { success: false; error: string; field?: string };

export async function validateWalletFields(wallet: WalletType, code: string) {
  const validation = validateInputs(wallet, code);
  if (validation) return { success: false, ...validation };

  const dbService = await getDBService();
  const verification = await verifyOTP(code);
  if (!verification.success) {
    return {
      success: false,
      field: "verificationCode",
      error: verification.error || "Invalid or expired verification code.",
    };
  }

  const isBlacklisted = await dbService.checkIsWalletExist({
    ...wallet,
    blacklisted: true,
  });
  if (isBlacklisted) {
    return {
      success: false,
      field: "walletAddress",
      error: "This wallet address is blocked. Contact support.",
    };
  }

  const walletExists = await dbService.checkIsWalletExist(wallet);
  if (walletExists) {
    return {
      success: false,
      field: "walletAddress",
      error: "This wallet address already exists, please use another one.",
    };
  }

  return { success: true };
}

export async function updateWithdrawalAddress(
  wallet: WalletType
): Promise<UpdateWithdrawalResponse> {
  const user = await getLoggedInUser();
  const dbService = await getDBService();

  try {
    const newWallet = await dbService.createWallet(user?.id!, wallet);
    return {
      success: true,
      data: {
        id: newWallet.id,
        address: newWallet.address,
        network: newWallet.network,
      },
    };
  } catch (error: any) {
    console.log("Failed to create wallet:", error);
    const errorMessage =
      error?.response?.data?.address?.code === "validation_not_unique"
        ? "This wallet address is already in use."
        : error?.response?.data?.address?.message;

    return {
      success: false,
      field: "walletAddress",
      error:
        errorMessage ||
        "Something went wrong while creating your wallet. Please try again later.",
    };
  }
}

export async function validateAndSaveAddress(wallet: WalletType, code: string) {
  const validationResult = await validateWalletFields(wallet, code);
  if (!validationResult.success) return validationResult;

  const result = await updateWithdrawalAddress(wallet);
  if (result.success) return { success: true, data: result.data };
  return { success: false, error: result.error, field: result.field };
}

/* -----------------------------------------------
   PAYMENT & WITHDRAWAL PROCESSING
-------------------------------------------------*/

export async function processWithdrawalPayment(
  investment: Investment,
  wallet?: WalletType
) {
  try {
    const paymentType = wallet ? "withdrawal" : "payment";
    const walletId = wallet?.id ?? process.env.DEPOSIT_WALLET_ID;

    if (!walletId) throw new Error("No wallet ID provided or configured.");

    const dbService = await getDBService();
    await dbService.createWithdrawalRequest(investment.id, walletId);

    sendInvestmentToWebhook(investment.id).catch(console.error);

    return {
      success: true,
      message: `Your ${paymentType} request has been submitted successfully.`,
    };
  } catch (error) {
    console.error("Withdrawal/Payment request failed:", error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Withdrawal/Payment request failed",
    };
  }
}

/* -----------------------------------------------
   WEBHOOK INTEGRATION
-------------------------------------------------*/

export async function sendInvestmentToWebhook(id: string) {
  const webhookUrl = process.env.N8N_INVESTMENT_WEBHOOK_URL;
  console.log("sendInvestmentToWebhook called with ID:", id, webhookUrl);

  if (!webhookUrl) {
    console.log("N8N_INVESTMENT_WEBHOOK_URL is not set, skipping webhook.");
    return;
  }

  const dbService = await getDBService();
  try {
    const investment = await dbService.getInvestmentById(id);
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(investment),
      cache: "no-store",
    });

    if (!res.ok) {
      console.error(
        `Failed to send investment to webhook. Status: ${res.status}`
      );
    } else {
      console.log(`Investment ${investment.id} sent to n8n successfully`);
    }
  } catch (err) {
    console.error("Error sending investment to n8n webhook:", err);
  }
}

/* -----------------------------------------------
   UTILITY FUNCTIONS
-------------------------------------------------*/

export async function fetchWalletAddress(network: string = "TRC20") {
  const WALLET_ADDRESSES = {
    TRC20: "TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE",
    ERC20: "0x742d35Cc6634C0532925a3b8D4C9db96590b5c8E",
    BEP20: "0x8894E0a0c962CB723c1976a4421c95949bE2D4E6",
  };

  return {
    address: WALLET_ADDRESSES[network as keyof typeof WALLET_ADDRESSES],
    network,
  };
}

export async function exchangeRates() {
  const dbService = await getDBService();
  const rates = await dbService.getExchangeRates();
  return rates;
}
