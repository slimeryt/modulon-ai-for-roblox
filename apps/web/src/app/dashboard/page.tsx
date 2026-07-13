import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { Plus } from "lucide-react";
import { eq, desc } from "drizzle-orm";
import { projects } from "@modulon/db";
import { requireDbUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getUsage } from "@/lib/usage";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/label";

export default async function DashboardPage() {
  const user = await requireDbUser();
  const db = getDb();
  const usage = await getUsage(user.id);
  const list = await db
    .select()
    .from(projects)
    .where(eq(projects.userId, user.id))
    .orderBy(desc(projects.updatedAt));

  return (
    <div className="min-h-screen">
      <header className="border-b border-white/10">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <Link href="/dashboard" className="font-semibold">
            Modulon <span className="text-white/40">for Roblox</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/dashboard/billing" className="text-sm text-white/50 hover:text-white">
              Billing
            </Link>
            <Badge>{usage.plan}</Badge>
            <span className="text-xs text-white/40">
              {usage.creditsRemaining}/{usage.creditsLimit} credits
            </span>
            <UserButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Projects</h1>
            <p className="text-white/50 text-sm mt-1">Your Roblox game coaching workspaces</p>
          </div>
          <Link href="/dashboard/new">
            <Button className="gap-2">
              <Plus className="h-4 w-4" /> New project
            </Button>
          </Link>
        </div>

        {list.length === 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>No projects yet</CardTitle>
              <CardDescription>Create a project to start coaching with Modulon.</CardDescription>
            </CardHeader>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((p) => (
              <Link key={p.id} href={`/project/${p.id}`}>
                <Card className="hover:border-white/20 transition-colors h-full">
                  <CardHeader>
                    <CardTitle className="text-base">{p.name}</CardTitle>
                    <CardDescription className="line-clamp-2">
                      {p.description || p.genre || "No description"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {p.genre && <Badge className="text-xs">{p.genre}</Badge>}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
