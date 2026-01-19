import { redirect } from "next/navigation";
import { getLoggedInUser } from "../auth/actions";

export default async function OnboardingPage() {
  // Check authentication
  const user = await getLoggedInUser();
  if (!user) {
    redirect("/sign-in");
  }

  // Redirect to user type selection for new onboarding flow
  redirect("/onboarding/user-type");
}
