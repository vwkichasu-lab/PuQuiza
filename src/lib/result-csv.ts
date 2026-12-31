import type { AnswerValue } from "../types/quiz.ts";

export type ResultCsvRow = {
  studentId: string;
  group: string;
  status: string;
  result?: {
    earned: number;
    possible: number;
    percentage: number;
  } | null;
  answers?: Record<string, AnswerValue>;
};

const escape = (value: string) =>
  /[",\n\r]/.test(value) ? `"${value.replace(/"/g, "\"\"")}"` : value;

const cell = (value: unknown) => {
  if (value === null || value === undefined) return "";
  if (Array.isArray(value)) return escape(value.join("; "));
  return escape(String(value));
};

export function serializeResultsToCsv(rows: ResultCsvRow[], questionIds?: string[]) {
  const ids = questionIds ?? [...new Set(rows.flatMap((row) => Object.keys(row.answers ?? {})))];
  const header = ["studentId", "group", "score", "percentage", "status", ...ids];
  const lines = rows.map((row) => {
    const score = row.result ? `${row.result.earned}/${row.result.possible}` : "";
    const percentage = row.result ? row.result.percentage : "";
    const values = [
      row.studentId,
      row.group,
      score,
      percentage,
      row.status,
      ...ids.map((id) => row.answers?.[id] ?? ""),
    ];
    return values.map(cell).join(",");
  });
  return [header.map(cell).join(","), ...lines].join("\n");
}
