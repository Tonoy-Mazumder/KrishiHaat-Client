"use client";

/**
 * Footer component.
 * Site-wide footer with copyright and attribution.
 */
export function Footer() {
  return (
    <footer className="border-t border-zinc-200 bg-zinc-950 text-center py-6 text-sm text-zinc-400 dark:bg-zinc-900 dark:text-zinc-400">
      <div className="max-w-4xl mx-auto px-4">
        <p>
          © {new Date().getFullYear()} KrishiHaat. Farm-to-home harvest pre-order
          platform for Bangladesh.
        </p>
      </div>
    </footer>
  );
}
