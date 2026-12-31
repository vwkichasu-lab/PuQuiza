"use client";
import { useEffect, useRef, useState } from "react";
import type { GroupSchedule } from "@/types/quiz";
import { initialWorkspace, defaultSettings, type Workspace } from "@/data/demo-workspace";
import { demoRequest, displayAnswer, type ResultRow } from "@/lib/demo-client";
import { ExamBuilder } from "./ExamBuilder";
import { BulkStudents } from "./BulkStudents";
import { QuizSettingsPanel, ThemePanel } from "./QuizSettingsPanel";
import { ShareLinks } from "./ShareLinks";

type Tab = "Overview" | "Exam builder" | "Quiz settings" | "Theme" | "Group schedules" | "Student roster" | "Results";
const validId = (id: string) => /^PUIT\/[0-9]{8}$/.test(id);
const splitIds = (text: string) => text.toUpperCase().split(/[\s,;]+/).filter(Boolean);

const navigationIcons: Record<Tab, string> = {
  Overview: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  "Exam builder": "M6 3h9l4 4v14H6z M14 3v5h5 M9 12h7 M9 16h7",
  "Quiz settings": "M4 6h16 M4 12h16 M4 18h16 M8 4v4 M15 10v4 M10 16v4",
  Theme: "M12 3a9 9 0 1 0 0 18h2a2 2 0 0 0 1-4 2 2 0 0 1 2-3h2a2 2 0 0 0 2-2 9 9 0 0 0-9-9z M8 9h.1 M12 7h.1 M16 9h.1",
  "Group schedules": "M4 6h16v15H4z M8 3v6 M16 3v6 M4 11h16",
  "Student roster": "M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M2 21v-2a7 7 0 0 1 14 0v2 M17 5a4 4 0 0 1 0 8 M18 15a6 6 0 0 1 4 6",
  Results: "M4 20h16 M7 17v-5 M12 17V5 M17 17V9"
};
function NavigationIcon({tab}: {tab: Tab}) {
  return <svg className="navicon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={navigationIcons[tab]}/></svg>;
}

