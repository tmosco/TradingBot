"use server";
import { getLoggedInUser } from "@/app/auth/actions";
import { getDBService } from "@/lib/services/db";

export async function handleSaveProfile() {
  console.log("Saving profile...");
}

export async function handleChangePassword() {
  console.log("Changing password...");
}

export async function updateUserTradeCurrency(formData: {
  currency: string;
}) {
  try {
    const user = await getLoggedInUser();
    if (!user?.id) {
      throw new Error("User not logged in");
    }
    const dbService = await getDBService();
    const updatedUser = await dbService.updateUserRecord({
      userId: user?.id,
      updates: {
        currency: formData.currency,
      },
    });
    return updatedUser;
  } catch (error) {
    console.log("Error updating user record:", error);
    return false;
  }
}

export async function handleSaveIntegrations() {
  console.log("Saving integrations...");
}
