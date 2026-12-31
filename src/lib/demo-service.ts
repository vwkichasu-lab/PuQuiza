import { randomUUID } from "node:crypto";
import { cProgrammingQuestions } from "../data/c-programming";
import { initialWorkspace, defaultSettings, defaultTheme, type Workspace } from "../data/demo-workspace";
import type { AnswerValue, KeyedQuestion } from "../types/quiz";
import { getDatabase } from "./database";
import { gradeQuestions, isStudentId, publicQuestions, windowState, zonedInstant } from "./exam-domain";
import { isAssessmentType, weightedResult, rankAssessments, type AssessmentType, type WeightedFields } from "./assessment";

const examId = "c-programming-sample";
type Row = Record<string, unknown>;
function parse<T>(value: unknown): T { return JSON.parse(String(value)) as T; }

export function validateWorkspace(data: Workspace) {
  if (!data || !Array.isArray(data.groups) || !Array.isArray(data.roster)) throw new Error("Invalid workspace.");
  if (data.roster.some(id => typeof id !== "string" || !isStudentId(id)) ||
      new Set(data.roster).size !== data.roster.length) throw new Error("Invalid or duplicate student IDs.");
  const assigned = new Set<string>();
  for (const g of data.groups) {
    if (!g.id || !g.name || !Array.isArray(g.studentIds) || windowState(g, Date.now(), data.timeZone ?? "UTC") === "invalid")
      throw new Error("Each group needs a name and a valid time window.");
    for (const id of g.studentIds) {
      if (!data.roster.includes(id) || assigned.has(id)) throw new Error("Invalid or duplicate group assignment.");
      assigned.add(id);
    }
  }
  if (data.exam) {
    const {title, courseCode, questions} = data.exam;
    if (!title.trim() || !courseCode.trim() ||
        new Set(questions.map(q => q.id)).size !== questions.length)
      throw new Error("The exam needs a title, course code and unique questions.");
    for (const q of questions) {
      if (!q.text.trim() || !Number.isFinite(q.marks) || q.marks <= 0 ||
          (q.type !== "essay" && !q.correctAnswers.length))
        throw new Error("Each question needs text, positive marks and an answer key where applicable.");
    }
  }
  for (const [id, name] of Object.entries(data.studentNames ?? {}))
    if (!data.roster.includes(id) || !name.trim() || name !== name.toUpperCase()) throw new Error("Student names must be uppercase.");
}
export async function getWorkspace(): Promise<Workspace> {
  const db = await getDatabase();
  const rows = await db.query("SELECT payload FROM portal_workspace WHERE id = $1", ["demo"]);
  const data = rows.length ? parse<Workspace>(rows[0].payload) : initialWorkspace;
  const isLegacyBankDraft = !!data.exam && data.exam.title === "C Programming" &&
    data.exam.questions.length === cProgrammingQuestions.length &&
    data.exam.questions.every((q,i) => q.id === cProgrammingQuestions[i].id && q.text === cProgrammingQuestions[i].text);
  if (data.schemaVersion === 3) return data;
  if (data.schemaVersion === 2) {
    if (!data.published && isLegacyBankDraft) {
      const bank = new Map((data.questionBank ?? []).map(q => [q.id,q]));
      for (const q of data.exam!.questions) bank.set(q.id,q);
      return {...data,schemaVersion:3,questionBank:[...bank.values()],exam:{...data.exam!,title:"Untitled quiz",questions:[]}};
    }
    return {...data,schemaVersion:3};
  }
  const stock = {title:"C Programming",courseCode:"PUIT",questions:cProgrammingQuestions};
  const legacy = data.exam;
  const unchanged = !legacy || isLegacyBankDraft || JSON.stringify(legacy) === JSON.stringify(stock);
  const bank = new Map(cProgrammingQuestions.map(q => [q.id,q]));
  for (const q of legacy?.questions ?? []) bank.set(q.id,q);
  return {...data,schemaVersion:3,questionBank:[...bank.values()],settings:defaultSettings,theme:defaultTheme,
    exam:unchanged ? {title:"Untitled quiz",courseCode:"PUIT",questions:[]} : legacy};
}
export async function saveWorkspace(data: Workspace) {
  validateWorkspace(data);
  const db = await getDatabase();
  await db.query("INSERT INTO portal_workspace (id,payload) VALUES ($1,$2) ON CONFLICT (id) DO UPDATE SET payload=excluded.payload",
    ["demo", JSON.stringify(data)]);
  return data;
}
export async function publishWorkspace(data: Workspace) {
  validateWorkspace(data);
  if (!data.exam?.questions.length) throw new Error("Add at least one question before publishing.");
  const next: Workspace = {...data,published:{exam:structuredClone(data.exam),
    settings:{...defaultSettings,...data.settings},theme:{...defaultTheme,...data.theme},
    at:new Date().toISOString(),revision:(data.published?.revision ?? 0)+1}};
  return saveWorkspace(next);
}
function shuffled<T>(items: T[]): T[] {
  const result = [...items];
  for (let i=result.length-1;i>0;i--) {
    const j = Math.floor(Math.random()*(i+1));
    [result[i],result[j]] = [result[j],result[i]];
  }
  return result;
}
export async function startSitting(studentId: string, name: string) {
  const workspace = await getWorkspace();
  const group = workspace.groups.find(g => g.studentIds.includes(studentId));
  if (!isStudentId(studentId) || !workspace.roster.includes(studentId) || !group)
    throw new Error("This ID is not assigned to a group.");
  if (!name.trim() || name !== name.toUpperCase() || workspace.studentNames?.[studentId] && workspace.studentNames[studentId] !== name)
    throw new Error("Enter the registered uppercase student name.");
  const now = Date.now();
  if (windowState(group, now, workspace.timeZone ?? "UTC") !== "open") throw new Error("Your group is outside its scheduled window.");
  const db = await getDatabase(), id = randomUUID();
  const deadline = new Date(zonedInstant(group.end, workspace.timeZone ?? "UTC")).toISOString();
  if (!workspace.published) throw new Error("This quiz has not been published.");
  const {exam,settings,theme} = workspace.published;
  const questions = (settings.shuffleQuestions ? shuffled(exam.questions) : [...exam.questions]).map(q =>
    settings.shuffleOptions && q.options && q.type !== "ordering" ? {...q,options:shuffled(q.options)} : q);
  const rows = await db.query(`INSERT INTO exam_attempts
    (id,exam_id,student_id,group_name,started_at,deadline,exam_title,course_code,student_name,status,question_snapshot)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'active',$10) ON CONFLICT (exam_id,student_id) DO NOTHING RETURNING id`,
    [id, examId, studentId, group.name, new Date(now).toISOString(), deadline, exam.title, exam.courseCode, name, JSON.stringify(questions)]);
  if (!rows.length) throw new Error("This student has already started an attempt.");
  await db.query("INSERT INTO exam_attempt_details (attempt_id,assessment_type) VALUES ($1,$2)",
    [id,isAssessmentType(exam.assessmentType) ? exam.assessmentType : "Quiz"]);
  return {id, studentId, name, details:workspace.studentDetails?.[studentId] ?? null,
    group: group.name, deadline, title: exam.title, courseCode: exam.courseCode,
    theme, questions: publicQuestions(questions)};
}
async function attempt(id: string): Promise<Row> {
  const db = await getDatabase();
  const rows = await db.query("SELECT * FROM exam_attempts WHERE id = $1", [id]);
  if (!rows.length) throw new Error("Attempt not found.");
  return rows[0];
}
async function attemptAssessment(id: string): Promise<AssessmentType> {
  const db = await getDatabase();
  const rows = await db.query("SELECT assessment_type FROM exam_attempt_details WHERE attempt_id=$1", [id]);
  return isAssessmentType(rows[0]?.assessment_type) ? rows[0].assessment_type : "Quiz";
}
type Grade = ReturnType<typeof gradeQuestions>;
function normalizeGrade(value: unknown, type: AssessmentType): Grade & WeightedFields {
  return weightedResult(parse<Grade>(value), type);
}
async function submittedView(id: string) {
  const a = await attempt(id);
  const db = await getDatabase();
  const peers = await db.query(`SELECT a.id,a.result,a.status,d.assessment_type FROM exam_attempts a
    LEFT JOIN exam_attempt_details d ON d.attempt_id=a.id
    WHERE a.exam_title=$1 AND a.course_code=$2 AND a.status='submitted'`, [a.exam_title,a.course_code]);
  const ranked = rankAssessments(peers.map(p => ({
    id:String(p.id),assessmentTitle:String(a.exam_title),courseCode:String(a.course_code),status:String(p.status),
    result:p.result ? normalizeGrade(p.result,isAssessmentType(p.assessment_type) ? p.assessment_type : "Quiz") : null
  })));
  const row = ranked.find(r => r.id === id);
  const workspace = await getWorkspace();
  const show = workspace.published?.settings.showImmediateResults;
  return {result:show ? row?.result ?? null : null, ranking:show ? row?.ranking ?? null : null,
    name:String(a.student_name),studentId:String(a.student_id),group:String(a.group_name),title:String(a.exam_title),
    theme:workspace.published?.theme ?? defaultTheme};
}
export async function resumeSitting(id: string) {
  const a = await attempt(id);
  if (a.status !== "active" || Date.now() >= Date.parse(String(a.deadline))) {
    await finalize(id, "deadline");
    return {status: "submitted" as const,...await submittedView(id)};
  }
  const db = await getDatabase();
  const rows = await db.query("SELECT question_id,value FROM exam_answers WHERE attempt_id = $1", [id]);
  const answers = Object.fromEntries(rows.map(r => [String(r.question_id), parse<AnswerValue>(r.value)]));
  const workspace = await getWorkspace();
  return {status: "active" as const, id, studentId: String(a.student_id), name: String(a.student_name), group: String(a.group_name),
    details:workspace.studentDetails?.[String(a.student_id)] ?? null,
    title: String(a.exam_title), courseCode: String(a.course_code),
    deadline: String(a.deadline), theme:workspace.published?.theme ?? defaultTheme,
    questions: publicQuestions(parse<KeyedQuestion[]>(a.question_snapshot)), answers};
}
export async function submitSitting(id: string) {
  await finalize(id,"submitted");
  return {submitted:true,...await submittedView(id)};
}
export async function markAnswer(id: string, questionId: string, mark: number) {
  const a = await attempt(id);
  if (a.status !== "submitted") throw new Error("Submit the attempt before marking.");
  const questions = parse<KeyedQuestion[]>(a.question_snapshot);
  const q = questions.find(x => x.id === questionId);
  if (!q || (q.type !== "essay" && !(q.type === "short-answer" && !q.correctAnswers.length)) ||
      !Number.isFinite(mark) || mark < 0 || mark > q.marks) throw new Error("Invalid manual mark.");
  const manual = a.manual_marks ? parse<Record<string, number>>(a.manual_marks) : {};
  manual[questionId] = mark;
  const db = await getDatabase();
  const rows = await db.query("SELECT question_id,value FROM exam_answers WHERE attempt_id=$1", [id]);
  const answers = Object.fromEntries(rows.map(r => [String(r.question_id), parse<AnswerValue>(r.value)]));
  const result = weightedResult(gradeQuestions(questions, answers, manual), await attemptAssessment(id));
  await db.query("UPDATE exam_attempts SET manual_marks=$1,result=$2 WHERE id=$3", [JSON.stringify(manual), JSON.stringify(result), id]);
  return result;
}
export async function saveAnswer(id: string, questionId: string, value: AnswerValue) {
  const a = await attempt(id);
  if (a.status !== "active" || Date.now() >= Date.parse(String(a.deadline))) {
    await finalize(id, "deadline");
    throw new Error("This attempt has ended.");
  }
  const qs = parse<KeyedQuestion[]>(a.question_snapshot);
  const q = qs.find(x => x.id === questionId);
  if (!q || !(typeof value === "string" || Array.isArray(value) && value.every(v => typeof v === "string")))
    throw new Error("Invalid answer.");
  if (q.options && (Array.isArray(value) ? value : [value]).some(v => !q.options!.some(o => o.id === v)))
    throw new Error("Invalid option.");
  const db = await getDatabase();
  await db.query(`INSERT INTO exam_answers (attempt_id,question_id,value) VALUES ($1,$2,$3)
    ON CONFLICT (attempt_id,question_id) DO UPDATE SET value=excluded.value`, [id, questionId, JSON.stringify(value)]);
}
export async function finalize(id: string, reason: string) {
  const a = await attempt(id);
  if (a.status !== "active") return normalizeGrade(a.result, await attemptAssessment(id));
  const db = await getDatabase();
  const rows = await db.query("SELECT question_id,value FROM exam_answers WHERE attempt_id = $1", [id]);
  const answers = Object.fromEntries(rows.map(r => [String(r.question_id), parse<AnswerValue>(r.value)]));
  const result = weightedResult(gradeQuestions(parse<KeyedQuestion[]>(a.question_snapshot), answers), await attemptAssessment(id));
  const now = new Date().toISOString();
  await db.query("UPDATE exam_attempts SET status='submitted',submitted_at=$1,reason=$2,result=$3 WHERE id=$4 AND status='active'",
    [now, reason, JSON.stringify(result), id]);
  return result;
}
export async function listResults() {
  const db = await getDatabase();
  const expired = await db.query("SELECT id FROM exam_attempts WHERE status='active' AND deadline <= $1", [new Date().toISOString()]);
  for (const row of expired) await finalize(String(row.id), "deadline");
  const rows = await db.query("SELECT * FROM exam_attempts ORDER BY started_at DESC");
  const answers = await db.query("SELECT attempt_id,question_id,value FROM exam_answers");
  const answersByAttempt = new Map<string,typeof answers>();
  for (const answer of answers) {
    const key = String(answer.attempt_id);
    const list = answersByAttempt.get(key) ?? [];
    list.push(answer); answersByAttempt.set(key,list);
  }
  const details = await db.query("SELECT attempt_id,assessment_type FROM exam_attempt_details");
  const types = new Map(details.map(d => [String(d.attempt_id),d.assessment_type]));
  return rankAssessments(rows.map(a => ({
    id: String(a.id), studentId: String(a.student_id), name: String(a.student_name), group: String(a.group_name),
    assessmentTitle:String(a.exam_title),courseCode:String(a.course_code),
    questions: publicQuestions(parse<KeyedQuestion[]>(a.question_snapshot)),
    started: String(a.started_at), submitted: a.submitted_at ? String(a.submitted_at) : null,
    status: String(a.status), reason: a.reason ? String(a.reason) : "",
    result: a.result ? normalizeGrade(a.result, isAssessmentType(types.get(String(a.id))) ? types.get(String(a.id)) as AssessmentType : "Quiz") : null,
    answers: Object.fromEntries((answersByAttempt.get(String(a.id)) ?? [])
      .map(v => [String(v.question_id), parse<AnswerValue>(v.value)]))
  })));
}
