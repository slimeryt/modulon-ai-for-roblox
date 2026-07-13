import { NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { projects, scripts } from "@modulon/db";
import { requireDbUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string; scriptId: string }> },
) {
  try {
    const { id, scriptId } = await params;
    const user = await requireDbUser();
    const db = getDb();

    const [project] = await db
      .select()
      .from(projects)
      .where(and(eq(projects.id, id), eq(projects.userId, user.id)))
      .limit(1);
    if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

    await db
      .delete(scripts)
      .where(and(eq(scripts.id, scriptId), eq(scripts.projectId, id)));

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
