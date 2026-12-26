"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth-provider";

export default function Home() {
  const { user, isLoading } = useAuth();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-4 dark:bg-black">
      <main className="flex flex-col w-full max-w-3xl items-center justify-between py-16 sm:py-24">
        <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
          <h1 className="text-4xl font-bold tracking-tight text-black dark:text-white sm:text-5xl">
            KrishiHaat
          </h1>
          <p className="max-w-md text-lg leading-8 text-zinc-600 dark:text-zinc-400">
            Farm-to-home harvest pre-order platform for Bangladesh.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            {isLoading ? null : user ? (
              <>
                <Link
                  href="/dashboard"
                  className="flex h-11 w-full items-center justify-center rounded-full bg-black px-5 text-white transition-colors hover:bg-zinc-800 md:w-auto"
                >
                  Go to dashboard
                </Link>
                <Link
                  href="/ai"
                  className="flex h-11 w-full items-center justify-center rounded-full border border-solid border-black px-5 text-black transition-colors hover:bg-zinc-100 md:w-auto"
                >
                  Harvest Assistant
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="flex h-11 w-full items-center justify-center rounded-full bg-black px-5 text-white transition-colors hover:bg-zinc-800 md:w-auto"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="flex h-11 w-full items-center justify-center rounded-full border border-solid border-black px-5 text-black transition-colors hover:bg-zinc-100 md:w-auto"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
