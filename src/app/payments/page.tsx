import { redirect } from "next/navigation";

/** Short User Dashboard alias from docs/00 L231. */
export default function PaymentsAliasRedirectPage() {
  redirect("/dashboard/user/payments");
}
