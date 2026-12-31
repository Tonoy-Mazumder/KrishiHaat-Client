import { redirect } from "next/navigation";

/** Short User Dashboard alias from docs/00 L231. */
export default function OrdersAliasRedirectPage() {
  redirect("/dashboard/user/orders");
}
