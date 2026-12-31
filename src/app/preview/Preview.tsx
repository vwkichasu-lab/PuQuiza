"use client";
import { useState } from "react";
import type { AnswerValue, Exam } from "@/types/quiz";
import { StudentExam } from "@/components/student-exam/StudentExam";
import type { QuizTheme } from "@/data/demo-workspace";
export function Preview({exam,theme}: {exam: Exam; theme?:QuizTheme}) {
  const [deadline] = useState(() => new Date(Date.now() + 20 * 60 * 1000).toISOString());
  const [done, setDone] = useState(false);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  if (!exam.questions.length) return <main className="content"><section className="panel"><h1>Student preview</h1>
    <p>Add questions to the draft to preview the student experience.</p><a href="/">Return to examiner workspace</a></section></main>;
  if (done) return <main className="content"><section className="panel"><h1>Preview completed</h1>
    <p>This was a demonstration. No examination submission was recorded.</p><a href="/">Return to lecturer workspace</a></section></main>;
  return <><div className="previewbanner">Student preview · Answers stay in this page only</div>
    <StudentExam exam={exam} theme={theme} student={{id: "PUIT/12345678", name: "PREVIEW STUDENT", group: "Group A"}}
      deadline={deadline} initialAnswers={answers} saveStatus="Preview only · No server save"
      onAnswer={(id, value) => setAnswers(old => ({...old, [id]: value}))} onSubmit={() => setDone(true)}/></>;
}
