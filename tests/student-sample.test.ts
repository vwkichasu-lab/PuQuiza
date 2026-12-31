import test from "node:test";
import assert from "node:assert/strict";
import { sampleQuestions } from "../src/data/student-sample.ts";
import { gradeQuestions, publicQuestions } from "../src/lib/exam-domain.ts";

test("student demo has ten unique, gradable questions", () => {
  assert.equal(sampleQuestions.length,10);
  assert.equal(new Set(sampleQuestions.map(q => q.id)).size,10);
  const answers = Object.fromEntries(sampleQuestions.map(q => [q.id,
    q.type === "ordering" || q.type === "multiple-select" ? q.correctAnswers : q.correctAnswers[0]]));
  const result = gradeQuestions(sampleQuestions,answers);
  assert.equal(result.earned,10); assert.equal(result.percentage,100);
  assert.equal(gradeQuestions(sampleQuestions,{}).unanswered,10);
  assert.ok(publicQuestions(sampleQuestions).every(q => !("correctAnswers" in q)));
});

