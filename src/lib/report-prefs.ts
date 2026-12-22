// ─── Global report UI prefs — shared by ALL report modules ───
// One small library powering the two client-requested global features:
//
//   1. "+ Add Column" on every editable report table — user-defined
//      columns are stored per TABLE KEY together with their per-row
//      values, so nothing in the existing table model / row normalizers
//      has to change.
//   2. "Remove Section" on every report section — a removed section key
//      disappears from the editor AND from the generated PDF / Word
//      report; neighbours and saved data are untouched and the restore
//      panel brings the section back in its original position.
//
// Storage: pipeline-family reports persist the whole blob in the
// PipelineInspection.uiPrefs column; single-blob modules (Metro, ECT,
// RFET, VBT, Hardness, UT-GOV, Borescope, HoseScope …) store the same
// shape inside their formState JSON under the `uiPrefs` key.

export interface ReportUserColumn {
  /** Stable id (never user-edited) — keys the per-row values. */
  id: string;
  /** The custom column heading shown in the table header. */
  label: string;
}

export interface ReportUiPrefs {
  /** Per-table user-added columns: tableKey → columns (in added order). */
  userColumns?: Record<string, ReportUserColumn[]>;
  /** Per-table per-row values: tableKey → rowKey → colId → text. */
  userColumnValues?: Record<string, Record<string, Record<string, string>>>;
  /** Removed section keys (original order is the render order). */
  removedSections?: string[];
}

export const EMPTY_REPORT_UI_PREFS: ReportUiPrefs = {};

function str(v: unknown, cap: number): string {
  return String(v ?? "").slice(0, cap);
}

function normColumns(v: unknown): ReportUserColumn[] {
  if (!Array.isArray(v)) return [];
  return v
    .slice(0, 40)
    .map((c) => {
      const o = (c ?? {}) as Record<string, unknown>;
      return { id: str(o.id, 60), label: str(o.label, 200) };
    })
    .filter((c) => c.id !== "" );
}

function normValues(v: unknown): Record<string, Record<string, Record<string, string>>> {
  if (!v || typeof v !== "object" || Array.isArray(v)) return {};
  const out: Record<string, Record<string, Record<string, string>>> = {};
  for (const [tk, rows] of Object.entries(v as Record<string, unknown>).slice(0, 80)) {
    if (!rows || typeof rows !== "object" || Array.isArray(rows)) continue;
    const tableVals: Record<string, Record<string, string>> = {};
    for (const [rk, cols] of Object.entries(rows as Record<string, unknown>).slice(0, 2000)) {
      if (!cols || typeof cols !== "object" || Array.isArray(cols)) continue;
      const rowVals: Record<string, string> = {};
      for (const [ck, cv] of Object.entries(cols as Record<string, unknown>).slice(0, 40)) {
        rowVals[ck.slice(0, 60)] = str(cv, 4000);
      }
      tableVals[rk.slice(0, 120)] = rowVals;
    }
    out[tk.slice(0, 120)] = tableVals;
  }
  return out;
}

/** Parse the stored prefs JSON (null / malformed → empty prefs). */
export function parseReportUiPrefs(json: string | null | undefined): ReportUiPrefs {
  if (!json || typeof json !== "string" || json.trim() === "") return { ...EMPTY_REPORT_UI_PREFS };
  try {
    const o = JSON.parse(json) as Record<string, unknown>;
    const removed = Array.isArray(o.removedSections)
      ? o.removedSections.slice(0, 200).map((s) => str(s, 160)).filter(Boolean)
      : [];
    const prefs: ReportUiPrefs = {};
    const uc = normColumns; // reuse for shape validation per table key
    if (o.userColumns && typeof o.userColumns === "object" && !Array.isArray(o.userColumns)) {
      const cols: Record<string, ReportUserColumn[]> = {};
      for (const [tk, list] of Object.entries(o.userColumns as Record<string, unknown>).slice(0, 80)) {
        cols[tk.slice(0, 120)] = uc(list);
      }
      prefs.userColumns = cols;
    }
    const uv = normValues(o.userColumnValues);
    if (Object.keys(uv).length) prefs.userColumnValues = uv;
    if (removed.length) prefs.removedSections = removed;
    return prefs;
  } catch {
    return { ...EMPTY_REPORT_UI_PREFS };
  }
}

/** Serialize prefs for storage (compact JSON; "{}" when empty). */
export function serializeReportUiPrefs(p: ReportUiPrefs): string {
  const clean: ReportUiPrefs = {};
  if (p.userColumns && Object.keys(p.userColumns).length) clean.userColumns = p.userColumns;
  if (p.userColumnValues && Object.keys(p.userColumnValues).length) clean.userColumnValues = p.userColumnValues;
  if (p.removedSections && p.removedSections.length) clean.removedSections = p.removedSections;
  return JSON.stringify(Object.keys(clean).length ? clean : {});
}

/** Merge `patch` into `base` and serialize — used by save paths that only
    know one feature so the other feature's data is never lost. */
export function mergeReportUiPrefs(
  baseJson: string | null | undefined,
  patch: ReportUiPrefs,
): string {
  const base = parseReportUiPrefs(baseJson);
  const merged: ReportUiPrefs = {
    ...base,
    ...patch,
  };
  return serializeReportUiPrefs(merged);
}

/** A new user column with a collision-safe id. */
export function newUserColumn(label: string, existing: ReportUserColumn[] = []): ReportUserColumn {
  const base = "uc";
  let id = `${base}-${Date.now().toString(36)}`;
  let n = 1;
  while (existing.some((c) => c.id === id)) id = `${base}-${Date.now().toString(36)}-${n++}`;
  return { id, label: label.slice(0, 200) };
}

/** True when the section key was removed by the user — the render layer
    (editor, PDF, Word) skips it entirely. */
export function isSectionRemoved(prefs: ReportUiPrefs | null | undefined, key: string): boolean {
  return !!prefs?.removedSections?.includes(key);
}
