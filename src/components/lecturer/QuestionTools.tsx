"use client";
import { useState } from "react";
import type { KeyedQuestion } from "@/types/quiz";
import { parseQuestionCsv } from "@/lib/question-import";
import { downloadCsv } from "@/lib/csv-import";

export function QuestionTools({bank,current,onAdd,onSave}: {
  bank:KeyedQuestion[]; current?:KeyedQuestion; onAdd:(items:KeyedQuestion[],saveToBank:boolean)=>void; onSave:(q:KeyedQuestion)=>void
}) {
  const [query,setQuery] = useState("");
  const [selected,setSelected] = useState<string[]>([]);
  const [csv,setCsv] = useState("");
  const [key,setKey] = useState("");
  const [preview,setPreview] = useState<ReturnType<typeof parseQuestionCsv> | null>(null);
  const [message,setMessage] = useState("");
  const [saveToBank,setSaveToBank] = useState(true);
  const filtered = bank.filter(q => (q.text+" "+q.type).toLowerCase().includes(query.toLowerCase()));
  function addBank() {
    const items = bank.filter(q => selected.includes(q.id)).map(q => ({...q,id:crypto.randomUUID()}));
    onAdd(items,false); setSelected([]); setMessage("Added "+items.length+" bank questions.");
  }
  function review() {
    try {setPreview(parseQuestionCsv(csv,key)); setMessage("");}
    catch (e) {setPreview(null);setMessage(e instanceof Error ? e.message : "Could not read CSV.");}
  }
  function importRows() {
    if (!preview || preview.errors.length || !preview.rows.length) return;
    onAdd(preview.rows,saveToBank); setMessage("Imported "+preview.rows.length+" questions.");
    setCsv(""); setKey(""); setPreview(null);
  }
  return <div className="questiontools">
    <details className="toolsection"><summary>Question bank <span className="badge">{bank.length}</span></summary>
      <p className="muted">Select existing questions to add to this draft.</p>
      <label>Search bank<input value={query} onChange={e => setQuery(e.target.value)}/></label>
      <div className="banklist">{filtered.map(q => <label className="bankitem" key={q.id}>
        <input type="checkbox" checked={selected.includes(q.id)} onChange={e => setSelected(old => e.target.checked ? [...old,q.id] : old.filter(id => id !== q.id))}/>
        <span>{q.text}<small>{q.type} · {q.marks} mark(s)</small></span></label>)}
        {!filtered.length && <p className="muted">No matching questions.</p>}</div>
      <div className="actions"><button onClick={() => setSelected([...new Set([...selected,...filtered.map(q => q.id)])])}>Select visible</button>
        <button onClick={() => setSelected([])}>Clear selection</button>
        <button className="primary" disabled={!selected.length} onClick={addBank}>Add selected ({selected.length})</button></div>
      {current && <button onClick={() => {onSave(current);setMessage("Current question saved to bank.");}}>Save current question to bank</button>}
    </details>
    <details className="toolsection"><summary>Import questions and answer key</summary>
      <p className="muted">Use a CSV with Question, Type, Option A–D, Answer and Marks. For multiple answers or ordering, separate letters with |. A separate key can use Number, Answer rows.</p>
      <button onClick={() => downloadCsv("puquiza-questions-template.csv","Question,Type,Option A,Option B,Option C,Option D,Answer,Marks\n")}>Download question template</button>
      <label>Question CSV file<input type="file" accept=".csv,text/csv" onChange={async e => {
        const f=e.target.files?.[0]; if (f) {setCsv(await f.text());setPreview(null);}
      }}/></label>
      <label>Question CSV<textarea value={csv} onChange={e => {setCsv(e.target.value);setPreview(null);}}/></label>
      <label>Optional answer key file<input type="file" accept=".csv,text/csv" onChange={async e => {
        const f=e.target.files?.[0]; if (f) {setKey(await f.text());setPreview(null);}
      }}/></label>
      <label>Optional answer key CSV<textarea value={key} onChange={e => {setKey(e.target.value);setPreview(null);}} placeholder="Number,Answer"/></label>
      <label className="inline"><input type="checkbox" checked={saveToBank} onChange={e => setSaveToBank(e.target.checked)}/> Also save imported questions to bank</label>
      <button disabled={!csv.trim()} onClick={review}>Review import</button>
      {preview && <div className="importpreview">{preview.errors.map((error,i) => <p className="notice" key={i}>{error}</p>)}
        <p>{preview.rows.length} valid questions</p><ol>{preview.rows.slice(0,5).map(q => <li key={q.id}>{q.text}</li>)}</ol>
        <button className="primary" disabled={!preview.rows.length || !!preview.errors.length} onClick={importRows}>Import into draft</button></div>}
    </details>
    {message && <p role="status" className="notice">{message}</p>}
  </div>;
}