export function LecturerWorkspace() {
  const [tab, setTab] = useState<Tab>("Overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const [data, setData] = useState<Workspace>(initialWorkspace);
  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState("Loading workspace…");
  const [results, setResults] = useState<ResultRow[]>([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sort, setSort] = useState("score");
  const [groupSize, setGroupSize] = useState(200);
  const [detail, setDetail] = useState<ResultRow | null>(null);
  const [manualMark, setManualMark] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const [selected, setSelected] = useState("a");
  const [paste, setPaste] = useState("");
  const [groupPaste, setGroupPaste] = useState("");
  const [reviewing, setReviewing] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const saveTimer = useRef<number | null>(null);
  const saveQueue = useRef<Promise<unknown>>(Promise.resolve());
  const publishingRef = useRef(false);
  useEffect(() => {
    demoRequest<Workspace>("workspace").then(workspace => {
      setData(workspace); setLoaded(true); setSaved("Workspace loaded");
    }).catch(e => setNotice(e.message));
  }, []);
  useEffect(() => {
    if (!loaded) return;
    setSaved("Saving…");
    const timer = window.setTimeout(() => {
      if (publishingRef.current) return;
      saveQueue.current = saveQueue.current.catch(() => {}).then(() => demoRequest("save-workspace", {data}))
        .then(() => setSaved("Saved")).catch(e => {setSaved("Not saved"); setNotice(e.message);});
    }, 400);
    saveTimer.current = timer;
    return () => window.clearTimeout(timer);
  }, [data, loaded]);
  useEffect(() => {
    if (tab !== "Results") return;
    demoRequest<ResultRow[]>("results").then(setResults).catch(e => setNotice(e.message));
  }, [tab]);
  async function publish() {
    if (!data.exam?.questions.length) {setNotice("Add at least one question before publishing."); return;}
    publishingRef.current = true; setPublishing(true);
    if (saveTimer.current !== null) window.clearTimeout(saveTimer.current);
    try {
      await saveQueue.current;
      const updated = await demoRequest<Workspace>("publish",{data});
      setData(updated); setReviewing(false); setNotice("Quiz published. New sittings will use this revision.");
    } catch (e) {setNotice(e instanceof Error ? e.message : "Publishing failed.");}
    finally {publishingRef.current = false; setPublishing(false);}
  }
  const assigned = new Set(data.groups.flatMap(g => g.studentIds));
  const draftChanged = !!data.published && (JSON.stringify(data.exam) !== JSON.stringify(data.published.exam) ||
    JSON.stringify({...defaultSettings,...data.settings}) !== JSON.stringify(data.published.settings) ||
    JSON.stringify(data.theme) !== JSON.stringify(data.published.theme));
  function addRoster() {
    const ids = splitIds(paste);
    if (!ids.length || ids.some(id => !validId(id))) { setNotice("Use IDs in the format PUIT/12345678."); return; }
    const unique = [...new Set([...data.roster, ...ids])];
    setData({ ...data, roster: unique });
    setPaste("");
    setNotice(`Roster updated. ${unique.length} unique IDs.`);
  }
  function assignIds() {
    const ids = [...new Set(splitIds(groupPaste))];
    if (!ids.length || ids.some(id => !data.roster.includes(id))) {
      setNotice("Add every ID to the student roster first."); return;
    }
    if (ids.some(id => data.groups.some(g => g.id !== selected && g.studentIds.includes(id)))) {
      setNotice("Some IDs already belong to another group."); return;
    }
    setData({ ...data, groups: data.groups.map(g => g.id === selected
      ? { ...g, studentIds: [...new Set([...g.studentIds, ...ids])] } : g) });
    setGroupPaste(""); setNotice("Group assignments updated.");
  }
  function updateGroup(id: string, patch: Partial<GroupSchedule>) {
    setData({ ...data, groups: data.groups.map(g => g.id === id ? { ...g, ...patch } : g) });
  }
  function addGroup() {
    const id = crypto.randomUUID();
    setData({ ...data, groups: [...data.groups, { id, name: `Group ${data.groups.length + 1}`,
      start: "2027-01-01T10:15", end: "2027-01-01T10:35", studentIds: [] }] });
    setSelected(id); setTab("Group schedules"); setNotice("Group added. Review its schedule.");
  }
  function moveStudent(id: string, groupId: string) {
    setData({...data, groups:data.groups.map(g => ({...g,
      studentIds:[...g.studentIds.filter(s => s !== id), ...(g.id === groupId ? [id] : [])]}))});
  }
  function distribute() {
    if (!Number.isInteger(groupSize) || groupSize < 1) {setNotice("Enter a positive group size."); return;}
    const waiting = data.roster.filter(id => !assigned.has(id));
    const groups = data.groups.map(g => ({...g,studentIds:[...g.studentIds]}));
    for (const group of groups) {
      const available = Math.max(0,groupSize-group.studentIds.length);
      group.studentIds.push(...waiting.splice(0,available));
    }
    setData({...data,groups});
    setNotice(waiting.length ? `${waiting.length} IDs remain unassigned. Add more groups.` : "All students are assigned.");
  }
  function exportRoster() {
    const csv = ["Student ID,Group", ...data.roster.map(id => {
      const name = data.groups.find(g => g.studentIds.includes(id))?.name ?? "Unassigned";
      return `"${id}","${name.replaceAll('"', '""')}"`;
    })].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = "puit-roster.csv"; a.click();
    URL.revokeObjectURL(url);
  }
  async function addPracticeGroup() {
    const id = "PUIT/99999999";
    if (data.roster.includes(id)) {setNotice("Practice ID already exists. Use the timetable to edit its window."); return;}
    const local = (date: Date) => {
      const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {timeZone:data.timeZone ?? "UTC",
        year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"})
        .formatToParts(date).map(p => [p.type,p.value]));
      return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
    };
    const now = new Date();
    const next: Workspace = {...data, studentNames:{...data.studentNames,[id]:"PRACTICE STUDENT"},
      studentDetails:{...data.studentDetails,[id]:{level:"Level 100",department:"Computing"}},
      roster: [...data.roster, id], groups: [...data.groups, {
      id: crypto.randomUUID(), name: "Practice group", start: local(now),
      end: local(new Date(now.getTime() + 20 * 60000)), studentIds: [id]
    }]};
    try {await demoRequest("save-workspace", {data: next}); setData(next); setNotice("Practice ID PUIT/99999999 is ready. Open the student sitting.");}
    catch (e) {setNotice(e instanceof Error ? e.message : "Could not save practice group.");}
  }
  async function mark(questionId: string) {
    if (!detail || manualMark[questionId] === undefined || manualMark[questionId] === "") return;
    try {
      await demoRequest("mark", {id:detail.id, questionId, mark:Number(manualMark[questionId])});
      const rows = await demoRequest<ResultRow[]>("results");
      setResults(rows); setDetail(rows.find(r => r.id === detail.id) ?? null);
      setNotice("Manual mark saved.");
    } catch (e) {setNotice(e instanceof Error ? e.message : "Could not save mark.");}
  }
  const visibleResults = results.filter(r =>
    (filter === "all" || r.group === filter) && (statusFilter === "all" || r.status === statusFilter) &&
    (r.studentId + " " + r.name).toLowerCase().includes(search.toLowerCase().trim()))
    .sort((a,b) => sort === "score" ? (b.result?.weightedScore ?? -1) - (a.result?.weightedScore ?? -1)
      : sort === "name" ? a.name.localeCompare(b.name) : b.started.localeCompare(a.started));
  const exportParams = new URLSearchParams();
  if (filter !== "all") exportParams.set("group",filter);
  if (statusFilter !== "all") exportParams.set("status",statusFilter);
  if (search.trim()) exportParams.set("search",search.trim());
  exportParams.set("sort",sort);
  return <div className="workspace">
    <aside className="sidebar">
      <div className="brand"><div className="brandmark">P</div><div><strong>PuQuiza</strong><small>Examiner workspace</small></div></div>
      <div className="navlabel">Workspace</div>
      <button className="mobilemenu" aria-expanded={menuOpen} aria-controls="workspace-nav" onClick={() => setMenuOpen(open => !open)}>{menuOpen ? "Close menu" : "Menu"}</button>
      <nav id="workspace-nav" className={menuOpen ? "open" : ""} aria-label="Examiner workspace">{(["Overview", "Exam builder", "Quiz settings", "Theme", "Group schedules", "Student roster", "Results"] as Tab[]).map(t =>
        <button key={t} aria-current={tab === t ? "page" : undefined} className={tab === t ? "nav active" : "nav"} onClick={() => {setTab(t); setNotice("");setMenuOpen(false);}}><NavigationIcon tab={t}/>{t}</button>)}</nav>
      <div className="sidebar-note">PuQuiza workspace<br/><small>{saved}</small></div>
    </aside>
    <main className="content">
      <div className="topline"><span>Examiner workspace <span aria-hidden="true">/</span> {tab}</span><span className="badge">{data.published ? (draftChanged ? "Unpublished changes" : "Published · Rev "+data.published.revision) : "Draft mode"}</span></div>
      <div className="pageheading"><div><h1>{tab}</h1>{tab === "Overview" && <p className="muted">Manage your examinations, schedules, and student groups.</p>}</div>
        {tab === "Overview" && <div className="actions"><a className="previewlink primary" href="/sitting">Student portal</a>
          <button onClick={() => setTab("Group schedules")}>Edit schedule</button></div>}
        {(["Exam builder","Quiz settings","Theme"] as Tab[]).includes(tab) &&
          <button className="primary" onClick={() => setReviewing(true)}>{data.published ? "Review and republish" : "Review and publish"}</button>}
      </div>
      {notice && <p className="notice" role="status">{notice}</p>}
      {reviewing && <section className="panel publishreview" role="dialog" aria-label="Review quiz before publishing">
        <h2>Review before publishing</h2><p>{data.exam?.title} · {data.exam?.questions.length ?? 0} questions</p>
        <p className="muted">Publishing saves a snapshot for new sittings. Existing attempts keep their questions.</p>
        <ol className="reviewlist">{data.exam?.questions.map(q => <li key={q.id}>
          <strong>{q.text}</strong><small>{q.type} · {q.marks} mark(s) · Answer {q.type === "essay" ? "marked manually" :
            q.correctAnswers.map(a => q.options?.find(o => o.id === a)?.text ?? a).join(", ")}</small>
        </li>)}</ol>
        <p>Student results {({...defaultSettings,...data.settings}).showImmediateResults ? "shown after submission" : "hidden after submission"}.</p>
        <div className="actions"><button onClick={() => setReviewing(false)}>Back to editing</button>
          <button className="primary" disabled={publishing || !data.exam?.questions.length} onClick={() => void publish()}>{publishing ? "Publishing…" : data.published ? "Confirm republish" : "Confirm publish"}</button></div>
      </section>}
      {tab === "Overview" && <>
        <div className="stats">
          {[["Registered students", data.roster.length], ["Exam groups", data.groups.length],
            ["Assigned students", assigned.size], ["Unassigned", data.roster.length - assigned.size]].map(([label, value]) =>
            <article className="stat" key={label}><small>{label}</small><strong>{value}</strong></article>)}
        </div>
        <section className="panel"><div className="panelhead"><div><h2>Examination timetable</h2><p className="muted">C Programming · Draft schedule</p></div></div>
          <ScheduleTable groups={data.groups} />
        </section>
        <section className="panel"><div className="panelhead"><div><h2>Preview and practice</h2><p className="muted">Review the student experience or create a practice sitting.</p></div></div>
          <div className="actions"><a className="previewlink" href="/preview">Draft preview</a><button onClick={addPracticeGroup}>Add practice group</button></div>
        </section>
        {data.published && <ShareLinks groups={data.groups}/>}
      </>}
      {tab === "Group schedules" && <>
        <p className="muted">Set a separate examination window for each group.</p>
        {data.published && <ShareLinks groups={data.groups}/>}
        <section className="panel"><div className="panelhead"><h2>Group timetable</h2><button className="primary" onClick={addGroup}>Add group</button></div>
          <label>Institutional time zone<select value={data.timeZone ?? "UTC"} onChange={e => setData({...data,timeZone:e.target.value})}>
            {[...new Set(["UTC", "Africa/Accra", ...Intl.supportedValuesOf("timeZone")])].map(z => <option key={z}>{z}</option>)}
          </select></label>
          {data.groups.map(g => <div className="groupedit" key={g.id}>
            <label>Group name<input value={g.name} onChange={e => updateGroup(g.id, { name: e.target.value })}/></label>
            <label>Start<input type="datetime-local" value={g.start} onChange={e => updateGroup(g.id, {start: e.target.value})}/></label>
            <label>End<input type="datetime-local" value={g.end} onChange={e => updateGroup(g.id, {end: e.target.value})}/></label>
            <small>{g.studentIds.length} students</small>
            {g.end <= g.start && <p className="notice">End must be after start.</p>}
          </div>)}
          <h3>Assign registered IDs</h3>
          <label>Group<select value={selected} onChange={e => setSelected(e.target.value)}>{data.groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}</select></label>
          <label>Student IDs<textarea value={groupPaste} onChange={e => setGroupPaste(e.target.value)} placeholder="PUIT/12345678"/></label>
          <button className="primary" onClick={assignIds}>Assign IDs</button>
          <h3>Distribute unassigned students</h3>
          <label>Maximum students per group<input type="number" min="1" value={groupSize} onChange={e => setGroupSize(Number(e.target.value))}/></label>
          <button onClick={distribute}>Distribute across existing groups</button>
        </section>
      </>}
      {tab === "Exam builder" && (data.exam
        ? <ExamBuilder exam={data.exam} bank={data.questionBank ?? []} onChange={(exam,bank) => setData(prev => ({...prev,exam,questionBank:bank ?? prev.questionBank}))}/>
        : <p>Loading examination…</p>)}
      {tab === "Quiz settings" && <QuizSettingsPanel data={data} onChange={setData}/>}
      {tab === "Theme" && <ThemePanel data={data} onChange={setData}/>}
      {tab === "Student roster" && <><BulkStudents data={data} onChange={setData}/><section className="panel">
        <h2>Registered student IDs</h2><p className="muted">Paste one ID per line or separate IDs with commas.</p>
        <label>Student IDs<textarea value={paste} onChange={e => setPaste(e.target.value)} placeholder="PUIT/12345678"/></label>
        <div className="actions"><button className="primary" onClick={addRoster}>Add to roster</button><button onClick={exportRoster}>Export roster CSV</button></div>
        <div className="tablewrap"><table><thead><tr><th>Student ID</th><th>Name (uppercase)</th><th>Class / level</th><th>Department</th><th>Group</th></tr></thead>
          <tbody>{data.roster.map(id => <tr key={id}><td>{id}</td><td><input aria-label={`Name for ${id}`}
            value={data.studentNames?.[id] ?? ""} onChange={e => {
              const names = {...data.studentNames}; const name = e.target.value.toUpperCase();
              if (name.trim()) names[id] = name; else delete names[id];
              setData({...data,studentNames:names});
            }}/></td>{(["level","department"] as const).map(field => <td key={field}>
              <input aria-label={`${field} for ${id}`} value={data.studentDetails?.[id]?.[field] ?? ""}
                onChange={e => setData({...data,studentDetails:{...data.studentDetails,
                  [id]:{level:data.studentDetails?.[id]?.level ?? "",department:data.studentDetails?.[id]?.department ?? "",[field]:e.target.value}}})}/>
            </td>)}<td><select aria-label={`Group for ${id}`} value={data.groups.find(g => g.studentIds.includes(id))?.id ?? ""}
              onChange={e => moveStudent(id,e.target.value)}><option value="">Unassigned</option>
              {data.groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}</select></td></tr>)}</tbody></table></div>
        {!data.roster.length && <p className="muted">No students added yet.</p>}
      </section></>}
      {tab === "Results" && <section className="panel"><div className="panelhead"><h2>Examination results</h2>
        <div className="actions"><a className="previewlink" href={`/api/demo/export?format=xlsx&${exportParams}`}>Export Excel</a>
        <a className="previewlink" href={`/api/demo/export?format=csv&${exportParams}`}>Export CSV</a></div></div>
        <label>Search name or ID<input value={search} onChange={e => setSearch(e.target.value)}/></label>
        <label>Status<select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="all">All statuses</option><option value="active">Active</option><option value="submitted">Submitted</option></select></label>
        <label>Sort<select value={sort} onChange={e => setSort(e.target.value)}>
          <option value="recent">Most recent</option><option value="score">Highest score</option><option value="name">Name</option></select></label>
        <label>Filter by group<select value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="all">All groups</option>{data.groups.map(g => <option key={g.id} value={g.name}>{g.name}</option>)}</select></label>
        <div className="tablewrap"><table><thead><tr><th>Rank</th><th>Student ID</th><th>Name</th><th>Group</th><th>Assessment</th><th>Weighted mark</th><th>Raw score</th><th>Percentage</th><th>Status</th>
          {(data.exam?.questions ?? []).map((q, i) => <th key={q.id}>Q{i+1}</th>)}</tr></thead>
          <tbody>{visibleResults.map(r => <tr key={r.id}>
            <td>{r.ranking ? `#${r.ranking.rank}` : "—"}</td><td><button onClick={() => setDetail(r)}>{r.studentId}</button></td><td>{r.name}</td><td>{r.group}</td>
            <td>{r.result?.assessmentType ?? "—"}</td><td>{r.result ? `${r.result.weightedScore}/${r.result.weight}` : "—"}</td>
            <td>{r.result ? `${r.result.earned}/${r.result.possible}` : "—"}</td><td>{r.result?.percentage ?? "—"}</td><td>{r.status}</td>
            {(data.exam?.questions ?? []).map(q => <td key={q.id}>{displayAnswer(r,q.id)}</td>)}</tr>)}</tbody></table></div>
        {!results.length && <p className="muted">No sittings yet. Submitted results will appear here.</p>}
        {detail && <div className="notice"><button onClick={() => setDetail(null)}>Close</button><h3>{detail.studentId}</h3>
          <p>Started {detail.started} · {detail.reason || detail.status}</p>
          {detail.questions.map((q,i) => <div key={q.id}><p>Q{i+1} · {displayAnswer(detail,q.id) || "Unanswered"} · {detail.result?.marks[q.id] ?? "Pending"} mark(s)</p>
            {detail.result?.marks[q.id] === null && <div className="actions"><input type="number" min="0" max={q.marks}
              value={manualMark[q.id] ?? ""} onChange={e => setManualMark({...manualMark,[q.id]:e.target.value})}/>
              <button onClick={() => void mark(q.id)}>Save mark</button></div>}</div>)}</div>}
      </section>}
    </main>
  </div>;
}
function ScheduleTable({ groups }: { groups: GroupSchedule[] }) {
  return <div className="tablewrap"><table><thead><tr><th>Group</th><th>Start</th><th>End</th><th>Students</th></tr></thead>
    <tbody>{groups.map(g => <tr key={g.id}><td><strong>{g.name}</strong></td><td>{g.start.replace("T", " ")}</td><td>{g.end.replace("T", " ")}</td><td>{g.studentIds.length}</td></tr>)}</tbody>
  </table></div>;
}
