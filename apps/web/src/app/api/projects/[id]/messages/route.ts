import { NextResponse } from "next/server";
import { eq, and, asc, desc } from "drizzle-orm";
import { buildMessages, streamChat, getModelById } from "@modulon/ai";
import type { CoachingModeId } from "@modulon/shared";
import { sendMessageSchema, planAtLeast } from "@modulon/shared";
import {
  projects,
  scripts,
  conversations,
  messages,
  models,
} from "@modulon/db";
import { requireDbUser, getUserPlan } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { checkAndChargeCredits, chargeCredits } from "@/lib/usage";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const user = await requireDbUser();
    const db = getDb();

    const [project] = await db
      .select()
      .from(projects)
      .where(and(eq(projects.id, id), eq(projects.userId, user.id)))
      .limit(1);
    if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const [conversation] = await db
      .select()
      .from(conversations)
      .where(eq(conversations.projectId, id))
      .orderBy(desc(conversations.createdAt))
      .limit(1);

    if (!conversation) {
      return NextResponse.json({ messages: [], conversationId: null });
    }

    const history = await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, conversation.id))
      .orderBy(asc(messages.createdAt));

    return NextResponse.json({
      conversationId: conversation.id,
      mode: conversation.mode,
      modelId: conversation.modelId,
      messages: history
        .filter((m) => m.role !== "system")
        .map((m) => ({ id: m.id, role: m.role, content: m.content })),
    });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const user = await requireDbUser();
    const db = getDb();
    const plan = await getUserPlan(user.id);
    const body = sendMessageSchema.parse(await req.json());

    const [project] = await db
      .select()
      .from(projects)
      .where(and(eq(projects.id, id), eq(projects.userId, user.id)))
      .limit(1);
    if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const modelDef = getModelById(body.modelId);
    if (!modelDef) return NextResponse.json({ error: "Unknown model" }, { status: 400 });

    const [dbModel] = await db
      .select()
      .from(models)
      .where(eq(models.id, body.modelId))
      .limit(1);

    const minPlan = dbModel?.minPlan ?? modelDef.minPlan;
    if (!planAtLeast(plan, minPlan)) {
      return NextResponse.json(
        { error: "This model requires a Creator plan or higher." },
        { status: 403 },
      );
    }

    const credits = dbModel?.creditMultiplier ?? modelDef.creditMultiplier;
    await checkAndChargeCredits(user.id, credits);

    let conversationId = body.conversationId;
    if (!conversationId) {
      const [conv] = await db
        .insert(conversations)
        .values({
          projectId: id,
          mode: body.mode,
          modelId: body.modelId,
          title: body.content.slice(0, 80),
        })
        .returning();
      conversationId = conv.id;
    } else {
      await db
        .update(conversations)
        .set({ modelId: body.modelId, mode: body.mode })
        .where(eq(conversations.id, conversationId));
    }

    const projectScripts = await db
      .select()
      .from(scripts)
      .where(eq(scripts.projectId, id));

    const historyRows = await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(asc(messages.createdAt));

    const history = historyRows
      .filter((m) => m.role === "user" || m.role === "assistant")
      .map((m) => ({ role: m.role as "user" | "assistant", content: m.content }));

    await db.insert(messages).values({
      conversationId,
      role: "user",
      content: body.content,
      modelId: body.modelId,
      creditsCharged: 0,
    });

    const aiMessages = buildMessages(
      body.mode as CoachingModeId,
      {
        name: project.name,
        description: project.description,
        genre: project.genre,
        targetAudience: project.targetAudience,
        monetizationModel: project.monetizationModel,
        scripts: projectScripts.map((s) => ({
          name: s.name,
          path: s.path,
          content: s.content,
        })),
      },
      history,
      body.content,
    );

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        let full = "";
        try {
          for await (const chunk of streamChat(modelDef.provider, {
            apiModelId: modelDef.apiModelId,
            messages: aiMessages,
          })) {
            if (chunk.type === "token" && chunk.content) {
              full += chunk.content;
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ type: "token", content: chunk.content })}\n\n`),
              );
            }
          }

          await db.insert(messages).values({
            conversationId,
            role: "assistant",
            content: full,
            modelId: body.modelId,
            creditsCharged: credits,
          });
          await chargeCredits(user.id, credits);

          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ type: "done", conversationId })}\n\n`,
            ),
          );
        } catch (e) {
          const msg = e instanceof Error ? e.message : "AI error";
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ type: "error", error: msg })}\n\n`),
          );
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Bad request";
    const status = msg.includes("limit") ? 403 : 400;
    return NextResponse.json({ error: msg }, { status });
  }
}
