"use client";

import { useState } from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { ProjectChat } from "@/components/project-chat";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface Script {
  id: string;
  name: string;
  path?: string | null;
  content: string;
}

interface Project {
  id: string;
  name: string;
  description?: string | null;
  genre?: string | null;
}

export function ProjectWorkspace({
  project,
  initialScripts,
}: {
  project: Project;
  initialScripts: Script[];
}) {
  const [tab, setTab] = useState<"chat" | "scripts">("chat");
  const [scripts, setScripts] = useState(initialScripts);
  const [scriptName, setScriptName] = useState("");
  const [scriptPath, setScriptPath] = useState("");
  const [scriptContent, setScriptContent] = useState("");

  async function addScript() {
    if (!scriptName.trim() || !scriptContent.trim()) return;
    const res = await fetch(`/api/projects/${project.id}/scripts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: scriptName,
        path: scriptPath || undefined,
        content: scriptContent,
      }),
    });
    if (res.ok) {
      const s = await res.json();
      setScripts((prev) => [...prev, s]);
      setScriptName("");
      setScriptPath("");
      setScriptContent("");
    }
  }

  async function deleteScript(id: string) {
    await fetch(`/api/projects/${project.id}/scripts/${id}`, { method: "DELETE" });
    setScripts((prev) => prev.filter((s) => s.id !== id));
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-white/10 h-14 flex items-center px-4 gap-4">
        <Link href="/dashboard" className="text-sm text-white/50 hover:text-white">
          ← Projects
        </Link>
        <span className="font-medium">{project.name}</span>
        <div className="ml-auto flex gap-2">
          <Button
            variant={tab === "chat" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setTab("chat")}
          >
            Coach
          </Button>
          <Button
            variant={tab === "scripts" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setTab("scripts")}
          >
            Scripts ({scripts.length})
          </Button>
        </div>
      </header>

      {tab === "chat" ? (
        <ProjectChat projectId={project.id} />
      ) : (
        <main className="mx-auto max-w-3xl w-full px-4 py-8 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Add script context</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label>Name</Label>
                <Input value={scriptName} onChange={(e) => setScriptName(e.target.value)} placeholder="ServerMain" />
              </div>
              <div>
                <Label>Path (optional)</Label>
                <Input value={scriptPath} onChange={(e) => setScriptPath(e.target.value)} placeholder="ServerScriptService.Main" />
              </div>
              <div>
                <Label>Luau code</Label>
                <Textarea
                  value={scriptContent}
                  onChange={(e) => setScriptContent(e.target.value)}
                  rows={10}
                  className="font-mono text-xs"
                  placeholder="-- paste your script here"
                />
              </div>
              <Button onClick={addScript}>Add script</Button>
            </CardContent>
          </Card>

          {scripts.map((s) => (
            <Card key={s.id}>
              <CardHeader className="flex flex-row items-center justify-between py-3">
                <CardTitle className="text-sm font-mono">{s.path || s.name}</CardTitle>
                <Button variant="ghost" size="icon" onClick={() => deleteScript(s.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent>
                <pre className="text-xs text-white/60 overflow-x-auto max-h-48">{s.content.slice(0, 500)}…</pre>
              </CardContent>
            </Card>
          ))}
        </main>
      )}
    </div>
  );
}
