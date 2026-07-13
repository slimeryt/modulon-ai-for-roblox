import Link from "next/link";
import { Check } from "lucide-react";
import { PLAN_LIMITS } from "@modulon/shared";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const plans = [
  {
    id: "free" as const,
    highlight: false,
    features: ["DeepSeek Flash model", "30 credits/month", "2 projects", "5 coaching modes"],
  },
  {
    id: "creator" as const,
    highlight: true,
    features: [
      "Flash + Reasoner models",
      "500 credits/month",
      "10 projects",
      "Reasoner = 3× credits",
      "Priority support",
    ],
  },
];

export default function PricingPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-white">Simple pricing</h1>
          <p className="mt-2 text-white/50">Start free. Upgrade when you ship more.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 max-w-3xl mx-auto">
          {plans.map((p) => {
            const info = PLAN_LIMITS[p.id];
            return (
              <Card
                key={p.id}
                className={p.highlight ? "border-white/25 ring-1 ring-white/10" : ""}
              >
                <CardHeader>
                  <CardTitle>{info.label}</CardTitle>
                  <CardDescription>
                    {info.priceMonthly === 0 ? (
                      <span className="text-2xl font-bold text-white">$0</span>
                    ) : (
                      <span className="text-2xl font-bold text-white">
                        ${info.priceMonthly}
                        <span className="text-sm font-normal text-white/40">/mo</span>
                      </span>
                    )}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-2 text-sm text-white/60">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-white/40" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Link href={p.id === "free" ? "/sign-up" : "/dashboard/billing"}>
                    <Button className="w-full" variant={p.highlight ? "default" : "outline"}>
                      {p.id === "free" ? "Get started" : "Upgrade to Creator"}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </main>
  );
}
