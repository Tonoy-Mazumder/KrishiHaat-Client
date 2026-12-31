import { redirect } from "next/navigation";

/** Legacy /profile URL now redirects to the canonical /dashboard/profile. */
export default function ProfileRedirectPage() {
  redirect("/dashboard/profile");
}
