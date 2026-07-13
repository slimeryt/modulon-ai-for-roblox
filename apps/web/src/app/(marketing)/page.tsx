import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Bug, LineChart, Palette, Shield, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const features = [
  {
    icon: Bug,
    title: "Debug Luau",
    description: "Fix client-server bugs and script errors with senior-level explanations.",
  },
  {
    icon: Shield,
    title: "Code Review",
    description: "PR-style reviews for security, performance, and Roblox best practices.",
  },
  {
    icon: Palette,
    title: "Game Design",
    description: "Gameplay loops, scope, and fun factor — not just code generation.",
  },
  {
    icon: LineChart,
    title: "Retention & Economy",
    description: "Understand why players leave and balance progression systems.",
  },
];

export default function HomePage() {
  return (
    <main>
        <section className="mx-auto max-w-6xl px-4 py-24 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/60">
              <Sparkles className="h-3 w-3" />
              AI coach for Roblox developers
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-6xl">
              Build better Roblox games,
              <br />
              <span className="text-white/50">not just more scripts</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-white/50">
              Modulon coaches you like a senior Roblox developer — debug Luau, review design,
              balance economies, and improve retention. Pick your AI model. Keep project context.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link href="/sign-up">
                <Button size="lg" className="gap-2">
                  Start free <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/pricing">
                <Button variant="outline" size="lg">
                  View pricing
                </Button>
              </Link>
            </div>
          </motion.div>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-24">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * i }}
              >
                <Card className="h-full">
                  <CardHeader>
                    <f.icon className="mb-2 h-5 w-5 text-white/50" />
                    <CardTitle className="text-base">{f.title}</CardTitle>
                    <CardDescription>{f.description}</CardDescription>
                  </CardHeader>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="border-t border-white/10 bg-white/[0.02] py-16">
          <div className="mx-auto max-w-3xl px-4 text-center text-sm text-white/40">
            Modulon for Roblox is not affiliated with, endorsed by, or sponsored by Roblox
            Corporation.
          </div>
        </section>
      </main>
  );
}
