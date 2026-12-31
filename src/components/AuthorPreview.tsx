"use client";
import { useState } from "react";
import { QuizHeader } from "@/components/QuizHeader";
import type { ExamDefinition, QuizTheme } from "@/data/demo-workspace";
import { gradeQuestions, publicQuestions } from "@/lib/exam-domain";
import { weightedResult } from "@/lib/assessment";
import type { AnswerValue } from "@/types/quiz";

export function AuthorPreview({exam,theme}:{exam:ExamDefinition; theme?:QuizTheme}) {
  const [answers,setAnswers] = useState<Record<string,AnswerValue>>({});
  const [finished,setFinished] = useState(false);
  const [showKey,setShowKey] = useState(false);
  const questions = publicQuestions(exam.questions);
  function answer(id:string,value:AnswerValue) {setAnswers(prev => ({...prev,[id]:value}));}
  function move(id:string, initial:string[], index:number, delta:number) {
    const current = answers[id];
    const order = Array.isArray(current) ? [...current] : [...initial];
    const target = index+delta;
    if (target < 0 || target >= order.length) return;
    [order[index],order[target]] = [order[target],order[index]];
    answer(id,order);
  }
  function finish() {
    const completed = {...answers};
    for (const q of questions) if (q.type === "ordering" && q.options && !completed[q.id])
      completed[q.id] = q.options.map(o => o.id);
    setAnswers(completed);setFinished(true);
  }
  const result = finished ? weightedResult(gradeQuestions(exam.questions,answers),exam.assessmentType ?? "Quiz") : null;
  return <section className="panel">
    <QuizHeader theme={theme} title={exam.title}/>
    <span className="badge">Author preview</span><h2>{exam.title}</h2>
    <p className="muted">{exam.courseCode || "Course code not set"} · {questions.length} questions</p>
    {!questions.length && <p>Add questions to preview the assessment.</p>}
    {!finished && questions.map((q,i) => {
      const value = answers[q.id];
      return <fieldset className="toolsection" key={q.id}>
        <legend>{i+1}. {q.text} · {q.marks} mark(s)</legend>
        {q.type === "ordering" && q.options ? (Array.isArray(value) ? value : q.options.map(o => o.id)).map((id,j,order) =>
          <div className="orderingrow" key={id}><span>{q.options!.find(o => o.id === id)?.text}</span>
            <div className="actions"><button disabled={!j} onClick={() => move(q.id,order,j,-1)}>Up</button>
              <button disabled={j === order.length-1} onClick={() => move(q.id,order,j,1)}>Down</button></div></div>)
          : q.options ? q.options.map(o => <label className="inline" key={o.id}>
            <input type={q.type === "multiple-select" ? "checkbox" : "radio"} name={q.id}
              checked={q.type === "multiple-select" ? Array.isArray(value) && value.includes(o.id) : value === o.id}
              onChange={e => answer(q.id,q.type === "multiple-select"
                ? e.target.checked ? [...(Array.isArray(value) ? value : []),o.id] : (Array.isArray(value) ? value : []).filter(v => v !== o.id)
                : o.id)}/> {o.text}</label>)
          : q.type === "essay" ? <textarea aria-label="Essay answer" value={typeof value === "string" ? value : ""}
            onChange={e => answer(q.id,e.target.value)}/>
          : <input aria-label="Answer" type={q.type === "numeric" ? "number" : "text"}
            value={typeof value === "string" ? value : ""} onChange={e => answer(q.id,e.target.value)}/>}
      </fieldset>;
    })}
    {!finished && !!questions.length && <button className="primary" onClick={finish}>Finish preview</button>}
    {result && <div className="notice" role="status"><h3>Preview result</h3>
      <p>{result.earned} / {result.possible} marks · {result.percentage}%</p>
      <p>Weighted mark {result.weightedScore} / {result.weight}</p>
      {result.pending > 0 && <p>{result.pending} answer(s) need manual marking.</p>}
      <div className="actions"><button onClick={() => {setAnswers({});setFinished(false);setShowKey(false);}}>Restart author preview</button>
        <button onClick={() => setShowKey(v => !v)}>{showKey ? "Hide answer key" : "Show answer key"}</button></div>
      {showKey && <ol>{exam.questions.map(q => <li key={q.id}>{q.type === "essay" ? "Manual marking" :
        q.correctAnswers.map(a => q.options?.find(o => o.id === a)?.text ?? a).join(", ")}</li>)}</ol>}
    </div>}
  </section>;
}
