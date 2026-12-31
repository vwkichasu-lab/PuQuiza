"use server";
import { sampleQuestions } from "@/data/student-sample";
import { gradeQuestions } from "@/lib/exam-domain";
import type { AnswerValue } from "@/types/quiz";

export async function gradeSample(answers: Record<string, AnswerValue>) {
  return gradeQuestions(sampleQuestions,answers);
}

