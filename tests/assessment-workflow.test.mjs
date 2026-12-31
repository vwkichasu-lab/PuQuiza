import test from "node:test";
import assert from "node:assert/strict";

const base = process.env.PUIT_TEST_URL;
if (!base || !/^http:\/\/127\.0\.0\.1:\d+$/.test(base))
  throw new Error("Set PUIT_TEST_URL to a separate disposable local server.");
async function post(action, data={}) {
  const response = await fetch(base + "/api/demo", {method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({action,...data})});
  const body = await response.json();
  assert.equal(response.status,200,JSON.stringify(body));
  return body;
}
test("published IA submissions show weighted marks and ranks", async () => {
  const now = Date.now(), ids = ["PUIT/10000001","PUIT/10000002"];
  const questions = ["q1","q2"].map(id => ({id,type:"true-false",text:id,marks:1,
    options:[{id:"true",text:"True"},{id:"false",text:"False"}],correctAnswers:["true"]}));
  const data = {exam:{title:"Assessment test",courseCode:"CSC",assessmentType:"IA",questions},
    roster:ids,groups:[{id:"a",name:"A",start:new Date(now-60000).toISOString(),
      end:new Date(now+600000).toISOString(),studentIds:ids}],
    settings:{shuffleQuestions:false,shuffleOptions:false,showImmediateResults:true}};
  await post("publish",{data});
  const first = await post("start",{studentId:ids[0],name:"STUDENT ONE"});
  await post("answer",{id:first.id,questionId:"q1",value:"true"});
  const a = await post("finish",{id:first.id});
  assert.equal(a.result.weightedScore,20);
  const second = await post("start",{studentId:ids[1],name:"STUDENT TWO"});
  await post("answer",{id:second.id,questionId:"q1",value:"true"});
  await post("answer",{id:second.id,questionId:"q2",value:"true"});
  const b = await post("finish",{id:second.id});
  assert.equal(b.result.weightedScore,40);
  assert.equal(b.ranking.rank,1);
  const results = await post("results");
  assert.equal(results.find(r => r.id === first.id).ranking.rank,2);
  assert.equal(results.find(r => r.id === second.id).ranking.rank,1);
});
