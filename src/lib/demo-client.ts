import type { AnswerValue, Question } from "@/types/quiz";
import type { WeightedFields } from "./assessment";
export interface ResultRow {
  id: string; studentId: string; name: string; group: string; started: string; submitted: string | null;
  assessmentTitle: string; courseCode: string; ranking: {rank:number; rankedCount:number} | null;
  status: string; reason: string;
  result: { earned: number; possible: number; percentage: number; correct: number;
    incorrect: number; unanswered: number; pending: number; marks: Record<string, number | null> } & WeightedFields | null;
  answers: Record<string, AnswerValue>;
  questions: Question[];
}
export function displayAnswer(row: ResultRow, id: string) {
  const answer = row.answers[id];
  if (Array.isArray(answer)) return answer.map(a => row.questions.find(q => q.id === id)?.options?.find(o => o.id === a)?.text ?? a).join("; ");
  return row.questions.find(q => q.id === id)?.options?.find(o => o.id === answer)?.text ?? answer ?? "";
}
export async function demoRequest<T>(action: string, payload: Record<string, unknown> = {}): Promise<T> {
  const res = await fetch("/api/demo", {method: "POST", headers: {"Content-Type": "application/json"},
    body: JSON.stringify({action, ...payload}), cache: "no-store"});
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed.");
  return data as T;
}
