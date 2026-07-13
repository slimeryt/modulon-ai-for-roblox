import { NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { projects, scripts } from "@modulon/db";
import { createScriptSchema } from "@modulon/shared";
import { requireDbUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

async function getProjectForUser(projectId: string, userId: string) {
  const db = getDb();
  const [project] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
    .limit(1);
  return project;
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const user = await requireDbUser();
    const project = await getProjectForUser(id, user.id);
    if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const body = createScriptSchema.parse(await req.json());
    const db = getDb();
    const [script] = await db
      .insert(scripts)
      .values({
        projectId: id,
        name: body.name,
        path: body.path,
        content: body.content,
        language: body.language,
      })
      .returning();

    return NextResponse.json(script);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Bad request";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
