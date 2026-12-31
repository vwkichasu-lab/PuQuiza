"use client";
import { useState } from "react";
import type { ExamDefinition } from "@/data/demo-workspace";
import type { KeyedQuestion, QuestionType } from "@/types/quiz";
import { QuestionTools } from "./QuestionTools";
import { assessmentTypes, assessmentWeight, type AssessmentType } from "@/lib/assessment";

const types: { value: QuestionType; label: string }[] = [
  {value:"multiple-choice",label:"Multiple choice"},
  {value:"multiple-select",label:"Multiple answers"},
  {value:"true-false",label:"True or false"},
  {value:"fill-blank",label:"Fill in the blank"},
  {value:"short-answer",label:"Short answer"},
  {value:"essay",label:"Essay"},
  {value:"numeric",label:"Numeric answer"},
  {value:"ordering",label:"Ordering"}
];
const typeLabel = (type: QuestionType) => types.find(t => t.value === type)?.label ?? type;
function makeQuestion(type: QuestionType = "multiple-choice"): KeyedQuestion {
  const base: KeyedQuestion = {id:crypto.randomUUID(),type,text:"New question",marks:1,correctAnswers:[]};
  if (type === "true-false") return {...base,options:[{id:"true",text:"True"},{id:"false",text:"False"}],correctAnswers:["true"]};
  if (type === "multiple-choice" || type === "multiple-select" || type === "ordering") {
    const options = [{id:crypto.randomUUID(),text:"Option 1"},{id:crypto.randomUUID(),text:"Option 2"}];
    return {...base,options,correctAnswers:type === "ordering" ? options.map(o => o.id) : [options[0].id]};
  }
  return {...base,correctAnswers:type === "essay" ? [] : type === "numeric" ? ["0"] : ["answer"]};
}
export function ExamBuilder({exam, bank, onChange}: {exam: ExamDefinition; bank:KeyedQuestion[]; onChange: (exam: ExamDefinition, bank?:KeyedQuestion[]) => void}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [newType, setNewType] = useState<QuestionType>("multiple-choice");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [removed, setRemoved] = useState<{question:KeyedQuestion; index:number} | null>(null);
  const [notice, setNotice] = useState("");
  const index = Math.max(0, exam.questions.findIndex(q => q.id === selectedId));
  const q = exam.questions[index];
  function update(patch: Partial<KeyedQuestion>) {
    if (q) onChange({...exam,questions:exam.questions.map(item => item.id === q.id ? {...item,...patch} : item)});
  }
  function select(id: string) {setSelectedId(id); setConfirmDelete(false);}
  function add() {
    const item = makeQuestion(newType);
    onChange({...exam,questions:[...exam.questions,item]}); select(item.id); setNotice("Question added.");
  }
  function moveQuestion(delta: number) {
    const target = index + delta;
    if (target < 0 || target >= exam.questions.length) return;
    const questions = [...exam.questions];
    [questions[index],questions[target]] = [questions[target],questions[index]];
    onChange({...exam,questions});
  }
  function changeType(type: QuestionType) {
    if (!q) return;
    const replacement = makeQuestion(type);
    update({type,options:replacement.options,correctAnswers:replacement.correctAnswers});
    setConfirmDelete(false);
  }
  function updateOptions(options: NonNullable<KeyedQuestion["options"]>) {
    if (!q) return;
    const ids = options.map(o => o.id);
    const retained = q.correctAnswers.filter(id => ids.includes(id));
    update({options,correctAnswers:q.type === "ordering" ? ids : retained.length ? retained : [ids[0]]});
  }
  function moveOption(i: number, delta: number) {
    if (!q?.options) return;
    const options = [...q.options], target = i + delta;
    if (target < 0 || target >= options.length) return;
    [options[i],options[target]] = [options[target],options[i]];
    updateOptions(options);
  }
  function deleteQuestion() {
    if (!q) return;
    setRemoved({question:q,index}); setConfirmDelete(false);
    const questions = exam.questions.filter(item => item.id !== q.id);
    onChange({...exam,questions}); setSelectedId(questions[Math.min(index,questions.length-1)]?.id ?? null);
    setNotice("Question deleted.");
  }
  function undoDelete() {
    if (!removed) return;
    const questions = [...exam.questions];
    questions.splice(Math.min(removed.index,questions.length),0,removed.question);
    onChange({...exam,questions}); select(removed.question.id); setRemoved(null); setNotice("Question restored.");
  }
  function reorder(from: number, to: number) {
    if (!Number.isInteger(from) || from < 0 || from >= exam.questions.length || from === to) return;
    const questions = [...exam.questions], [item] = questions.splice(from,1);
    questions.splice(to,0,item); onChange({...exam,questions}); select(item.id);
  }
  return <section className="panel builder">
    <div className="panelhead"><div><h2>Exam details</h2><p className="muted">Set the course information and manage your questions.</p></div></div>
    <div className="builderdetails">
      <label>Exam title<input value={exam.title} onChange={e => onChange({...exam,title:e.target.value})}/></label>
      <label>Course code<input value={exam.courseCode} onChange={e => onChange({...exam,courseCode:e.target.value})}/></label>
      <label>Assessment type<select value={exam.assessmentType ?? "Quiz"} onChange={e => onChange({...exam,assessmentType:e.target.value as AssessmentType})}>
        {assessmentTypes.map(t => <option key={t} value={t}>{t} · {assessmentWeight(t)}%</option>)}
      </select></label>
    </div>
    <div className="builderdivider"/>
    <div className="panelhead"><div><h2>Questions</h2><p className="muted">{exam.questions.length} questions · {exam.questions.reduce((n,item) => n+item.marks,0)} marks</p></div></div>
    <div className="builderadd">
      <label>New question type<select value={newType} onChange={e => setNewType(e.target.value as QuestionType)}>
        {types.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
      </select></label>
      <button className="primary" onClick={add}>Add question</button>
    </div>
    <QuestionTools bank={bank} current={q} onAdd={(items,save) => {
      onChange({...exam,questions:[...exam.questions,...items]},save ? [...bank,...items] : undefined);
      if (items[0]) select(items[0].id);
    }} onSave={item => onChange(exam,bank.some(b => b.id === item.id)
      ? bank.map(b => b.id === item.id ? {...item} : b) : [...bank,{...item}])}/>
    {notice && <div className="notice" role="status">{notice} {removed && <button onClick={undoDelete}>Undo deletion</button>}</div>}
    <div className="builderlayout">
      <nav className="questionlist" aria-label="Questions">
        {exam.questions.map((item,i) => <button key={item.id} draggable
          onDragStart={e => {e.dataTransfer.setData("text/plain",String(i));e.dataTransfer.effectAllowed="move";}}
          onDragOver={e => {e.preventDefault();e.dataTransfer.dropEffect="move";}}
          onDrop={e => {e.preventDefault(); const value=e.dataTransfer.getData("text/plain"); if (/^[0-9]+$/.test(value)) reorder(Number(value),i);}}
          className={q?.id === item.id ? "questionrow selected" : "questionrow"}
          aria-current={q?.id === item.id ? "true" : undefined} onClick={() => select(item.id)}>
          <strong>{i+1}</strong><span><b>{item.text || "Untitled question"}</b><small>{typeLabel(item.type)} · {item.marks} mark(s)</small></span>
        </button>)}
      </nav>
      {q && <article className="questioneditor">
        <div className="panelhead"><h3>Question {index+1}</h3>
          <div className="actions">
            <button aria-label="Move question up" disabled={!index} onClick={() => moveQuestion(-1)}>↑</button>
            <button aria-label="Move question down" disabled={index === exam.questions.length-1} onClick={() => moveQuestion(1)}>↓</button>
          </div>
        </div>
        <label>Question text<textarea value={q.text} onChange={e => update({text:e.target.value})}/></label>
        <div className="builderdetails">
          <label>Question type<select value={q.type} onChange={e => changeType(e.target.value as QuestionType)}>
            {types.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select></label>
          <label>Marks<input type="number" min="1" value={q.marks} onChange={e => update({marks:Number(e.target.value)})}/></label>
        </div>
        {q.options ? <div>
          <p className="muted">{q.type === "ordering" ? "Enter items in the correct order." : "Select the correct answer" + (q.type === "multiple-select" ? "s." : ".")}</p>
          {q.options.map((o,j) => <div key={o.id} className="builderoption">
            <label>Option {j+1}<input value={o.text} onChange={e => updateOptions(q.options!.map(x => x.id === o.id ? {...x,text:e.target.value} : x))}/></label>
            {q.type !== "ordering" && <label className="inline"><input type={q.type === "multiple-select" ? "checkbox" : "radio"}
              name={"correct-"+q.id} checked={q.correctAnswers.includes(o.id)} onChange={e =>
                update({correctAnswers:q.type === "multiple-select" ? e.target.checked ? [...q.correctAnswers,o.id] : q.correctAnswers.filter(a => a !== o.id) : [o.id]})}/> Correct</label>}
            {q.type === "ordering" && <div className="actions">
              <button disabled={!j} onClick={() => moveOption(j,-1)}>Up</button>
              <button disabled={j === q.options!.length-1} onClick={() => moveOption(j,1)}>Down</button>
            </div>}
            {q.type !== "true-false" && <button disabled={q.options!.length <= 2} onClick={() => updateOptions(q.options!.filter(x => x.id !== o.id))}>Remove option</button>}
          </div>)}
          {q.type !== "true-false" && <button onClick={() => updateOptions([...q.options!,{id:crypto.randomUUID(),text:"New option"}])}>Add option</button>}
        </div> : q.type === "numeric" ? <label>Correct number<input type="number" step="any" value={q.correctAnswers[0] ?? ""} onChange={e => update({correctAnswers:[e.target.value]})}/></label>
          : q.type !== "essay" && <label>Accepted answers, one per line<textarea value={q.correctAnswers.join("\n")}
            onChange={e => update({correctAnswers:e.target.value.split("\n")})}/></label>}
        {q.type === "essay" && <p className="muted">Essays are marked manually in Results.</p>}
        <div className="editorfooter">
          <button onClick={() => {const copy = {...q,id:crypto.randomUUID()}; onChange({...exam,questions:[...exam.questions,copy]}); select(copy.id); setNotice("Question duplicated.");}}>Duplicate question</button>
          <button onClick={() => setConfirmDelete(true)}>Delete question</button>
        </div>
        {confirmDelete && <div className="notice" role="alert"><p>Delete question {index+1}?</p>
          <div className="actions"><button onClick={() => setConfirmDelete(false)}>Cancel</button><button className="primary" onClick={deleteQuestion}>Confirm deletion</button></div>
        </div>}
      </article>}
    </div>
  </section>;
}

