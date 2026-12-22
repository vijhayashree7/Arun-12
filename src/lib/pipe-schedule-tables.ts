// ─── ASME B36.10M / B36.19M — nominal pipe wall thickness lookup ───
// GENERATED FILE — do not hand-edit values. Produced by
// scripts/gen-pipe-tables.py from the published chart
// "Steel Pipe Dimensions Chart ANSI B36.10 & 36.19" (octalsteel.com).
// Every value is transcribed 1:1 from that chart (parse validated against
// standard identities); a size/schedule cell the chart leaves blank is
// ABSENT here and the app falls back to manual entry — never an invented
// or approximated thickness.
//
//   • ASME_B36_CS — carbon steel (ASME B36.10M), wall thickness in mm.
//   • ASME_B36_SS — stainless steel (ASME B36.19M): the schedules B36.19M
//     itself defines (5S / 10S / 40S / 80S). Stainless pipe ordered in other
//     schedules (STD / XS / Sch 10 / 40 / 80 / 160 …) is dimensioned per
//     B36.10M, so the lookup falls back to the B36.10M table for those.
export const ASME_B36_CS: Record<string, Record<string, number>> = {
  "0.125": { "10S": 1.24, "40S": 1.73, "STD": 1.73, "40": 1.73, "80S": 2.41, "XS": 2.41, "80": 2.41 },
  "0.25": { "10S": 1.65, "40S": 2.24, "STD": 2.24, "40": 2.24, "80S": 3.02, "XS": 3.02, "80": 3.02 },
  "0.375": { "10S": 1.65, "40S": 2.31, "STD": 2.31, "40": 2.31, "80S": 3.2, "XS": 3.2, "80": 3.2 },
  "0.5": { "5S": 1.65, "10S": 2.11, "40S": 2.77, "STD": 2.77, "40": 2.77, "80S": 3.73, "XS": 3.73, "80": 3.73, "160": 4.78, "XXS": 7.47 },
  "0.75": { "5S": 1.65, "10S": 2.11, "40S": 2.87, "STD": 2.87, "40": 2.87, "80S": 3.91, "XS": 3.91, "80": 3.91, "160": 5.56, "XXS": 7.82 },
  "1": { "5S": 1.65, "10S": 2.77, "40S": 3.38, "STD": 3.38, "40": 3.38, "80S": 4.55, "XS": 4.55, "80": 4.55, "160": 6.35, "XXS": 9.09 },
  "1.25": { "5S": 1.65, "10S": 2.77, "40S": 3.56, "STD": 3.56, "40": 3.56, "80S": 4.85, "XS": 4.85, "80": 4.85, "160": 6.35, "XXS": 9.7 },
  "1.5": { "5S": 1.65, "10S": 2.77, "40S": 3.68, "STD": 3.68, "40": 3.68, "80S": 5.08, "XS": 5.08, "80": 5.08, "160": 7.14, "XXS": 10.15 },
  "2": { "5S": 1.65, "10S": 2.77, "40S": 3.91, "STD": 3.91, "40": 3.91, "80S": 5.54, "XS": 5.54, "80": 5.54, "160": 8.74, "XXS": 11.07 },
  "2.5": { "5S": 2.11, "10S": 3.05, "40S": 5.16, "STD": 5.16, "40": 5.16, "80S": 7.01, "XS": 7.01, "80": 7.01, "160": 9.53, "XXS": 14.02 },
  "3": { "5S": 2.11, "10S": 3.05, "40S": 5.49, "STD": 5.49, "40": 5.49, "80S": 7.62, "XS": 7.62, "80": 7.62, "160": 11.13, "XXS": 15.24 },
  "3.5": { "5S": 2.11, "10S": 3.05, "40S": 5.74, "STD": 5.74, "40": 5.74, "80S": 8.08, "XS": 8.08, "80": 8.08 },
  "4": { "5S": 2.11, "10S": 3.05, "40S": 6.02, "STD": 6.02, "40": 6.02, "80S": 8.56, "XS": 8.56, "80": 8.56, "120": 11.13, "140": 13.49, "160": 17.12 },
  "5": { "5S": 2.77, "10S": 3.4, "40S": 6.55, "STD": 6.55, "40": 6.55, "80S": 9.53, "XS": 9.53, "80": 9.53, "120": 12.7, "140": 15.88, "160": 19.05 },
  "6": { "5S": 2.77, "10S": 3.4, "40S": 7.11, "STD": 7.11, "40": 7.11, "80S": 10.97, "XS": 10.97, "80": 10.97, "120": 14.27, "140": 18.26, "160": 21.95 },
  "8": { "5S": 2.77, "10S": 3.76, "10": 6.35, "20": 7.04, "40S": 8.18, "STD": 8.18, "40": 8.18, "60": 10.31, "80S": 12.7, "XS": 12.7, "80": 12.7, "100": 15.09, "120": 18.26, "140": 20.62, "160": 23.01, "XXS": 22.23 },
  "10": { "5S": 3.4, "10S": 4.19, "10": 6.35, "20": 7.8, "40S": 9.27, "STD": 9.27, "40": 9.27, "60": 12.7, "80S": 12.7, "XS": 12.7, "80": 15.09, "100": 18.26, "120": 21.44, "140": 25.4, "160": 28.58, "XXS": 25.4 },
  "12": { "5S": 3.96, "10S": 4.57, "10": 6.35, "20": 8.38, "40S": 9.53, "STD": 9.53, "40": 10.31, "60": 14.27, "80S": 12.7, "XS": 12.7, "80": 17.48, "100": 21.44, "120": 25.4, "140": 28.58, "160": 33.32, "XXS": 25.4 },
  "14": { "5S": 3.96, "10S": 4.78, "10": 6.35, "20": 7.92, "30": 9.53, "STD": 9.53, "40": 11.13, "60": 15.09, "XS": 12.7, "80": 19.05, "100": 23.83, "120": 27.79, "140": 31.75, "160": 35.71 },
  "16": { "5S": 4.19, "10S": 4.78, "10": 6.35, "20": 7.92, "30": 9.53, "STD": 9.53, "40": 12.7, "60": 16.66, "XS": 12.7, "80": 21.44, "100": 26.19, "120": 30.96, "140": 36.53, "160": 40.49 },
  "18": { "5S": 4.19, "10S": 4.78, "10": 6.35, "20": 7.92, "30": 11.13, "STD": 9.53, "40": 14.27, "60": 19.05, "XS": 12.7, "80": 23.83, "100": 29.36, "120": 34.93, "140": 39.67, "160": 45.24 },
  "20": { "5S": 4.78, "10S": 5.54, "10": 6.35, "20": 9.53, "30": 12.7, "STD": 9.53, "40": 15.09, "60": 20.62, "XS": 12.7, "80": 26.19, "100": 32.54, "120": 38.1, "140": 44.45, "160": 50.01 },
  "22": { "5S": 4.78, "10S": 5.54, "10": 6.35, "20": 9.53, "30": 12.7, "STD": 9.53, "80S": 22.23, "XS": 12.7, "80": 28.58, "100": 34.93, "120": 41.28, "140": 47.63, "160": 53.98 },
  "24": { "5S": 5.54, "10S": 6.35, "10": 6.35, "20": 9.53, "30": 14.27, "STD": 9.53, "40": 17.48, "60": 24.61, "XS": 12.7, "80": 30.96, "100": 38.89, "120": 46.02, "140": 52.37, "160": 59.54 },
  "26": { "10": 7.92, "20": 12.7, "STD": 9.53, "XS": 12.7 },
  "28": { "10": 7.92, "20": 12.7, "30": 15.88, "STD": 9.53, "XS": 12.7 },
  "30": { "5S": 6.35, "10S": 7.92, "10": 7.92, "20": 12.7, "30": 15.88, "STD": 9.53, "XS": 12.7 },
  "32": { "10": 7.92, "20": 12.7, "30": 15.88, "STD": 9.53, "40": 17.48, "XS": 12.7 },
  "34": { "10": 7.92, "20": 12.7, "30": 15.88, "STD": 9.53, "40": 17.48, "XS": 12.7 },
  "36": { "10": 7.92, "20": 12.7, "30": 15.88, "STD": 9.53, "40": 19.05, "XS": 12.7 },
  "38": { "STD": 9.53, "XS": 12.7 },
  "40": { "STD": 9.53, "XS": 12.7 },
  "42": { "20": 12.7, "30": 15.88, "STD": 9.53, "40": 19.05, "XS": 12.7 },
  "44": { "STD": 9.53, "XS": 12.7 },
  "46": { "STD": 9.53, "XS": 12.7 },
  "48": { "STD": 9.53, "XS": 12.7 }
};

