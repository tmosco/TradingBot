import { Container } from "@/components/container";
import { InvestmentProvider } from "@/contexts/investment-context";
import { redirect } from "next/navigation";
import { getInvestments } from "../admin/actions";
import { getLoggedInUser } from "../auth/actions";
import { DashboardView } from "./DashboardView";


export default async function DashboardPage() {
  const user = await getLoggedInUser();
  const isAdmin = user?.role! === "admin";
  if (isAdmin) {
    redirect("/admin");
  }
  const investments = await getInvestments();
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20 md:pb-0">
      <Container className="py-4 md:py-8">
        <div className="max-w-7xl mx-auto">
          <InvestmentProvider investments={{investments}} >
            <DashboardView />
          </InvestmentProvider>
        </div>
      </Container >
    </div >
  )


}
