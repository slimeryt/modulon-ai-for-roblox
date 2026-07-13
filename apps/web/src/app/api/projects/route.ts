import { NextResponse } from "next/server";
import { eq, desc, and, count } from "drizzle-orm";
import { projects } from "@modulon/db";
import { createProjectSchema } from "@modulon/shared";
import { PLAN_LIMITS } from "@modulon/shared";
import { requireDbUser, getUserPlan } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  try {
    const user = await requireDbUser();
    const db = getDb();
    const list = await db
      .select()
      .from(projects)
      .where(eq(projects.userId, user.id))
      .orderBy(desc(projects.updatedAt));
    return NextResponse.json(list);
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireDbUser();
    const db = getDb();
    const plan = await getUserPlan(user.id);
    const limits = PLAN_LIMITS[plan];

    const [{ value: projectCount }] = await db
      .select({ value: count() })
      .from(projects)
      .where(eq(projects.userId, user.id));

    if (projectCount >= limits.maxProjects) {
      return NextResponse.json(
        { error: `Project limit reached (${limits.maxProjects}). Upgrade your plan.` },
        { status: 403 },
      );
    }

    const body = createProjectSchema.parse(await req.json());
    const [project] = await db
      .insert(projects)
      .values({
        userId: user.id,
        name: body.name,
        description: body.description,
        genre: body.genre,
        targetAudience: body.targetAudience,
        monetizationModel: body.monetizationModel,
        defaultModelId: body.defaultModelId ?? "deepseek-chat",
      })
      .returning();

    return NextResponse.json(project);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Bad request";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
