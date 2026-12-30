"use client";

import Link from "next/link";

const links = {
  product: ["Home", "Batches", "AI Assistant"],
  company: ["About", "Contact", "Privacy Policy"],
  legal: ["Terms of Service", "Refund Policy"],
};

export default function Footer() {
  return (
    <footer className="border-t border-outline-variant/60 bg-surface-container-lowest mt-auto">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          <div>
            <span className="text-lg font-heading font-semibold text-primary">
              KrishiHaat
            </span>
            <p className="mt-2 text-sm text-on-surface-variant max-w-xs">
              Farm-to-home marketplace connecting buyers directly with verified
              farmer groups across Bangladesh.
            </p>
          </div>
          <div>
            <h3 className="font-heading text-sm font-semibold text-on-surface mb-3">
              Product
            </h3>
            <ul className="space-y-2 text-xs text-on-surface-variant">
              {links.product.map((l) => (
                <li key={l}>
                  <Link href={l === "Home" ? "/" : l === "Batches" ? "/batches" : "/ai"} className="hover:text-primary hover:underline">
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-heading text-sm font-semibold text-on-surface mb-3">
              Company
            </h3>
            <ul className="space-y-2 text-xs text-on-surface-variant">
              {links.company.map((l) => (
                <li key={l}>
                  <Link href="#" className="hover:text-primary hover:underline">
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-heading text-sm font-semibold text-on-surface mb-3">
              Legal
            </h3>
            <ul className="space-y-2 text-xs text-on-surface-variant">
              {links.legal.map((l) => (
                <li key={l}>
                  <Link href="#" className="hover:text-primary hover:underline">
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="border-t border-outline-variant/60 pt-6">
          <p className="text-xs text-on-surface-variant text-center">
            KrishiHaat &copy; {new Date().getFullYear()}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
