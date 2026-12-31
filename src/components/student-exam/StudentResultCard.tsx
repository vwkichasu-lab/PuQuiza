import { QuizHeader } from "@/components/QuizHeader";
import type { QuizTheme } from "@/data/demo-workspace";
import type { WeightedFields } from "@/lib/assessment";

export type StudentResult = {earned:number; possible:number; percentage:number; pending:number} & WeightedFields;
export type StudentRank = {rank:number; rankedCount:number};
export type ResultProfile = {name?:string; studentId?:string; group?:string; title?:string; theme?:QuizTheme};

export function StudentResultCard({profile,result,ranking}:{
  profile:ResultProfile; result:StudentResult | null; ranking:StudentRank | null
}) {
  const medal = ranking?.rank === 1 ? "🏆" : ranking?.rank === 2 ? "🥈" : ranking?.rank === 3 ? "🥉" : "🌸";
  return <main className="resultpage">
    <QuizHeader theme={profile.theme} title={profile.title}/>
    <section className="resultcard">
      <div className="flowerconfetti" aria-hidden="true"><span>✿</span><span>❀</span><span>✿</span><span>❀</span></div>
      <div className="resultmedal" aria-hidden="true">{medal}</div>
      <p className="resulteyebrow">Submission complete</p>
      <h1>{ranking?.rank === 1 ? "Congratulations, top performer!" : "Well done!"}</h1>
      <p className="resultintro">{result ? "Your assessment result is ready below." : "Your answers have been submitted. Your examiner will share your result when it is published."}</p>
      <div className="resultidentity">
        {profile.name && <strong>{profile.name}</strong>}
        {profile.studentId && <span>{profile.studentId}</span>}
        {profile.group && <span>{profile.group}</span>}
      </div>
      {result && <>
        <div className="resultmetrics">
          <div><small>Weighted mark</small><strong>{result.weightedScore} / {result.weight}</strong></div>
          <div><small>Raw score</small><strong>{result.earned} / {result.possible}</strong></div>
          <div><small>Percentage</small><strong>{result.percentage}%</strong></div>
          <div><small>Rank</small><strong>{ranking ? `#${ranking.rank} of ${ranking.rankedCount}` : "Pending"}</strong></div>
        </div>
        <p className="muted">{result.assessmentType} · {result.weight}% weighting</p>
        {result.pending > 0 && <p className="notice">{result.pending} question(s) await manual marking. Your final rank may change.</p>}
        {ranking && <p className="muted">Rank reflects submitted, fully marked results so far.</p>}
      </>}
    </section>
  </main>;
}
