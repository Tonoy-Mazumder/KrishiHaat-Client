import type { ReactNode } from "react";
import { Navbar } from "@/components/ui/navbar";
import Footer from "@/components/ui/footer";

/**
 * Layout for public pages (Home, Batches, Login, Register, AI Assistant).
 * Dashboard pages live outside this group and use the dashboard layout instead,
 * so the public Navbar and Footer are never duplicated on dashboards.
 */
export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
