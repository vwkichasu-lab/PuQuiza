export const assessmentTypes = ["IA","Exam","Quiz 1","Quiz 2","Quiz"] as const;
export type AssessmentType = typeof assessmentTypes[number];
export const assessmentWeight = (type: AssessmentType) => type === "IA" ? 40 : type === "Exam" ? 60 : 20;
export const isAssessmentType = (value: unknown): value is AssessmentType =>
  typeof value === "string" && (assessmentTypes as readonly string[]).includes(value);

export function weightedResult<T extends {earned:number; possible:number}>(result:T, type:AssessmentType) {
  const weight = assessmentWeight(type);
  return {...result,assessmentType:type,weight,weightedScore:result.possible
    ? Math.round(result.earned/result.possible*weight*100)/100 : 0};
}
export type WeightedFields = {assessmentType:AssessmentType; weight:number; weightedScore:number};
type RankInput = {id:string; assessmentTitle:string; courseCode:string; status:string;
  result:({pending:number} & WeightedFields) | null};
export function rankAssessments<T extends RankInput>(rows:T[]) {
  const groups = new Map<string,T[]>();
  const key = (row:T) => JSON.stringify([row.courseCode,row.assessmentTitle,row.result?.assessmentType]);
  for (const row of rows) {
    if (row.status !== "submitted" || !row.result || row.result.pending) continue;
    const k=key(row), group=groups.get(k) ?? [];
    group.push(row); groups.set(k,group);
  }
  const ranks = new Map<string,{rank:number; rankedCount:number}>();
  for (const group of groups.values()) {
    const sorted = [...group].sort((a,b) => b.result!.weightedScore-a.result!.weightedScore);
    let rank=0, previous:number | undefined;
    sorted.forEach((row,i) => {
      const score=row.result!.weightedScore;
      if (score !== previous) rank=i+1;
      ranks.set(row.id,{rank,rankedCount:sorted.length}); previous=score;
    });
  }
  return rows.map(row => ({...row,ranking:ranks.get(row.id) ?? null}));
}