export const ASME_B36_SS: Record<string, Record<string, number>> = {
  "0.125": { "10S": 1.24, "40S": 1.73, "80S": 2.41 },
  "0.25": { "10S": 1.65, "40S": 2.24, "80S": 3.02 },
  "0.375": { "10S": 1.65, "40S": 2.31, "80S": 3.2 },
  "0.5": { "10S": 2.11, "40S": 2.77, "80S": 3.73 },
  "0.75": { "10S": 2.11, "40S": 2.87, "80S": 3.91 },
  "1": { "10S": 2.77, "40S": 3.38, "80S": 4.55 },
  "1.25": { "10S": 2.77, "40S": 3.56, "80S": 4.85 },
  "1.5": { "10S": 2.77, "40S": 3.68, "80S": 5.08 },
  "2": { "10S": 2.77, "40S": 3.91, "80S": 5.54 },
  "2.5": { "10S": 3.05, "40S": 5.16, "80S": 7.01 },
  "3": { "10S": 3.05, "40S": 5.49, "80S": 7.62 },
  "3.5": { "10S": 3.05, "40S": 5.74, "80S": 8.08 },
  "4": { "10S": 3.05, "40S": 6.02, "80S": 8.56 },
  "5": { "10S": 3.4, "40S": 6.55, "80S": 9.53 },
  "6": { "10S": 3.4, "40S": 7.11, "80S": 10.97 },
  "8": { "10S": 3.76, "40S": 8.18, "80S": 12.7 },
  "10": { "10S": 4.19, "40S": 9.27, "80S": 12.7 },
  "12": { "10S": 4.57, "40S": 9.53, "80S": 12.7 },
  "14": { "10S": 4.78 },
  "16": { "10S": 4.78 },
  "18": { "10S": 4.78 },
  "20": { "10S": 5.54 },
  "22": { "10S": 5.54, "80S": 22.23 },
  "24": { "10S": 6.35 },
  "30": { "10S": 7.92 }
};

