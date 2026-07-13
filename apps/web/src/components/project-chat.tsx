"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { COACHING_MODES } from "@modulon/shared";
import { Send, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ModelOption {
  id: string;
  label: string;
  tier: string;
  creditMultiplier: number;
  description: string;
  locked: boolean;
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export function ProjectChat({ projectId }: { projectId: string }) {
  const [mode, setMode] = useState("general");
  const [modelId, setModelId] = useState("deepseek-chat");
  const [models, setModels] = useState<ModelOption[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [conversationId, setConversationId] = useState<string | undefined>();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/models")
      .then((r) => r.json())
      .then((data) => setModels(data.models ?? []));
    fetch(`/api/projects/${projectId}/messages`)
      .then((r) => r.json())
      .then((data) => {
        if (data.messages?.length) {
          setMessages(data.messages);
          setConversationId(data.conversationId);
          if (data.mode) setMode(data.mode);
          if (data.modelId) setModelId(data.modelId);
        }
      });
  }, [projectId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const selectedModel = models.find((m) => m.id === modelId);

  const send = useCallback(async () => {
    const text = input.trim();
    if (!text || sending) return;
    setInput("");
    setError("");
    setSending(true);
    const userMsg: Message = { id: `u-${Date.now()}`, role: "user", content: text };
    setMessages((m) => [...m, userMsg]);

    try {
      const res = await fetch(`/api/projects/${projectId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text, mode, modelId, conversationId }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Request failed");
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let assistantText = "";
      const assistantId = `a-${Date.now()}`;
      setMessages((m) => [...m, { id: assistantId, role: "assistant", content: "" }]);

      if (reader) {
        let buffer = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            try {
              const data = JSON.parse(line.slice(6));
              if (data.type === "token" && data.content) {
                assistantText += data.content;
                setMessages((m) =>
                  m.map((msg) =>
                    msg.id === assistantId ? { ...msg, content: assistantText } : msg,
                  ),
                );
              }
              if (data.type === "done" && data.conversationId) {
                setConversationId(data.conversationId);
              }
            } catch {
              // skip
            }
          }
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
      setMessages((m) => m.filter((msg) => msg.id !== userMsg.id));
    } finally {
      setSending(false);
    }
  }, [input, sending, mode, modelId, conversationId, projectId]);

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col">
      <div className="flex flex-wrap items-center gap-3 border-b border-white/10 px-4 py-3">
        <Select value={mode} onValueChange={setMode}>
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {COACHING_MODES.map((m) => (
              <SelectItem key={m.id} value={m.id}>
                {m.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={modelId} onValueChange={setModelId}>
          <SelectTrigger className="w-[200px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {models.map((m) => (
              <SelectItem key={m.id} value={m.id} disabled={m.locked}>
                {m.label} {m.locked ? "(upgrade)" : `(${m.creditMultiplier}×)`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {selectedModel && (
          <Badge className="capitalize">{selectedModel.tier}</Badge>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.length === 0 && (
          <p className="text-center text-white/30 text-sm mt-12">
            Ask Modulon anything about your Roblox game
          </p>
        )}
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === "user"
                    ? "bg-white text-black"
                    : "bg-white/8 border border-white/10 text-white/85"
                }`}
              >
                {msg.content || (sending && msg.role === "assistant" ? "…" : "")}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={bottomRef} />
      </div>

      {error && (
        <p className="px-4 text-sm text-red-400">{error}</p>
      )}

      <div className="border-t border-white/10 p-4">
        <div className="flex gap-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            placeholder="Message Modulon…"
            disabled={sending}
            rows={2}
            className="resize-none"
          />
          <Button onClick={send} disabled={sending || !input.trim()} size="icon" className="shrink-0 h-auto">
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </div>
        {selectedModel && (
          <p className="mt-2 text-xs text-white/30">
            Uses {selectedModel.creditMultiplier} credit{selectedModel.creditMultiplier > 1 ? "s" : ""} per message
          </p>
        )}
      </div>
    </div>
  );
}
