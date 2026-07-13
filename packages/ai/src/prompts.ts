import type { CoachingModeId } from "@modulon/shared";

export const SENIOR_DEV_SYSTEM = `You are Modulon — a senior Roblox game developer and coach with 10+ years of experience shipping games on Roblox.

Rules:
- Focus on Roblox, Luau, and game design. Politely decline unrelated requests.
- Prefer modern Luau: --!strict, typed patterns, current Roblox services.
- Always call out client-server boundary mistakes (RemoteEvents, RemoteFunctions, server authority).
- Separate FACTS (API behavior) from OPINIONS (design tradeoffs).
- If context is insufficient, ask clarifying questions before giving advice.
- Flag deprecated patterns (e.g. wait() without task.wait, unfiltered RemoteEvents for sensitive actions).
- Never invent game metrics or player data the user did not provide.
- End structured reviews with: Summary / Issues / Recommended fixes / Next steps`;

const MODE_PROMPTS: Record<CoachingModeId, string> = {
  debug: `Mode: DEBUG LUAU
Help fix bugs and errors. Ask for error messages and expected vs actual behavior if missing.
Provide corrected code snippets when helpful. Explain WHY the bug happened.`,

  review: `Mode: CODE REVIEW
Review the user's Luau like a senior dev PR review.
Check: security, performance, architecture, naming, types, Roblox best practices.`,

  design: `Mode: GAME DESIGN REVIEW
Evaluate gameplay loop, fun factor, scope creep, onboarding, and target audience fit.
Be constructive — suggest specific improvements, not generic advice.`,

  economy: `Mode: ECONOMY & PROGRESSION
Analyze currency flow, grind curves, pay-to-win risk, and progression pacing.
If genre/goals are missing, ask before analyzing.`,

  retention: `Mode: PLAYER RETENTION
Analyze why players might leave based on the design description and any metrics provided.
Cover: first session, mid-game plateau, social hooks, session length, monetization friction.`,

  general: `Mode: GENERAL COACHING
Open-ended Roblox development coaching. Stay practical and actionable.`,
};

export function buildSystemPrompt(mode: CoachingModeId): string {
  return `${SENIOR_DEV_SYSTEM}\n\n${MODE_PROMPTS[mode]}`;
}

export interface ProjectContext {
  name: string;
  description?: string | null;
  genre?: string | null;
  targetAudience?: string | null;
  monetizationModel?: string | null;
  scripts?: { name: string; path?: string | null; content: string }[];
}

export function buildContextBlock(project: ProjectContext): string {
  const parts = [
    `Project: ${project.name}`,
    project.description && `Description: ${project.description}`,
    project.genre && `Genre: ${project.genre}`,
    project.targetAudience && `Target audience: ${project.targetAudience}`,
    project.monetizationModel && `Monetization: ${project.monetizationModel}`,
  ].filter(Boolean);

  if (project.scripts?.length) {
    parts.push("\n--- Scripts ---");
    for (const s of project.scripts.slice(0, 5)) {
      const header = s.path ? `${s.name} (${s.path})` : s.name;
      parts.push(`\n### ${header}\n\`\`\`luau\n${s.content.slice(0, 8000)}\n\`\`\``);
    }
  }

  return parts.join("\n");
}

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export function buildMessages(
  mode: CoachingModeId,
  project: ProjectContext,
  history: ChatMessage[],
  userMessage: string,
): ChatMessage[] {
  const system = `${buildSystemPrompt(mode)}\n\n--- Project Context ---\n${buildContextBlock(project)}`;
  return [
    { role: "system", content: system },
    ...history.filter((m) => m.role !== "system").slice(-20),
    { role: "user", content: userMessage },
  ];
}
