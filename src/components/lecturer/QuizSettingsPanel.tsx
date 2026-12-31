"use client";
import { useState } from "react";
import { defaultTheme, defaultSettings, type Workspace, type QuizTheme } from "@/data/demo-workspace";
import { QuizHeader } from "@/components/QuizHeader";

export function QuizSettingsPanel({data,onChange}: {data:Workspace; onChange:(data:Workspace)=>void}) {
  const settings = {...defaultSettings,...data.settings};
  return <section className="panel"><h2>Quiz settings</h2><p className="muted">Changes take effect when you publish or republish.</p>
    {([
      ["shuffleQuestions","Shuffle question order","Give each student a different question order."],
      ["shuffleOptions","Shuffle answer options","Reorder choices for each sitting."],
      ["showImmediateResults","Show results after submission","Turn off to keep scores hidden from students."]
    ] as const).map(([key,label,description]) => <label className="settingrow" key={key}>
      <span><strong>{label}</strong><small>{description}</small></span>
      <input type="checkbox" checked={settings[key]} onChange={e => onChange({...data,settings:{...settings,[key]:e.target.checked}})}/>
    </label>)}
  </section>;
}
export function ThemePanel({data,onChange}: {data:Workspace; onChange:(data:Workspace)=>void}) {
  const theme = {...defaultTheme,...data.theme};
  const [message,setMessage] = useState("");
  function update(patch: Partial<QuizTheme>) {onChange({...data,theme:{...theme,...patch}});}
  function load(file: File | undefined, field: "logo" | "banner") {
    if (!file) return;
    if (!["image/png","image/jpeg","image/webp"].includes(file.type) || file.size > 1500000) {
      setMessage("Choose a PNG, JPEG or WebP image up to 1.5 MB."); return;
    }
    const reader = new FileReader();
    reader.onload = () => {update({[field]:String(reader.result)});setMessage("Image added.");};
    reader.onerror = () => setMessage("Could not read the image.");
    reader.readAsDataURL(file);
  }
  return <section className="panel"><h2>Customize theme</h2><p className="muted">Set a school logo, header banner, accent and text style.</p>
    <QuizHeader theme={theme} title={data.exam?.title ?? "Quiz preview"}/>
    <div className="builderdetails">
      <label>Accent color<input type="color" value={theme.accent} onChange={e => update({accent:e.target.value})}/></label>
      <label>Text style<select value={theme.font} onChange={e => update({font:e.target.value as QuizTheme["font"]})}>
        <option value="system">System sans serif</option><option value="serif">Serif</option><option value="mono">Monospace</option>
      </select></label>
    </div>
    <label>School logo<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e => load(e.target.files?.[0],"logo")}/></label>
    {theme.logo && <button onClick={() => update({logo:undefined})}>Remove logo</button>}
    <label>Header banner<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e => load(e.target.files?.[0],"banner")}/></label>
    {theme.banner && <button onClick={() => update({banner:undefined})}>Remove banner</button>}
    <div className="actions"><button onClick={() => onChange({...data,theme:{...defaultTheme}})}>Reset theme</button></div>
    {message && <p className="notice" role="status">{message}</p>}
  </section>;
}

