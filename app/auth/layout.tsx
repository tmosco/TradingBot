
import { redirect } from "next/navigation";
import { getLoggedInUser } from "./actions";

export const dynamic = 'force-dynamic';

export default async function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getLoggedInUser();
  if (user) {
    redirect("/dashboard");
  }

  return <>{children}</>;
}
