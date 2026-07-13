import { z } from "zod";

export const coachingModeSchema = z.enum([
  "debug",
  "review",
  "design",
  "economy",
  "retention",
  "general",
]);

export const createProjectSchema = z.object({
  name: z.string().min(1).max(120),
  description: z.string().max(2000).optional(),
  genre: z.string().max(50).optional(),
  targetAudience: z.string().max(500).optional(),
  monetizationModel: z.string().max(500).optional(),
  defaultModelId: z.string().optional(),
});

export const updateProjectSchema = createProjectSchema.partial();

export const createScriptSchema = z.object({
  name: z.string().min(1).max(200),
  path: z.string().max(500).optional(),
  content: z.string().max(100_000),
  language: z.string().default("luau"),
});

export const sendMessageSchema = z.object({
  content: z.string().min(1).max(20_000),
  mode: coachingModeSchema,
  modelId: z.string().min(1),
  conversationId: z.string().uuid().optional(),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
export type CreateScriptInput = z.infer<typeof createScriptSchema>;
export type SendMessageInput = z.infer<typeof sendMessageSchema>;
