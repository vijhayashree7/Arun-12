"use client";

// ─── Global report controls — shared by ALL report modules ───
// Reusable editor controls for the two client-requested global features:
//   • AddColumnControl  — the "+ Add Column" button + inline custom-heading
//     entry (the proven Metro UT pattern) used by every editable table.
//   • UserColumnTh / UserColumnTd — the header / data cells of a
//     user-added column (deletable header, plain editable cell).
//   • SectionRemoveButton — the small ✕ in a section title row; removing
//     hides the section in the editor AND in the generated PDF / Word.
import { useState } from "react";
import { Columns3, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { newUserColumn, type ReportUserColumn } from "@/lib/report-prefs";

/** "+ Add Column" button + inline heading entry — the new column appears
    after the table's existing columns; its heading is fully custom. */
export function AddColumnControl({
  columns,
  onAdd,
  size = "sm",
}: {
  columns: ReportUserColumn[];
  onAdd: (col: ReportUserColumn) => void;
  size?: "sm" | "default";
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const submit = () => {
    const label = name.trim();
    if (!label) return;
    onAdd(newUserColumn(label, columns));
    setOpen(false);
    setName("");
  };
  return (
    <>
      <Button variant="outline" size={size} onClick={() => { setOpen(true); setName(""); }}>
        <Columns3 className="mr-1 h-3.5 w-3.5" /> Add Column
      </Button>
      {open && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-zinc-700">New column heading:</span>
          <Input
            value={name}
            autoFocus
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") submit();
              if (e.key === "Escape") setOpen(false);
            }}
            placeholder="e.g. Paint Thickness — appears after the existing columns"
            className="h-8 max-w-xs text-xs"
          />
          <Button size="sm" className="h-8" onClick={submit}>Add</Button>
          <Button size="sm" variant="outline" className="h-8" onClick={() => setOpen(false)}>Cancel</Button>
        </div>
      )}
    </>
  );
}

/** Header cell of a user-added column — heading + per-column delete. */
export function UserColumnTh({
  col,
  onDelete,
  minWidth = 90,
}: {
  col: ReportUserColumn;
  onDelete: () => void;
  minWidth?: number;
}) {
  return (
    <th
      className="border border-[#9ca3af] bg-[#f1f4f9] px-2 py-2 text-center"
      style={{ minWidth }}
    >
      <div className="flex items-center justify-center gap-1">
        <span>{col.label}</span>
        <button
          onClick={onDelete}
          className="ml-1 text-orange-300 hover:text-orange-100"
          title={`Delete "${col.label}" column`}
        >
          <X className="h-3 w-3" />
        </button>
      </div>
    </th>
  );
}

/** Data cell of a user-added column — a plain editable text input. */
export function UserColumnTd({
  value,
  onChange,
  ariaLabel,
}: {
  value: string;
  onChange: (v: string) => void;
  ariaLabel?: string;
}) {
  return (
    <td className="border border-zinc-300 p-1 text-center">
      <Input
        type="text"
        className="h-8 text-xs text-center"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="—"
        aria-label={ariaLabel}
      />
    </td>
  );
}

/** The "Remove Section" ✕ — placed next to a section's title. Removing
    hides the section everywhere (editor + PDF + Word) without touching
    neighbouring sections or saved data; the module's restore panel brings
    it back. */
export function SectionRemoveButton({
  onRemove,
  sectionTitle,
}: {
  onRemove: () => void;
  sectionTitle: string;
}) {
  return (
    <Button
      variant="ghost"
      size="sm"
      className="h-7 w-7 shrink-0 p-0 text-red-500 hover:bg-red-50 hover:text-red-700"
      onClick={onRemove}
      title={`Remove the "${sectionTitle}" section (restorable; it disappears from the editor and the generated report)`}
    >
      <X className="h-4 w-4" />
    </Button>
  );
}

/** "Add Section"-style restore chip — rendered in the module's restore
    panel for every removed section. */
export function SectionRestoreChip({
  label,
  onRestore,
}: {
  label: string;
  onRestore: () => void;
}) {
  return (
    <button
      type="button"
      className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-xs text-amber-900 hover:underline"
      onClick={onRestore}
      title={`Restore the "${label}" section`}
    >
      <Plus className="mr-0.5 inline h-3 w-3" />
      Restore {label}
    </button>
  );
}
