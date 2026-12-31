import test from "node:test";
import assert from "node:assert/strict";
import ExcelJS from "exceljs";
import { cProgrammingQuestions } from "../src/data/c-programming.ts";
const base = process.env.PUIT_TEST_URL;
if (!base || !/^http:\/\/127\.0\.0\.1:\d+$/.test(base))
  throw new Error("Set PUIT_TEST_URL to the isolated local demonstration server.");
async function post(action, data = {}) {
  const res = await fetch(base + "/api/demo", {method:"POST", headers:{"content-type":"application/json"},
    body:JSON.stringify({action,...data})});
  return {status:res.status, data:await res.json()};
}
test("scheduled sitting, saved answers, grading and spreadsheet export", async () => {
  const now = Date.now();
  const workspace = {schemaVersion:2,exam:{title:"C Programming",courseCode:"PUIT",questions:cProgrammingQuestions},
    settings:{shuffleQuestions:false,shuffleOptions:false,showImmediateResults:true},roster:["PUIT/87654321","PUIT/87654322"],
    studentDetails:{"PUIT/87654321":{level:"Level 100",department:"Computing"}}, groups:[
    {id:"a",name:"A",start:new Date(now-60000).toISOString(),end:new Date(now+600000).toISOString(),studentIds:["PUIT/87654321"]},
    {id:"b",name:"B",start:new Date(now+1200000).toISOString(),end:new Date(now+2400000).toISOString(),studentIds:["PUIT/87654322"]}
  ]};
  assert.equal((await post("save-workspace",{data:workspace})).status, 200);
  const published = await post("publish",{data:workspace});
  assert.equal(published.status, 200);
  assert.equal(published.data.published.revision,1);
  assert.equal((await post("start",{studentId:"PUIT/87654322",name:"TEST STUDENT"})).status, 400);
  const start = await post("start",{studentId:"PUIT/87654321",name:"TEST STUDENT"});
  assert.equal(start.status, 200);
  assert.equal(start.data.name, "TEST STUDENT");
  assert.equal(start.data.details.department, "Computing");
  assert.equal(start.data.questions.length, 40);
  const id = start.data.id;
  assert.equal((await post("start",{studentId:"PUIT/87654321",name:"TEST STUDENT"})).status, 400);
  assert.equal((await post("answer",{id,questionId:"q1",value:"2"})).status, 200);
  assert.equal((await post("answer",{id,questionId:"q2",value:"1"})).status, 200);
  const resume = await post("resume",{id});
  assert.equal(resume.data.deadline, start.data.deadline);
  assert.equal(resume.data.details.level, "Level 100");
  assert.equal(resume.data.answers.q1, "2");
  const finished = await post("finish",{id});
  assert.equal(finished.data.result.earned, 2);
  assert.equal(finished.data.result.possible, 40);
  assert.equal((await post("finish",{id})).data.result.earned, 2);
  const results = await post("results");
  assert.ok(results.data.some(r => r.id === id && r.status === "submitted"));
  const xlsx = await fetch(base + "/api/demo/export?format=xlsx");
  assert.equal(xlsx.status, 200);
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(Buffer.from(await xlsx.arrayBuffer()));
  assert.equal(workbook.getWorksheet("Results").getCell("A2").value, "PUIT/87654321");
  assert.ok(workbook.getWorksheet("Summary"));
  const csv = await fetch(base + "/api/demo/export?format=csv");
  assert.equal(csv.status, 200);
  assert.match(await csv.text(), /PUIT\/87654321/);
  const revised = {...published.data,roster:[...workspace.roster,"PUIT/87654323"],
    groups:workspace.groups.map(g => g.id === "a" ? {...g,studentIds:[...g.studentIds,"PUIT/87654323"]} : g),
    settings:{shuffleQuestions:true,shuffleOptions:true,showImmediateResults:false}};
  const republished = await post("publish",{data:revised});
  assert.equal(republished.data.published.revision,2);
  const second = await post("start",{studentId:"PUIT/87654323",name:"SECOND STUDENT"});
  assert.equal(second.status,200);
  assert.equal((await post("finish",{id:second.data.id})).data.result,null);
});
