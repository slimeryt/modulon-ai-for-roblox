"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PLAN_LIMITS } from "@modulon/shared";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function BillingPage() {
  const [usage, setUsage] = useState<{
    plan: string;
    creditsUsed: number;
    creditsLimit: number;
    creditsRemaining: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/usage").then((r) => r.json()).then(setUsage);
  }, []);

  async function upgrade() {
    setLoading(true);
    const res = await fetch("/api/billing/checkout", { method: "POST" });
    const data = await res.json();
    if (data.url) window.location.href = data.url;
    setLoading(false);
  }

  const planInfo = usage ? PLAN_LIMITS[usage.plan as keyof typeof PLAN_LIMITS] : null;

  return (
    <div className="min-h-screen">
      <header className="border-b border-white/10 px-4 py-4">
        <Link href="/dashboard" className="text-sm text-white/50 hover:text-white">
          ← Dashboard
        </Link>
      </header>
      <main className="mx-auto max-w-lg px-4 py-8 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Billing</CardTitle>
            <CardDescription>Manage your Modulon plan</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {usage && (
              <>
                <p className="text-sm">
                  Current plan: <strong className="capitalize">{usage.plan}</strong>
                </p>
                <p className="text-sm text-white/50">
                  {usage.creditsRemaining} of {usage.creditsLimit} credits remaining this month
                </p>
              </>
            )}
            {usage?.plan === "free" && (
              <Button onClick={upgrade} disabled={loading} className="w-full">
                {loading ? "Redirecting…" : `Upgrade to Creator — $${planInfo?.priceMonthly ?? 12}/mo`}
              </Button>
            )}
            {usage?.plan === "creator" && (
              <p className="text-sm text-green-400">You&apos;re on the Creator plan. Thank you!</p>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
