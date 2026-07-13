import type { ChatMessage } from "../prompts";

export interface StreamChatOptions {
  apiModelId: string;
  messages: ChatMessage[];
  maxTokens?: number;
}

export interface StreamChunk {
  type: "token" | "done";
  content?: string;
  tokenIn?: number;
  tokenOut?: number;
}

export async function* streamDeepSeekChat(
  options: StreamChatOptions,
): AsyncGenerator<StreamChunk> {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) throw new Error("DEEPSEEK_API_KEY is not configured");

  const res = await fetch("https://api.deepseek.com/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: options.apiModelId,
      messages: options.messages.map((m) => ({ role: m.role, content: m.content })),
      max_tokens: options.maxTokens ?? 2048,
      stream: true,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`DeepSeek API error: ${res.status} ${err}`);
  }

  const reader = res.body?.getReader();
  if (!reader) throw new Error("No response body");

  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data: ")) continue;
      const data = trimmed.slice(6);
      if (data === "[DONE]") {
        yield { type: "done" };
        return;
      }
      try {
        const parsed = JSON.parse(data);
        const delta = parsed.choices?.[0]?.delta?.content;
        if (delta) yield { type: "token", content: delta };
      } catch {
        // skip malformed chunks
      }
    }
  }

  yield { type: "done" };
}

export async function* streamChat(
  provider: string,
  options: StreamChatOptions,
): AsyncGenerator<StreamChunk> {
  if (provider === "deepseek") {
    yield* streamDeepSeekChat(options);
    return;
  }
  throw new Error(`Provider not implemented: ${provider}`);
}
