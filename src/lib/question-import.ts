import { csvHeader, parseCsv } from "./csv-import.ts";
import type { KeyedQuestion, QuestionType } from "../types/quiz";

const aliases: Record<string,QuestionType> = {
  multiplechoice:"multiple-choice",mcq:"multiple-choice",multipleanswers:"multiple-select",multipleselect:"multiple-select",
  truefalse:"true-false",fillintheblank:"fill-blank",fillblank:"fill-blank",shortanswer:"short-answer",
  essay:"essay",numeric:"numeric",numericanswer:"numeric",ordering:"ordering"
};
export function parseQuestionCsv(text: string, keyText = "") {
  const rows: KeyedQuestion[] = [], errors: string[] = [];
  const records = parseCsv(text);
  if (!records.length) return {rows,errors:["The question CSV is empty."]};
  const headers = records[0].map(csvHeader);
  const col = (...names: string[]) => headers.findIndex(h => names.includes(h));
  const question = col("question","questiontext","text"), type = col("type","questiontype");
  const answer = col("answer","correctanswer","answerkey","correctanswers"), marks = col("marks","points");
  const options = ["a","b","c","d"].map(letter => col(letter,"option"+letter));
  if (question < 0) return {rows,errors:["Include a Question header."]};
  const keys = new Map<number,string>();
  if (keyText.trim()) {
    const keyRows = parseCsv(keyText);
    const start = keyRows[0] && !/^\d+$/.test(keyRows[0][0].trim()) ? 1 : 0;
    keyRows.slice(start).forEach(r => keys.set(Number(r[0]),(r[1] ?? "").trim()));
  }
  records.slice(1).forEach((r,i) => {
    const text = (r[question] ?? "").trim(), kind = aliases[csvHeader(r[type] || "multiple choice")];
    const key = keys.get(i+1) ?? (r[answer] ?? "").trim(), points = Number(r[marks] || 1);
    if (!text || !kind || !Number.isFinite(points) || points <= 0) {errors.push("Row "+(i+2)+": check question, type and marks."); return;}
    const q: KeyedQuestion = {id:crypto.randomUUID(),text,type:kind,marks:points,correctAnswers:[]};
    if (kind === "multiple-choice" || kind === "multiple-select" || kind === "ordering" || kind === "true-false") {
      q.options = kind === "true-false" ? [{id:"true",text:"True"},{id:"false",text:"False"}] :
        options.flatMap((column,j) => column >= 0 && r[column]?.trim() ? [{id:["a","b","c","d"][j],text:r[column].trim()}] : []);
      const letters = key.toLowerCase().split(/[|; /]+/).filter(Boolean);
      q.correctAnswers = kind === "true-false" ? [key.toLowerCase()] : letters;
      if (q.options.length < 2 || !q.correctAnswers.length || q.correctAnswers.some(k => !q.options!.some(o => o.id === k)) ||
          (kind === "multiple-choice" || kind === "true-false") && q.correctAnswers.length !== 1 ||
          kind === "ordering" && (new Set(letters).size !== q.options.length || letters.length !== q.options.length)) {
        errors.push("Row "+(i+2)+": provide options and a valid answer key."); return;
      }
      if (kind === "ordering") q.options = q.correctAnswers.map(id => q.options!.find(o => o.id === id)!);
    } else if (kind !== "essay") {
      q.correctAnswers = key.split("|").map(v => v.trim()).filter(Boolean);
      if (!q.correctAnswers.length || kind === "numeric" && !Number.isFinite(Number(q.correctAnswers[0]))) {
        errors.push("Row "+(i+2)+": provide a valid answer."); return;
      }
    }
    rows.push(q);
  });
  return {rows,errors};
}

