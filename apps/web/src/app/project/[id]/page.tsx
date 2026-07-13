import { notFound } from "next/navigation";
import { eq, and } from "drizzle-orm";
import { projects, scripts } from "@modulon/db";
import { requireDbUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { ProjectWorkspace } from "@/components/project-workspace";

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireDbUser();
  const db = getDb();

  const [project] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, id), eq(projects.userId, user.id)))
    .limit(1);

  if (!project) notFound();

  const projectScripts = await db
    .select()
    .from(scripts)
    .where(eq(scripts.projectId, id));

  return <ProjectWorkspace project={project} initialScripts={projectScripts} />;
}
