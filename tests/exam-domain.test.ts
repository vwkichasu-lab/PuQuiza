import test from "node:test";
import assert from "node:assert/strict";
import { gradeQuestions, isStudentId, windowState, publicQuestions, zonedInstant } from "../src/lib/exam-domain.ts";
import type { KeyedQuestion, GroupSchedule } from "../src/types/quiz.ts";
const group: GroupSchedule = {id:"a", name:"A", start:"2027-01-01T09:00:00Z",
  end:"2027-01-01T09:20:00Z", studentIds:["PUIT/12345678"]};
test("student ID format", () => {
  assert.equal(isStudentId("PUIT/12345678"), true);
  for (const id of ["PUIT/123", "puit/12345678", "PUIT/123456789"]) assert.equal(isStudentId(id), false);
});
test("group window has an inclusive start and exclusive end", () => {
  assert.equal(windowState(group, Date.parse("2027-01-01T08:59:59Z")), "upcoming");
  assert.equal(windowState(group, Date.parse(group.start)), "open");
  assert.equal(windowState(group, Date.parse(group.end)), "closed");
  assert.equal(windowState({...group, end:group.start}, Date.now()), "invalid");
});
test("institutional wall times use the selected timezone", () => {
  assert.equal(new Date(zonedInstant("2027-01-01T09:00", "Africa/Accra")).toISOString(), "2027-01-01T09:00:00.000Z");
  assert.equal(new Date(zonedInstant("2027-01-01T09:00", "America/New_York")).toISOString(), "2027-01-01T14:00:00.000Z");
  assert.ok(Number.isNaN(zonedInstant("2027-03-14T02:30", "America/New_York")));
});
test("grading counts choices, text, blanks and pending essays", () => {
  const qs: KeyedQuestion[] = [
    {id:"1", type:"multiple-choice", text:"A", marks:2, options:[{id:"a",text:"A"}], correctAnswers:["a"]},
    {id:"2", type:"fill-blank", text:"B", marks:1, correctAnswers:["const"]},
    {id:"3", type:"essay", text:"C", marks:5, correctAnswers:[]},
    {id:"4", type:"true-false", text:"D", marks:2, correctAnswers:["true"]}
  ];
  const result = gradeQuestions(qs, {"1":"a", "2":" CONST ", "3":"An essay"});
  assert.equal(result.earned, 3); assert.equal(result.possible, 10);
  assert.equal(result.pending, 1); assert.equal(result.unanswered, 1);
  assert.equal(gradeQuestions(qs, {"3":"An essay"}, {"3":4}).earned, 4);
  assert.ok(publicQuestions(qs).every(q => !("correctAnswers" in q)));
});
test("multiple selections require the complete set", () => {
  const qs: KeyedQuestion[] = [{id:"m",type:"multiple-select",text:"M",marks:1,
    options:[{id:"a",text:"A"},{id:"b",text:"B"}],correctAnswers:["a","b"]}];
  assert.equal(gradeQuestions(qs, {m:["b","a"]}).earned, 1);
  assert.equal(gradeQuestions(qs, {m:["a"]}).earned, 0);
});
test("numeric answers compare values and ordering requires the exact sequence", () => {
  const qs: KeyedQuestion[] = [
    {id:"n",type:"numeric",text:"Calculate",marks:2,correctAnswers:["2.5"]},
    {id:"o",type:"ordering",text:"Arrange",marks:3,options:[{id:"a",text:"First"},{id:"b",text:"Second"}],correctAnswers:["a","b"]}
  ];
  assert.equal(gradeQuestions(qs, {n:"2.50",o:["a","b"]}).earned, 5);
  assert.equal(gradeQuestions(qs, {n:"wrong",o:["b","a"]}).earned, 0);
  const presented = publicQuestions(qs)[1];
  assert.deepEqual(presented.options?.map(o => o.id), ["b","a"]);
  assert.ok(!("correctAnswers" in presented));
});
