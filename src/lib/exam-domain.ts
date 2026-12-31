import type { AnswerValue, GroupSchedule, KeyedQuestion } from "../types/quiz.ts";

export const isStudentId = (value: string) => /^PUIT\/[0-9]{8}$/.test(value);

export function zonedInstant(value: string, zone = "UTC"): number {
  if (/[zZ]$|[+-]\d\d:\d\d$/.test(value)) return Date.parse(value);
  const wall = Date.parse(value + "Z");
  if (!Number.isFinite(wall)) return NaN;
  const formatter = new Intl.DateTimeFormat("en-CA", {timeZone:zone, year:"numeric", month:"2-digit", day:"2-digit",
    hour:"2-digit", minute:"2-digit", second:"2-digit", hourCycle:"h23"});
  let guess = wall;
  for (let i=0; i<4; i++) {
    const parts = Object.fromEntries(formatter.formatToParts(new Date(guess)).map(p => [p.type,p.value]));
    const shown = Date.UTC(+parts.year,+parts.month-1,+parts.day,+parts.hour,+parts.minute,+parts.second);
    const delta = wall - shown;
    if (delta === 0) return guess;
    guess += delta;
  }
  return NaN;
}
export function windowState(group: GroupSchedule, now: number, zone = "UTC") {
  const start = zonedInstant(group.start, zone), end = zonedInstant(group.end, zone);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return "invalid";
  if (now < start) return "upcoming";
  if (now >= end) return "closed";
  return "open";
}

export function gradeQuestions(questions: KeyedQuestion[], answers: Record<string, AnswerValue>,
  manual: Record<string, number> = {}) {
  let earned = 0, possible = 0, correct = 0, incorrect = 0, unanswered = 0, pending = 0;
  const marks: Record<string, number | null> = {};
  const normalize = (s: string) => s.trim().toLocaleLowerCase();
  for (const q of questions) {
    possible += q.marks;
    const a = answers[q.id];
    const empty = a === undefined || (Array.isArray(a) ? !a.length : !a.trim());
    if (empty) { unanswered++; marks[q.id] = 0; continue; }
    if (q.type === "essay" || q.type === "short-answer" && !q.correctAnswers.length) {
      if (manual[q.id] === undefined) { pending++; marks[q.id] = null; continue; }
      const mark = Math.max(0, Math.min(q.marks, manual[q.id]));
      marks[q.id] = mark; earned += mark;
      if (mark === q.marks) correct++; else incorrect++;
      continue;
    }
    const matches = q.type === "numeric"
      ? typeof a === "string" && !!q.correctAnswers[0]?.trim() && Number.isFinite(Number(a)) && Number.isFinite(Number(q.correctAnswers[0])) && Number(a) === Number(q.correctAnswers[0])
      : Array.isArray(a)
      ? (q.type === "ordering" ? a : [...a].sort()).join("\u0000") === (q.type === "ordering" ? q.correctAnswers : [...q.correctAnswers].sort()).join("\u0000")
      : q.options ? q.correctAnswers.includes(a) : q.correctAnswers.some(x => normalize(x) === normalize(a));
    marks[q.id] = matches ? q.marks : 0;
    if (matches) { earned += q.marks; correct++; } else incorrect++;
  }
  return { earned, possible, percentage: possible ? Math.round(earned / possible * 10000) / 100 : 0,
    correct, incorrect, unanswered, pending, marks };
}

export function publicQuestions(questions: KeyedQuestion[]) {
  return questions.map(({ correctAnswers: _answers, ...question }) => {
    if (question.type !== "ordering" || !question.options) return question;
    // Present ordering items in a stable, non-solution order for each sitting.
    const options = [...question.options].sort((a,b) => {
      const hash = (id: string) => Array.from(question.id + id).reduce((n,c) => (n * 31 + c.charCodeAt(0)) | 0, 0);
      return hash(a.id) - hash(b.id);
    });
    if (options.every((o,i) => o.id === question.options![i].id)) options.reverse();
    return {...question, options};
  });
}
