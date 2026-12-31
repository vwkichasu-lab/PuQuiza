export type QuestionType = "multiple-choice" | "true-false" | "fill-blank" | "short-answer" | "essay" | "multiple-select" | "numeric" | "ordering";
export type AnswerValue = string | string[];
export interface Question {
  id: string;
  type: QuestionType;
  text: string;
  options?: { id: string; text: string }[];
  marks: number;
  topic?: string;
  code?: string;
}
export interface KeyedQuestion extends Question {
  correctAnswers: string[];
}
export interface Exam {
  id: string;
  title: string;
  courseCode: string;
  questions: Question[];
}
export interface Student {
  id: string;
  name: string;
  group: string;
}
export interface GroupSchedule {
  id: string;
  name: string;
  start: string;
  end: string;
  studentIds: string[];
}
