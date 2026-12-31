"use client";
import { useState } from "react";
import type { Workspace } from "@/data/demo-workspace";
import { parseStudentCsv } from "@/lib/student-import";
import { downloadCsv } from "@/lib/csv-import";

export function BulkStudents({data,onChange}: {data:Workspace; onChange:(data:Workspace)=>void}) {
  const [text,setText] = useState("");
  const [preview,setPreview] = useState<ReturnType<typeof parseStudentCsv> | null>(null);
  const [message,setMessage] = useState("");
  function review() {
    try {setPreview(parseStudentCsv(text)); setMessage("");}
    catch (e) {setPreview(null); setMessage(e instanceof Error ? e.message : "Could not read CSV.");}
  }
  function importRows() {
    if (!preview || preview.errors.length) return;
    const roster = [...new Set([...data.roster,...preview.rows.map(r => r.studentId)])];
    const studentNames = {...data.studentNames}, studentDetails = {...data.studentDetails};
    for (const r of preview.rows) {
      studentNames[r.studentId] = r.name;
      studentDetails[r.studentId] = {level:r.level,department:r.department};
    }
    onChange({...data,roster,studentNames,studentDetails});
    setMessage("Imported "+preview.rows.length+" student records."); setPreview(null); setText("");
  }
  return <section className="panel">
    <div className="panelhead"><div><h2>Bulk import students</h2><p className="muted">Upload a CSV or paste spreadsheet rows with a header.</p></div>
      <button onClick={() => downloadCsv("puquiza-students-template.csv","Student ID,Student Name,Level,Department\n")}>Download template</button></div>
    <label>CSV file<input type="file" accept=".csv,text/csv" onChange={async e => {
      const file = e.target.files?.[0]; if (!file) return;
      try {setText(await file.text()); setPreview(null); setMessage("File loaded. Review before importing.");}
      catch {setMessage("Could not read the file.");}
    }}/></label>
    <label>CSV data<textarea value={text} onChange={e => {setText(e.target.value);setPreview(null);}}
      placeholder="Student ID,Student Name,Level,Department"/></label>
    <div className="actions"><button onClick={review} disabled={!text.trim()}>Review import</button></div>
    {preview && <div className="importpreview">
      {preview.errors.map((error,i) => <p className="notice" key={i}>{error}</p>)}
      <p>{preview.rows.length} valid rows. Existing IDs will have their details updated.</p>
      <div className="tablewrap"><table><thead><tr><th>ID</th><th>Name</th><th>Level</th><th>Department</th></tr></thead>
        <tbody>{preview.rows.slice(0,10).map(r => <tr key={r.studentId}><td>{r.studentId}</td><td>{r.name}</td><td>{r.level}</td><td>{r.department}</td></tr>)}</tbody></table></div>
      {preview.rows.length > 10 && <p className="muted">Showing the first 10 rows.</p>}
      <button className="primary" disabled={!preview.rows.length || !!preview.errors.length} onClick={importRows}>Import students</button>
    </div>}
    {message && <p role="status" className="notice">{message}</p>}
  </section>;
}

