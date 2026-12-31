import { redirect } from "next/navigation";

/** Legacy buyer dashboard URL now redirects to the canonical User dashboard. */
export default function BuyerDashboardRedirectPage() {
  redirect("/dashboard/user");
}
