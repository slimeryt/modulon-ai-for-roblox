"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { GAME_GENRES } from "@modulon/shared";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function NewProjectPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [genre, setGenre] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    const body = {
      name: fd.get("name") as string,
      description: (fd.get("description") as string) || undefined,
      genre: genre || undefined,
      targetAudience: (fd.get("targetAudience") as string) || undefined,
      monetizationModel: (fd.get("monetizationModel") as string) || undefined,
    };
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      setError((await res.json()).error ?? "Failed to create project");
      setLoading(false);
      return;
    }
    const project = await res.json();
    router.push(`/project/${project.id}`);
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-white/10 px-4 py-4">
        <Link href="/dashboard" className="text-sm text-white/50 hover:text-white">
          ← Back to projects
        </Link>
      </header>
      <main className="mx-auto max-w-xl px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>New project</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={onSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Project name</Label>
                <Input id="name" name="name" required placeholder="My Obby Game" />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  placeholder="What is your game about?"
                  rows={3}
                />
              </div>
              <div>
                <Label>Genre</Label>
                <Select value={genre} onValueChange={setGenre}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select genre" />
                  </SelectTrigger>
                  <SelectContent>
                    {GAME_GENRES.map((g) => (
                      <SelectItem key={g} value={g}>
                        {g}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="targetAudience">Target audience</Label>
                <Input id="targetAudience" name="targetAudience" placeholder="Kids 8-12, casual" />
              </div>
              <div>
                <Label htmlFor="monetizationModel">Monetization</Label>
                <Input
                  id="monetizationModel"
                  name="monetizationModel"
                  placeholder="Game passes, dev products, ads"
                />
              </div>
              {error && <p className="text-sm text-red-400">{error}</p>}
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Creating…" : "Create project"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
