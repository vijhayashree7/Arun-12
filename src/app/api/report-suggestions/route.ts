// GET  /api/report-suggestions?field=<registry key>&q=<typed text>
// POST /api/report-suggestions  { field, value }
//
// Smart-suggestion source for the report-details autocomplete. Returns the
// distinct previously-saved values of the requested field — actual saved
// report data (SUGGESTION_FIELDS sources) MERGED with the global remembered
// values store (SuggestionMemory — values committed in any suggestion-
// enabled field of any module, kept across reports, users, logouts and
// refreshes). Never dummy values.
//
// De-duplication is case-insensitive and whitespace-trimmed ("asme sec v"
// and "ASME Sec V" are one suggestion; the most frequent original casing is
// shown). Results are ordered by how often a value was used, then
// alphabetically, limited to 8. `q` filters case-insensitively as a
// substring ("starting characters or matching text"); an empty q returns
// the field's most common values.
//
// POST records a committed value (fire-and-forget from SuggestInput on
// blur / Enter) so a value typed NOW is suggested again later even before
// its report is saved. Duplicate submissions of the same value only bump
// the usage count — the suggestion list never shows duplicates.

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { SUGGESTION_FIELDS, isSuggestionField } from "@/lib/domain/report-suggestion-fields";

const LIMIT = 8;

export async function GET(req: NextRequest) {
  const session = await getSession(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const params = req.nextUrl.searchParams;
  const fieldKey = params.get("field") ?? "";
  const q = (params.get("q") ?? "").trim().toLowerCase();
  if (!isSuggestionField(fieldKey)) {
    return NextResponse.json({ error: `Unknown suggestion field '${fieldKey}'` }, { status: 400 });
  }

  const counts = new Map<string, { display: string; count: number }>();
  const add = (raw: unknown) => {
    if (typeof raw !== "string") return;
    const v = raw.trim();
    if (!v) return;
    // Rich-text stored values never leak their RT1 markup into suggestions.
    const plain = v.startsWith("RT1:") ? richPlain(v) : v;
    if (!plain) return;
    const key = plain.toLowerCase();
    const hit = counts.get(key);
    if (hit) hit.count += 1;
    else counts.set(key, { display: plain, count: 1 });
  };

  for (const src of SUGGESTION_FIELDS[fieldKey].sources) {
    try {
      let sql: string;
      if (src.jsonPath) {
        const je = `json_extract("${src.table}"."${src.column}", '${src.jsonPath}')`;
        sql = `SELECT ${je} AS v FROM "${src.table}" WHERE ${je} IS NOT NULL LIMIT 2000`;
      } else {
        sql = `SELECT "${src.column}" AS v FROM "${src.table}" WHERE "${src.column}" IS NOT NULL LIMIT 2000`;
      }
      const rows = (await db.$queryRawUnsafe(sql)) as Array<{ v: unknown }>;
      for (const r of rows ?? []) add(r.v);
    } catch {
      // A missing table/column or an unavailable JSON function on one
      // source must never break the whole suggestion lookup — skip it.
    }
  }

  // Global remembered values (typed by the user, stored across modules and
  // sessions) — merged into the same de-duplicated pool. A remembered value
  // outranks nothing by itself; its count simply adds to the saved-data
  // count of the same text so frequent values float up naturally.
  try {
    const memRows = await db.suggestionMemory.findMany({
      where: { fieldKey },
      select: { value: true, count: true },
      take: 2000,
    });
    for (const m of memRows ?? []) {
      const v = String(m.value ?? "").trim();
      if (!v) continue;
      const key = v.toLowerCase();
      const hit = counts.get(key);
      if (hit) hit.count += m.count;
      else counts.set(key, { display: v, count: m.count });
    }
  } catch {
    // Memory store unavailable (e.g. older database) — saved report data
    // alone still drives the suggestions.
  }

  let suggestions = Array.from(counts.values())
    .filter((s) => !q || s.display.toLowerCase().includes(q))
    .sort((a, b) => b.count - a.count || a.display.localeCompare(b.display))
    .slice(0, LIMIT)
    .map((s) => s.display);

  if (suggestions.length === 0 && q) {
    suggestions = Array.from(counts.values())
      .sort((a, b) => b.count - a.count || a.display.localeCompare(b.display))
      .slice(0, LIMIT)
      .map((s) => s.display);
  }

  return NextResponse.json({ field: fieldKey, label: SUGGESTION_FIELDS[fieldKey].label, suggestions });
}

// Remember a committed value. Non-blocking on the client; failures are
// silent (the value still becomes a suggestion once its report is saved).
export async function POST(req: NextRequest) {
  const session = await getSession(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: { field?: unknown; value?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const fieldKey = typeof body.field === "string" ? body.field : "";
  const rawValue = typeof body.value === "string" ? body.value : "";
  const value = rawValue.startsWith("RT1:") ? richPlain(rawValue) : rawValue.trim();
  if (!isSuggestionField(fieldKey)) {
    return NextResponse.json({ error: `Unknown suggestion field '${fieldKey}'` }, { status: 400 });
  }
  if (!value || value.length > 500) {
    // Empty or oversized values are not remembered (never block the UI).
    return NextResponse.json({ ok: true, remembered: false });
  }

  const valueLower = value.toLowerCase();
  try {
    await db.suggestionMemory.upsert({
      where: { fieldKey_valueLower: { fieldKey, valueLower } },
      create: { fieldKey, valueLower, value, count: 1 },
      update: { count: { increment: 1 } },
    });
  } catch {
    return NextResponse.json({ ok: true, remembered: false });
  }
  return NextResponse.json({ ok: true, remembered: true });
}

/** Plain text of a stored RT1 rich value (best effort — malformed values
    degrade to the raw text, never throw). */
function richPlain(v: string): string {
  try {
    const parsed = JSON.parse(v.slice(4)) as { segs?: Array<{ t?: unknown }> };
    if (Array.isArray(parsed?.segs)) {
      return parsed.segs.map((s) => (typeof s.t === "string" ? s.t : "")).join("").trim();
    }
  } catch {
    /* fall through */
  }
  return "";
}
