// GET /api/pipeline-inspections/[id]/photos/[photoId]/raw
// Serve the raw image file from disk (for <img> tags in the photo preview).

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { readFileSync, existsSync, readdirSync } from "fs";
import { join } from "path";
import { resolveStoredFile } from "@/lib/storage-paths";
import { WORKSPACE_ROOT } from "@/lib/workspace-root";

export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string; photoId: string }> }) {
  const session = await getSession(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id, photoId } = await ctx.params;

  const report = await db.pipelineInspection.findUnique({ where: { id } });
  if (!report) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const isAdmin = session.dashboardRole === "ADMIN";
  if (!isAdmin && report.inspectorId !== session.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const photo = await db.reportPhoto.findUnique({ where: { id: photoId } });
  if (!photo || photo.pipelineInspectionId !== id) {
    return NextResponse.json({ error: "Photo not found" }, { status: 404 });
  }

  // Legacy rows may carry absolute paths recorded on an earlier workspace
  // root — resolve them to the CURRENT storage/photos directory (shared
  // resolver first, then a basename fallback for re-rooted files) so saved
  // photographs never break after an application move.
  let diskPath: string | null = resolveStoredFile(photo.filePath);
  if (!diskPath) {
    const base = String(photo.filePath ?? "").trim().replaceAll("\\", "/").split("/").pop() ?? "";
    if (base && !base.includes("..")) {
      try {
        const dir = join(WORKSPACE_ROOT, "storage", "photos");
        const hit = readdirSync(dir).find((f) => f === base);
        if (hit && existsSync(join(dir, hit))) diskPath = join(dir, hit);
      } catch { /* storage dir missing */ }
    }
  }
  if (!diskPath || !existsSync(diskPath)) {
    return NextResponse.json({ error: "File not found on disk" }, { status: 404 });
  }

  const buf = readFileSync(diskPath);
  const safeFilename = photo.fileName.replace(/[^\w.-]/g, "_");
  return new NextResponse(buf, {
    headers: {
      "Content-Type": photo.mimeType,
      "Content-Disposition": `inline; filename="${safeFilename}"`,
      "Content-Length": String(buf.length),
      "Cache-Control": "private, max-age=3600",
    },
  });
}
