"use client";
import { useCallback, useEffect, useState } from "react";
import { StudentExam } from "@/components/student-exam/StudentExam";
import { QuizHeader } from "@/components/QuizHeader";
import type { AnswerValue, Question } from "@/types/quiz";
import { gradeSample } from "./actions";

export function StudentDemo({questions}: {questions:Question[]}) {
  const [stage,setStage] = useState<"entry"|"exam"|"result">("entry");
  const [name,setName] = useState("SAMPLE STUDENT");
  const [id,setId] = useState("PUIT/12345678");
  const [deadline,setDeadline] = useState("");
  const [answers,setAnswers] = useState<Record<string,AnswerValue>>({});
  const [result,setResult] = useState<Awaited<ReturnType<typeof gradeSample>> | null>(null);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const finish = useCallback(async () => {
    if (busy) return;
    setBusy(true); setError("");
    try {setResult(await gradeSample(answers)); setStage("result");}
    catch {setError("Could not calculate the result. Please try again.");}
    finally {setBusy(false);}
  }, [answers,busy]);
  useEffect(() => {
    if (stage !== "exam" || !deadline || busy) return;
    const timer = window.setInterval(() => {
      if (Date.now() >= Date.parse(deadline)) void finish();
    },1000);
    return () => window.clearInterval(timer);
  },[stage,deadline,busy,finish]);
  if (stage === "exam") return <>
    <div className="previewbanner">Student demo · Answers are not saved</div>
    {error && <p className="notice" role="alert">{error}</p>}
    <StudentExam exam={{id:"student-demo",title:"C Programming practice",courseCode:"PUIT",questions}}
      student={{id,name,group:"Sample group"}} deadline={deadline} initialAnswers={answers}
      saveStatus={busy ? "Calculating result…" : "Demo answers are held on this page"} onAnswer={(qid,value) => setAnswers(old => ({...old,[qid]:value}))}
      onSubmit={() => void finish()}/>
  </>;
  return <main className="studententry">
    <QuizHeader title="Student demo"/>
    {stage === "result" && result ? <section className="panel">
      <span className="badge">Submission complete</span><h1>Your sample result</h1>
      <p className="muted">{name} · {id}</p>
      <div className="profilegrid"><div><small>Score</small><strong>{result.earned} / {result.possible}</strong></div>
        <div><small>Percentage</small><strong>{result.percentage}%</strong></div>
        <div><small>Unanswered</small><strong>{result.unanswered}</strong></div></div>
      <div className="actions"><button className="primary" onClick={() => {setAnswers({});setResult(null);setStage("entry");}}>Try demo again</button>
        <a className="previewlink" href="/">Examiner workspace</a></div>
    </section> : <section className="panel">
      <span className="badge">Student access</span><h1>C Programming practice</h1>
      <p className="muted">10 questions · 20 minutes · Sample quiz</p>
      <p>Enter the sample details below to preview the student experience.</p>
      <form onSubmit={e => {e.preventDefault();setAnswers({});setError("");setDeadline(new Date(Date.now()+20*60000).toISOString());setStage("exam");}}>
        <label>Student name<input required value={name} onChange={e => setName(e.target.value.toUpperCase())} autoComplete="off"/></label>
        <label>Student ID<input required value={id} onChange={e => setId(e.target.value.toUpperCase())}
          pattern="PUIT/[0-9]{8}" title="PUIT/ followed by eight digits" autoComplete="off"/></label>
        <p className="muted">This demonstration does not verify identity or record student data.</p>
        <div className="actions"><button className="primary" type="submit">Start sample quiz</button>
          <a className="previewlink" href="/">Examiner workspace</a></div>
      </form>
    </section>}
  </main>;
}

