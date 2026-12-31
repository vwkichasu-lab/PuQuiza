"use client";
import type { CSSProperties } from "react";
import { defaultTheme, type QuizTheme } from "@/data/demo-workspace";

export function themeStyle(theme: QuizTheme = defaultTheme): CSSProperties {
  return {"--theme-accent":theme.accent,"--theme-font":theme.font === "serif" ? "Georgia, serif" : theme.font === "mono" ? "Consolas, monospace" : '"Segoe UI", Arial, sans-serif'} as CSSProperties;
}
export function QuizHeader({theme = defaultTheme, title}: {theme?:QuizTheme; title?:string}) {
  return <div className="quizbranding" style={themeStyle(theme)}>
    {theme.banner && <img className="quizbanner" src={theme.banner} alt="School header banner"/>}
    <div className="quizbrandline">{theme.logo ? <img className="schoollogo" src={theme.logo} alt="School logo"/> : <span className="brandmark">P</span>}
      <div><strong>PuQuiza</strong>{title && <small>{title}</small>}</div></div>
  </div>;
}

