"use client";
import { useEffect, useRef, useState } from "react";
import { ExamBuilder } from "@/components/lecturer/ExamBuilder";
import { QuizSettingsPanel, ThemePanel } from "@/components/lecturer/QuizSettingsPanel";
import { defaultSettings, defaultTheme, type Workspace } from "@/data/demo-workspace";
import { isAssessmentType } from "@/lib/assessment";
import { AuthorPreview } from "@/components/AuthorPreview";
import { cProgrammingQuestions } from "@/data/c-programming";
import { PuQuizaLogo } from "@/components/PuQuizaLogo";

const storageKey = "puquiza-author-draft-v1";
const fresh = (): Workspace => ({
  groups:[], roster:[], questionBank:cProgrammingQuestions.map(question => structuredClone(question)),
  settings:{...defaultSettings}, theme:{...defaultTheme},
  exam:{title:"Untitled quiz",courseCode:"",assessmentType:"Quiz",questions:[]}
});
function readDraft(value: unknown): Workspace {
  if (!value || typeof value !== "object") throw new Error("Choose a PuQuiza draft file.");
  const d = value as Partial<Workspace>;
  if (!d.exam || typeof d.exam.title !== "string" || typeof d.exam.courseCode !== "string" ||
      !Array.isArray(d.exam.questions) || !Array.isArray(d.questionBank))
    throw new Error("This file does not contain a valid quiz draft.");
  const validQuestion = (q: unknown) => {
    if (!q || typeof q !== "object") return false;
    const item = q as Record<string,unknown>;
    return typeof item.id === "string" && typeof item.text === "string" &&
      typeof item.type === "string" && ["multiple-choice","multiple-select","true-false","fill-blank",
        "short-answer","essay","numeric","ordering"].includes(item.type) &&
      typeof item.marks === "number" && Number.isFinite(item.marks) && item.marks > 0 &&
      Array.isArray(item.correctAnswers) && item.correctAnswers.every(a => typeof a === "string") &&
      (item.options === undefined || Array.isArray(item.options) && item.options.every(o =>
        o && typeof o.id === "string" && typeof o.text === "string"));
  };
  if (![...d.exam.questions,...d.questionBank].every(validQuestion) ||
      new Set(d.exam.questions.map(q => q.id)).size !== d.exam.questions.length)
    throw new Error("The draft contains invalid or duplicate questions.");
  const settings = d.settings;
  const theme = d.theme;
  return {...fresh(),exam:{title:d.exam.title,courseCode:d.exam.courseCode,
    assessmentType:isAssessmentType(d.exam.assessmentType) ? d.exam.assessmentType : "Quiz",
    questions:d.exam.questions},questionBank:d.questionBank,
    settings:{shuffleQuestions:settings?.shuffleQuestions === true,shuffleOptions:settings?.shuffleOptions === true,
      showImmediateResults:settings?.showImmediateResults !== false},
    theme:{accent:typeof theme?.accent === "string" && /^#[0-9a-f]{6}$/i.test(theme.accent) ? theme.accent : defaultTheme.accent,
      font:theme?.font === "serif" || theme?.font === "mono" ? theme.font : "system",
      logo:typeof theme?.logo === "string" && theme.logo.startsWith("data:image/") ? theme.logo : undefined,
      banner:typeof theme?.banner === "string" && theme.banner.startsWith("data:image/") ? theme.banner : undefined}};
}
function draftContent(data: Workspace) {
  return {exam:data.exam,questionBank:data.questionBank ?? [],settings:data.settings,theme:data.theme};
}
export function HostedWorkspace() {
  const [data,setData] = useState<Workspace>(fresh);
  const [ready,setReady] = useState(false);
  const [tab,setTab] = useState<"Questions"|"Settings"|"Theme"|"Preview">("Questions");
  const [menuOpen,setMenuOpen] = useState(false);
  const [notice,setNotice] = useState("");
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) setData(readDraft(JSON.parse(saved)));
    } catch {setNotice("The saved draft could not be opened. You can import an exported draft.");}
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {localStorage.setItem(storageKey,JSON.stringify(draftContent(data)));}
    catch {setNotice("Browser storage is full or unavailable. Export your draft to keep a copy.");}
  }, [data,ready]);
  function exportDraft() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(draftContent(data),null,2)],{type:"application/json"}));
    const a = document.createElement("a");
    a.href=url; a.download="puquiza-draft.json"; a.click(); URL.revokeObjectURL(url);
  }
  async function importDraft(file?: File) {
    if (!file) return;
    try {
      const imported = readDraft(JSON.parse(await file.text()));
      if (!window.confirm("Replace the current browser draft with this file?")) return;
      setData(imported);setNotice("Draft imported.");setTab("Questions");
    } catch (e) {setNotice(e instanceof Error ? e.message : "Could not open the draft.");}
    finally {if (input.current) input.current.value="";}
  }
  const sections = [
    {name:"Questions" as const, icon:"M7 5h13M7 10h13M7 15h8M4 5h.01M4 10h.01M4 15h.01"},
    {name:"Settings" as const, icon:"M4 6h16M4 12h16M4 18h16M8 4v4M15 10v4M10 16v4"},
    {name:"Theme" as const, icon:"M12 3a9 9 0 1 0 0 18h2a2 2 0 0 0 1-4 2 2 0 0 1 2-3h2a2 2 0 0 0 2-2 9 9 0 0 0-9-9zM8 9h.01M12 7h.01M16 9h.01"},
    {name:"Preview" as const, icon:"M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6zM9 12a3 3 0 1 0 6 0 3 3 0 0 0-6 0z"}
  ];
  return <main className="hostedworkspace" onKeyDown={e => {if (e.key === "Escape") setMenuOpen(false);}}>
    <header className="pqtopbar">
      <div className="pqidentities">
        <img className="pqschoolmark" src="/brand/pentecost-university-logo.jpg" alt="Pentecost University"/>
        <span className="pqidentitydivider" aria-hidden="true"/>
        <PuQuizaLogo compact/>
      </div>
      <span className="badge pqdraftbadge">Draft on this device</span>
      <button className="pqhamburger" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={menuOpen} aria-controls="pq-workspace-nav" onClick={() => setMenuOpen(open => !open)}>
        <span/><span/><span/>
      </button>
    </header>
    {menuOpen && <button className="pqmenu-scrim" aria-label="Close navigation menu" onClick={() => setMenuOpen(false)}/>}
    <div className="pqworkspace-layout">
      <aside id="pq-workspace-nav" className={menuOpen ? "pqsidebar open" : "pqsidebar"}>
        <p className="pqsidebar-label">Workspace</p>
        <nav aria-label="Quiz workspace sections">
          {sections.map(section => <button key={section.name}
            className={tab === section.name ? "pqsideitem active" : "pqsideitem"}
            aria-current={tab === section.name ? "page" : undefined}
            onClick={() => {setTab(section.name);setMenuOpen(false);}}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
              strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={section.icon}/></svg>
            <span>{section.name}</span>
          </button>)}
        </nav>
        <div className="pqsidebar-foot"><span className="pqsavedot" aria-hidden="true"/>
          <span><strong>Draft saved locally</strong><small>Only in this browser</small></span>
        </div>
      </aside>
      <section className="pqmain">
        <div className="pqactionbar"><div><h1>{tab === "Questions" ? "Quiz workspace" : tab}</h1>
          <p className="muted">Create, customize and preview your assessment.</p></div>
          <div className="actions">
            <button className="primary" onClick={exportDraft}>Export draft</button>
            <button onClick={() => input.current?.click()}>Import draft</button>
            <input ref={input} type="file" accept=".json,application/json" hidden
              onChange={e => void importDraft(e.target.files?.[0])}/>
          </div>
        </div>
        {notice && <p className="notice" role="status">{notice}</p>}
        {tab === "Questions" && data.exam && <ExamBuilder exam={data.exam} bank={data.questionBank ?? []}
          onChange={(exam,bank) => setData(prev => ({...prev,exam,questionBank:bank ?? prev.questionBank}))}/>}
        {tab === "Settings" && <QuizSettingsPanel data={data} onChange={setData}/>}
        {tab === "Theme" && <ThemePanel data={data} onChange={setData}/>}
        {tab === "Preview" && data.exam && <AuthorPreview exam={data.exam} theme={data.theme}/>}
      </section>
    </div>
  </main>;
}