/** Parse a nominal pipe size label ("2″", "1½″", "1 1/4″", "2.5", "2 1/2")
    into inches — null when unparsable. */
export function parseNpsInches(sizeLabel: string): number | null {
  let s = String(sizeLabel ?? "").trim().toLowerCase();
  if (!s) return null;
  s = s.replace(/[″\"''′]/g, "").replace(/\binch\b/g, "").trim();
  s = s.replace(/½/g, " 1/2").replace(/¼/g, " 1/4").replace(/¾/g, " 3/4")
       .replace(/⅛/g, " 1/8").replace(/⅜/g, " 3/8").replace(/⅝/g, " 5/8")
       .replace(/⅞/g, " 7/8").replace(/⅓/g, " 1/3").replace(/⅔/g, " 2/3");
  s = s.replace(/[\u2013\u2014-]/g, " ").replace(/\s+/g, " ").trim();
  if (!s) return null;
  const m = /^([0-9]+)\s+([0-9]+)\/([0-9]+)$/.exec(s)
    || /^([0-9]+)\/([0-9]+)$/.exec(s)
    || /^([0-9]+)(?:\.[0-9]+)?$/.exec(s);
  if (!m) return null;
  if (m.length === 3) { // "a/b"
    const den = Number(m[2]);
    if (!den) return null;
    return Number(m[1]) / den;
  }
  const whole = Number(m[1]);
  if (m[2] === undefined) return whole;
  const den = Number(m[3]);
  if (!den) return null;
  return whole + Number(m[2]) / den;
}

/** Parse a schedule label ("Sch. 40", "SCH 40S", "STD", "XS", "XXS", "40")
    into the canonical schedule key — null when unparsable. */
export function parseScheduleKey(scheduleLabel: string): string | null {
  let s = String(scheduleLabel ?? "").trim().toLowerCase();
  if (!s) return null;
  s = s.replace(/^sch(\.|-|\s+)?/, "").replace(/^schedule\s*/, "").trim();
  if (!s) return null;
  if (s === "std" || s === "standard") return "STD";
  if (s === "xs" || s === "extra strong") return "XS";
  if (s === "xxs" || s === "double extra strong") return "XXS";
  const m = /^([0-9]+)\s*s?$/.exec(s);
  if (!m) return null;
  const plain = m[1];
  if (s.endsWith("s")) {
    if (["5", "10", "40", "80"].includes(plain)) return `${plain}S`;
    return null;
  }
  if (["5", "10", "20", "30", "40", "60", "80", "100", "120", "140", "160"].includes(plain)) {
    // "Sch. 5" is the legacy designation of 5S (same standard walls).
    return plain === "5" ? "5S" : plain;
  }
  return null;
}

/** Material family from free MOC text — stainless when the text names a
    stainless grade, carbon steel otherwise (the industry default). */
export function pipeMocFamily(moc: string | null | undefined): "SS" | "CS" {
  return /stainless|ss\s*\d|ss|304|316|321|347|904|duplex|uns\s*s/i.test(String(moc ?? "")) ? "SS" : "CS";
}

export type PipeScheduleLookup = {
  /** Wall thickness in mm — null when the size/schedule pair is not in the
      standard tables (the caller must fall back to manual entry). */
  wallMm: number | null;
  /** Which table answered — for the audit trail / tooltips. */
  source: "ASME B36.10M" | "ASME B36.19M" | null;
};

/** Nominal wall thickness (mm) for a material family, NPS and schedule.
    Values come verbatim from ASME B36.10M / B36.19M; unavailable pairs
    return { wallMm: null } so the UI can allow manual entry instead of
    inserting a wrong number. */
export function pipeScheduleWallThickness(
  family: "SS" | "CS",
  sizeLabel: string,
  scheduleLabel: string,
): PipeScheduleLookup {
  const nps = parseNpsInches(sizeLabel);
  const sched = parseScheduleKey(scheduleLabel);
  if (nps === null || sched === null) return { wallMm: null, source: null };
  const sizeKey = `${nps}`;
  if (family === "SS") {
    const ssRow = ASME_B36_SS[sizeKey];
    if (ssRow && ssRow[sched] !== undefined) return { wallMm: ssRow[sched], source: "ASME B36.19M" };
    // The supplied stainless chart lists only 10S / 40S / 80S — a 5S
    // request on stainless stays unavailable (manual entry).
    if (sched === "5S") return { wallMm: null, source: null };
  }
  // The supplied Carbon Steel chart lists no 5S column — a 5S request on
  // carbon steel stays unavailable (manual entry) instead of inventing a value.
  if (sched === "5S") return { wallMm: null, source: null };
  const csRow = ASME_B36_CS[sizeKey];
  if (csRow && csRow[sched] !== undefined) {
    return { wallMm: csRow[sched], source: family === "SS" && ["5S", "10S", "40S", "80S"].includes(sched) ? "ASME B36.19M" : "ASME B36.10M" };
  }
  return { wallMm: null, source: null };
}

/** Convenience wrapper that resolves the material family from MOC text. */
export function pipeScheduleWallThicknessMoc(
  moc: string | null | undefined,
  sizeLabel: string,
  scheduleLabel: string,
): PipeScheduleLookup {
  return pipeScheduleWallThickness(pipeMocFamily(moc), sizeLabel, scheduleLabel);
}
