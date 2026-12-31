import { cProgrammingQuestions } from "@/data/c-programming";
import { getWorkspace } from "@/lib/demo-service";
import { publicQuestions } from "@/lib/exam-domain";
import { Preview } from "./Preview";
export const dynamic = "force-dynamic";
export default async function PreviewPage() {
  const workspace = process.env.PUIT_LOCAL_DEMO === "1" && !process.env.VERCEL ? await getWorkspace() : null;
  const exam = workspace?.exam ?? {title:"C Programming",courseCode:"PUIT",questions:cProgrammingQuestions};
  return <Preview theme={workspace?.theme} exam={{id:"preview",title:exam.title,courseCode:exam.courseCode,questions:publicQuestions(exam.questions)}}/>;
}
