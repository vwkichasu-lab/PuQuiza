import test from "node:test";
import assert from "node:assert/strict";
import { parseStudentCsv } from "../src/lib/student-import.ts";
import { parseQuestionCsv } from "../src/lib/question-import.ts";
import { parseCsv } from "../src/lib/csv-import.ts";

test("CSV handles quoted commas and multiline fields", () => {
  assert.deepEqual(parseCsv('Name,Note\r\n"DOE, JANE","first\nsecond"'),[["Name","Note"],["DOE, JANE","first\nsecond"]]);
  assert.throws(() => parseCsv('"unfinished'));
});
test("student import normalizes IDs and reports duplicate and invalid rows", () => {
  const result = parseStudentCsv("Student ID,Student Name,Level,Department\npuit/12345678,Jane Doe,100,Computing\nPUIT/12345678,Other,100,Math\nbad,Name,100,Math");
  assert.deepEqual(result.rows,[{studentId:"PUIT/12345678",name:"JANE DOE",level:"100",department:"Computing"}]);
  assert.equal(result.errors.length,2);
});
test("question import combines a separate answer key with options", () => {
  const result = parseQuestionCsv('Question,Type,Option A,Option B,Answer,Marks\n"Choose, one",Multiple choice,First,Second,,2',"Number,Answer\n1,B");
  assert.deepEqual(result.errors,[]); assert.equal(result.rows[0].text,"Choose, one");
  assert.deepEqual(result.rows[0].correctAnswers,["b"]); assert.equal(result.rows[0].marks,2);
});
test("question import reports incomplete keys and supports ordering", () => {
  const bad = parseQuestionCsv("Question,Type,Option A,Option B,Answer\nQ,Multiple choice,A,B,Z");
  assert.equal(bad.errors.length,1);
  const good = parseQuestionCsv("Question,Type,Option A,Option B,Answer\nQ,Ordering,First,Second,B|A");
  assert.deepEqual(good.rows[0].options?.map(o => o.id),["b","a"]);
});

