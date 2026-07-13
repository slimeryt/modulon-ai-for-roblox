import { NextResponse } from "next/server";
import { requireDbUser } from "@/lib/auth";
import { getUsage } from "@/lib/usage";

export async function GET() {
  try {
    const user = await requireDbUser();
    const usage = await getUsage(user.id);
    return NextResponse.json(usage);
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
