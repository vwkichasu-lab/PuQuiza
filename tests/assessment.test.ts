import test from "node:test";
import assert from "node:assert/strict";
import { assessmentWeight, weightedResult, rankAssessments } from "../src/lib/assessment.ts";

test("assessment marks use the selected weighting", () => {
  assert.deepEqual(["IA","Exam","Quiz 1","Quiz 2","Quiz"].map(t =>
    assessmentWeight(t as Parameters<typeof assessmentWeight>[0])),[40,60,20,20,20]);
  assert.equal(weightedResult({earned:15,possible:20}, "IA").weightedScore,30);
  assert.equal(weightedResult({earned:15,possible:20}, "Exam").weightedScore,45);
  assert.equal(weightedResult({earned:0,possible:0}, "Quiz").weightedScore,0);
});
test("ranking uses weighted marks, shares ties and excludes pending work", () => {
  const row = (id:string, earned:number, pending=0, title="Quiz A") => ({
    id,assessmentTitle:title,courseCode:"CSC",status:"submitted",
    result:weightedResult({earned,possible:10,pending},"Quiz")
  });
  const rows = rankAssessments([row("a",5),row("b",9),row("c",9),row("d",10,1),row("e",10,0,"Quiz B")]);
  assert.deepEqual(rows.map(r => r.ranking?.rank ?? null),[3,1,1,null,1]);
  assert.equal(rows[0].ranking?.rankedCount,3);
});
