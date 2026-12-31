"use client";
import { useEffect, useState } from "react";
import type { AnswerValue, Exam, Student } from "@/types/quiz";
import type { QuizTheme } from "@/data/demo-workspace";
import { QuizHeader, themeStyle } from "@/components/QuizHeader";

interface Props {
  exam: Exam;
  student: Student;
  deadline: string;
  initialAnswers: Record<string, AnswerValue>;
  saveStatus: string;
  onAnswer: (id: string, value: AnswerValue) => void;
  onSubmit: () => void;
  theme?: QuizTheme;
}
export function StudentExam({exam, student, deadline, initialAnswers, saveStatus, onAnswer, onSubmit, theme}: Props) {
  const [answers, setAnswers] = useState(initialAnswers);
  const [index, setIndex] = useState(0);
  const [flags, setFlags] = useState<string[]>([]);
  const [remaining, setRemaining] = useState(0);
  const [confirm, setConfirm] = useState(false);
  const question = exam.questions[index];
  useEffect(() => {
    const tick = () => setRemaining(Math.max(0, Math.ceil((Date.parse(deadline) - Date.now()) / 1000)));
    tick(); const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [deadline]);
  const count = Object.values(answers).filter(v => Array.isArray(v) ? v.length > 0 : v.trim().length > 0).length;
  function change(value: AnswerValue) {
    if (!question) return;
    setAnswers(old => ({...old, [question.id]: value}));
    onAnswer(question.id, value);
  }
  if (!question) return <p>No questions are available.</p>;
  const answer = answers[question.id];
  const flagged = flags.includes(question.id);
  const clock = Math.floor(remaining / 60).toString().padStart(2, "0") + ":" + (remaining % 60).toString().padStart(2, "0");
  return <div className="examlayout themedexam" style={themeStyle(theme)}>
    <QuizHeader theme={theme} title={exam.title}/>
    <header className="examtop"><div><small>PuQuiza · {exam.courseCode}</small><h1>{exam.title}</h1>
      <p>{student.name} · {student.id} · {student.group}</p></div>
      <div className="clock"><small>Time remaining</small><strong>{clock}</strong></div>
    </header>
    <div className="exambody">
      <section className="panel questionpanel">
        <div className="panelhead"><span className="badge">Question {index + 1} of {exam.questions.length}</span><span className="muted">{question.marks} mark(s)</span></div>
        <div className="progress"><div style={{width: (count / exam.questions.length * 100) + "%"}}/></div>
        <h2 className="questiontext" id="question-heading">{question.text}</h2>
        {question.code && <pre>{question.code}</pre>}
        {question.type === "ordering" && question.options ? <div className="ordering" aria-labelledby="question-heading">
          <p className="muted">Arrange the items in the correct order.</p>
          {(Array.isArray(answer) ? answer : question.options.map(o => o.id)).map((id,i,ids) => {
            const item = question.options!.find(o => o.id === id);
            const move = (delta: number) => {
              const next = [...ids], target = i + delta;
              if (target < 0 || target >= next.length) return;
              [next[i],next[target]] = [next[target],next[i]]; change(next);
            };
            return <div className="orderingrow" key={id}><span>{i+1}. {item?.text}</span>
              <div className="actions"><button aria-label={`Move item ${i+1} up`} disabled={!i} onClick={() => move(-1)}>Up</button>
                <button aria-label={`Move item ${i+1} down`} disabled={i === ids.length-1} onClick={() => move(1)}>Down</button></div></div>;
          })}
          {!Array.isArray(answer) && <button onClick={() => change(question.options!.map(o => o.id))}>Confirm order</button>}
        </div> : question.options ? <fieldset className="options" aria-labelledby="question-heading"><legend>Choose {question.type === "multiple-select" ? "all that apply" : "one answer"}</legend>
          {question.options.map(option => {
            const multi = question.type === "multiple-select";
            const values = Array.isArray(answer) ? answer : [];
            const checked = multi ? values.includes(option.id) : answer === option.id;
            return <label className={checked ? "option chosen" : "option"} key={option.id}>
              <input type={multi ? "checkbox" : "radio"} name={question.id} checked={checked} onChange={() =>
                change(multi ? checked ? values.filter(v => v !== option.id) : [...values, option.id] : option.id)}/>
              <span>{option.text}</span></label>;
          })}
        </fieldset> : <label>Your answer
          {question.type === "essay" ? <textarea value={typeof answer === "string" ? answer : ""} onChange={e => change(e.target.value)}/>
          : <input type={question.type === "numeric" ? "number" : "text"} step={question.type === "numeric" ? "any" : undefined}
              value={typeof answer === "string" ? answer : ""} onChange={e => change(e.target.value)}/>}
        </label>}
        <div className="examactions">
          <button disabled={index === 0} onClick={() => setIndex(i => i - 1)}>Previous</button>
          <button onClick={() => setFlags(old => flagged ? old.filter(id => id !== question.id) : [...old, question.id])}>{flagged ? "Remove flag" : "Flag for review"}</button>
          <button className="primary" disabled={index === exam.questions.length - 1} onClick={() => setIndex(i => i + 1)}>Next</button>
        </div>
        <p className="muted" role="status">{saveStatus}</p>
      </section>
      <aside className="panel"><h2>Question map</h2><p className="muted">{count} of {exam.questions.length} answered</p>
        <div className="questionmap">{exam.questions.map((q, i) => <button key={q.id}
          aria-label={`Question ${i + 1}${flags.includes(q.id) ? ", flagged" : ""}`}
          className={i === index ? "current" : flags.includes(q.id) ? "flagged" : answers[q.id]?.length ? "answered" : ""}
          onClick={() => setIndex(i)}>{i + 1}</button>)}</div>
        <button className="primary submitwide" onClick={() => setConfirm(true)}>Submit exam</button>
        {confirm && <div className="notice" role="alertdialog" aria-label="Confirm submission">
          <p>Submit now? You have {exam.questions.length - count} unanswered questions.</p>
          <div className="actions"><button onClick={() => setConfirm(false)}>Cancel</button><button className="primary" onClick={onSubmit}>Confirm</button></div>
        </div>}
      </aside>
    </div>
  </div>;
}
