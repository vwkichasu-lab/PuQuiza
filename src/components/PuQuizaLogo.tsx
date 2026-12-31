export function PuQuizaLogo({compact=false}:{compact?:boolean}) {
  return <span className={compact ? "pqbrand compact" : "pqbrand"}>
    <svg className="pqmark" viewBox="0 0 40 40" role="img" aria-label="PuQuiza logo">
      <rect x="1" y="1" width="38" height="38" rx="12" fill="currentColor"/>
      <path d="M12 8.5h11l5 5V31a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2V10.5a2 2 0 0 1 2-2Z" fill="white"/>
      <path d="M22.5 9v5h5" fill="none" stroke="#171717" strokeWidth="1.5"/>
      <path d="m13 19 1.6 1.6 3-3.2 M20 19h5 M13 25l1.6 1.6 3-3.2 M20 25h5" fill="none" stroke="#171717" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7"/>
    </svg>
    <span className="pqbrandtext"><strong>PuQuiza</strong>{!compact && <small>Quiz workspace</small>}</span>
  </span>;
}
