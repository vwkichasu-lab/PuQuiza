import { cProgrammingQuestions } from "../src/data/c-programming.ts";
import { performance } from "node:perf_hooks";
const base = process.env.PUIT_TEST_URL;
if (!base || !/^http:\/\/127\.0\.0\.1:\d+$/.test(base))
  throw new Error("Use only an isolated local demonstration server.");
const count = Number(process.env.PUIT_TEST_STUDENTS ?? 220);
if (!Number.isInteger(count) || count < 1 || count > 250) throw new Error("Use 1–250 simulated students.");
const times = [], errors = [];
async function post(action, payload = {}) {
  const start = performance.now();
  try {
    const response = await fetch(base + "/api/demo", {method:"POST", headers:{"content-type":"application/json"},
      body:JSON.stringify({action,...payload})});
    const data = await response.json();
    if (!response.ok) throw new Error(data.error ?? String(response.status));
    return data;
  } finally {times.push(performance.now()-start);}
}
const ids = Array.from({length:count}, (_,i) => "PUIT/" + String(70000000+i));
const now = Date.now();
await post("save-workspace",{data:{roster:ids,timeZone:"UTC",groups:[{id:"load",name:"Local test",
  start:new Date(now-60000).toISOString(),end:new Date(now+1200000).toISOString(),studentIds:ids}]}});
let started=0, saved=0, submitted=0;
const start = performance.now();
await Promise.all(ids.map(async studentId => {
  try {
    const sitting = await post("start",{studentId,name:"TEST STUDENT"});
    started++;
    for (const q of cProgrammingQuestions) {
      const value = q.type === "multiple-select" ? q.correctAnswers : q.correctAnswers[0];
      await post("answer",{id:sitting.id,questionId:q.id,value}); saved++;
    }
    const result = await post("finish",{id:sitting.id});
    if (result.earned !== result.possible) throw new Error("Unexpected score.");
    submitted++;
  } catch (e) {errors.push(String(e));}
}));
times.sort((a,b) => a-b);
console.log(JSON.stringify({students:count,started,saved,expectedSaves:count*cProgrammingQuestions.length,
  submitted,errors:errors.length,firstErrors:errors.slice(0,5),elapsedSeconds:Math.round((performance.now()-start)/1000),
  p95RequestMs:Math.round(times[Math.floor(times.length*.95)] ?? 0)},null,2));
if (errors.length || submitted !== count) process.exitCode = 1;
