"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { StudentExam } from "@/components/student-exam/StudentExam";
import { demoRequest } from "@/lib/demo-client";
import type { AnswerValue, Question } from "@/types/quiz";
import type { QuizTheme } from "@/data/demo-workspace";
import { QuizHeader } from "@/components/QuizHeader";
import { StudentResultCard, type StudentResult, type StudentRank, type ResultProfile } from "@/components/student-exam/StudentResultCard";
type SittingData = {status?: string; id: string; studentId: string; name: string; group: string; deadline: string;
  title?: string; courseCode?: string; questions: Question[]; answers?: Record<string, AnswerValue>;
  details?: {level: string; department: string} | null; theme?:QuizTheme; result?:StudentResult | null; ranking?:StudentRank | null};
export function Sitting({entryTheme,entryTitle,groupName}: {entryTheme?:QuizTheme; entryTitle?:string; groupName?:string}) {
  const [id, setId] = useState("");
  const [name, setName] = useState("");
  const [sitting, setSitting] = useState<SittingData | null>(null);
  const [done, setDone] = useState(false);
  const [result, setResult] = useState<StudentResult | null>(null);
  const [ranking,setRanking] = useState<StudentRank | null>(null);
  const [profile,setProfile] = useState<ResultProfile>({});
  const [showExam, setShowExam] = useState(false);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState("No unsaved changes");
  const [busy, setBusy] = useState(false);
  const queue = useRef<Promise<void>>(Promise.resolve());
  useEffect(() => {
    const saved = sessionStorage.getItem("puit-demo-attempt");
    if (!saved) return;
    demoRequest<SittingData>("resume", {id: saved}).then(data => {
      if (data.status === "submitted") {setResult(data.result ?? null);setRanking(data.ranking ?? null);
        setProfile(data);setDone(true); sessionStorage.removeItem("puit-demo-attempt");}
      else setSitting(data);
    }).catch(e => setMessage(e.message));
  }, []);
  async function start() {
    setBusy(true); setMessage("");
    try {
      const data = await demoRequest<SittingData>("start", {studentId: id.trim().toUpperCase(), name:name.trim()});
      sessionStorage.setItem("puit-demo-attempt", data.id); setSitting(data);
    } catch (e) {setMessage(e instanceof Error ? e.message : "Could not start.");}
    finally {setBusy(false);}
  }
  function answer(questionId: string, value: AnswerValue) {
    if (!sitting) return;
    const attemptId = sitting.id;
    setSaving("Saving…");
    queue.current = queue.current.catch(() => {}).then(async () => {
      try {
        await demoRequest("answer", {id: attemptId, questionId, value});
        setSaving("Saved to server");
      } catch (e) {setSaving("Save failed"); setMessage(e instanceof Error ? e.message : "Save failed."); throw e;}
    });
    void queue.current.catch(() => {});
  }
  const finish = useCallback(async () => {
    if (!sitting) return;
    setBusy(true); setMessage("");
    try {
      await queue.current;
      const submitted = await demoRequest<{result:StudentResult | null; ranking:StudentRank | null}>("finish", {id: sitting.id});
      setResult(submitted.result); setRanking(submitted.ranking); setProfile(sitting);
      sessionStorage.removeItem("puit-demo-attempt"); setDone(true); setSitting(null);
    } catch (e) {setMessage(e instanceof Error ? e.message : "Submission failed.");}
    finally {setBusy(false);}
  }, [sitting]);
  useEffect(() => {
    if (!sitting || busy) return;
    const timer = window.setInterval(() => {
      if (Date.now() >= Date.parse(sitting.deadline)) {window.clearInterval(timer); void finish();}
    }, 1000);
    return () => window.clearInterval(timer);
  }, [sitting, busy, finish]);
  if (sitting && !showExam) return <main className="profilepage">
    <QuizHeader theme={sitting.theme} title={sitting.title}/>
    <section className="panel">
      <span className="badge">Student portal</span>
      <h1>{sitting.name}</h1><p className="muted">{sitting.studentId}</p>
      <div className="profilegrid">
        <div><small>Group</small><strong>{sitting.group}</strong></div>
        <div><small>Class / level</small><strong>{sitting.details?.level || "Not provided"}</strong></div>
        <div><small>Department</small><strong>{sitting.details?.department || "Not provided"}</strong></div>
        <div><small>Attempt status</small><strong>In progress</strong></div>
      </div>
    </section>
    <section className="panel"><h2>Current examination</h2>
      <h3>{sitting.title ?? "C Programming"}</h3>
      <p className="muted">{sitting.courseCode ?? "PUIT"} · {sitting.questions.length} questions</p>
      <p>Deadline {new Date(sitting.deadline).toLocaleString()}</p>
      <p className="muted">{Object.keys(sitting.answers ?? {}).length} saved answers</p>
      <button className="primary" onClick={() => setShowExam(true)}>Continue to examination</button>
    </section>
  </main>;
  if (sitting) return <>
    {message && <p className="notice" role="alert">{message}</p>}
    <StudentExam theme={sitting.theme} exam={{id:"c-programming-sample", title:sitting.title ?? "Quiz", courseCode:sitting.courseCode ?? "PUIT", questions:sitting.questions}}
      student={{id:sitting.studentId, name:sitting.name, group:sitting.group}}
      deadline={sitting.deadline} initialAnswers={sitting.answers ?? {}} saveStatus={saving}
      onAnswer={answer} onSubmit={() => void finish()}/>
  </>;
  if (done) return <StudentResultCard profile={profile} result={result} ranking={ranking}/>;
  return <main className="studententry"><QuizHeader theme={entryTheme} title={entryTitle}/><section className="panel">
    <span className="badge">Student portal</span><h1>Student sign in</h1>
      <p>{groupName ? `Schedule group · ${groupName}` : "Enter your registered details to open your assessment."}</p>
      <form onSubmit={e => {e.preventDefault();void start();}}>
        <label>Student ID<input required value={id} onChange={e => setId(e.target.value.toUpperCase())} placeholder="PUIT/12345678"/></label>
        <label>Student name (uppercase)<input required value={name} onChange={e => setName(e.target.value.toUpperCase())}/></label>
        <p className="muted">Your timed attempt begins when you open the portal.</p>
        <button className="primary" disabled={busy} type="submit">Open student portal</button>
      </form>
    {message && <p className="notice" role="alert">{message}</p>}
  </section></main>;
}
