"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth-provider";
import { BANGLADESH_DISTRICTS } from "@/lib/districts";
import { registerUser, type UserRole } from "@/lib/auth";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading, setUser } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("");
  const [farmName, setFarmName] = useState("");
  const [accountType, setAccountType] = useState<UserRole>("user");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // If already logged in, bounce to the role-based dashboard (or returnUrl).
  useEffect(() => {
    if (isLoading || !user) return;
    const target = (searchParams.get("returnUrl") || "/dashboard") as string;
    router.replace(isSafeUrl(target) ? target : "/dashboard");
  }, [isLoading, user, router, searchParams]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      setError("Password must be at least 6 characters with an uppercase and a lowercase letter.");
      return;
    }

    setSubmitting(true);
    try {
      const createdUser = await registerUser({
        name: name.trim(),
        email: email.trim(),
        password,
        phone: phone.trim() || undefined,
        district: district || undefined,
        farmName: accountType === "operator" ? farmName.trim() : undefined,
        accountType,
      });
      setUser(createdUser);
      const target = (searchParams.get("returnUrl") || "/dashboard") as string;
      router.replace(isSafeUrl(target) ? target : "/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const isOperator = accountType === "operator";

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-4 py-12 dark:bg-black">
      <main className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-zinc-950">
        <h1 className="text-2xl font-bold tracking-tight text-black dark:text-white">
          Register
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Create your KrishiHaat account.
        </p>

        <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit}>
          <div className="flex flex-col gap-1">
            <label htmlFor="name" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Full name
            </label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-11 rounded-lg border border-zinc-300 bg-white px-3 text-sm text-black outline-none focus:border-black dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
              placeholder="Full name"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="email" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 rounded-lg border border-zinc-300 bg-white px-3 text-sm text-black outline-none focus:border-black dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
              placeholder="you@example.com"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="phone" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Phone (optional)
            </label>
            <input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="h-11 rounded-lg border border-zinc-300 bg-white px-3 text-sm text-black outline-none focus:border-black dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
              placeholder="01XXXXXXXXX"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="district" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              District (optional)
            </label>
            <select
              id="district"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="h-11 rounded-lg border border-zinc-300 bg-white px-3 text-sm text-black outline-none focus:border-black dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
            >
              <option value="">Select a district</option>
              {BANGLADESH_DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Account type
            </label>
            <div className="flex gap-3">
              <label className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                <input
                  type="radio"
                  name="accountType"
                  value="user"
                  checked={!isOperator}
                  onChange={() => setAccountType("user")}
                />
                Buyer
              </label>
              <label className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                <input
                  type="radio"
                  name="accountType"
                  value="operator"
                  checked={isOperator}
                  onChange={() => setAccountType("operator")}
                />
                Operator
              </label>
            </div>
          </div>

          {isOperator ? (
            <div className="flex flex-col gap-1">
              <label htmlFor="farmName" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Farm / Group name (required for operators)
              </label>
              <input
                id="farmName"
                type="text"
                required={isOperator}
                value={farmName}
                onChange={(e) => setFarmName(e.target.value)}
                className="h-11 rounded-lg border border-zinc-300 bg-white px-3 text-sm text-black outline-none focus:border-black dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                placeholder="Farm / Group name"
              />
            </div>
          ) : null}

          <div className="flex flex-col gap-1">
            <label htmlFor="password" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11 rounded-lg border border-zinc-300 bg-white px-3 text-sm text-black outline-none focus:border-black dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
              placeholder="At least 6 chars, upper & lower"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="confirm" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Confirm password
            </label>
            <input
              id="confirm"
              type="password"
              required
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="h-11 rounded-lg border border-zinc-300 bg-white px-3 text-sm text-black outline-none focus:border-black dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
              placeholder="Repeat password"
            />
          </div>

          {error ? (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </p>
          ) : null}

          <Button type="submit" disabled={submitting} className="h-11 w-full rounded-lg text-base">
            {submitting ? "Creating account..." : "Create account"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-600 dark:text-zinc-400">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-black underline dark:text-white">
            Login
          </Link>
        </p>
      </main>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-black">Loading...</div>}>
      <RegisterForm />
    </Suspense>
  );
}

/** Allow only same-origin relative URLs to prevent open redirects. */
function isSafeUrl(url: string): boolean {
  try {
    const parsed = new URL(url, window.location.origin);
    return parsed.origin === window.location.origin;
  } catch {
    return false;
  }
}
