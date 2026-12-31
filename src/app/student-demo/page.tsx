import { sampleQuestions } from "@/data/student-sample";
import { publicQuestions } from "@/lib/exam-domain";
import { StudentDemo } from "./StudentDemo";

export default function StudentDemoPage() {
  return <StudentDemo questions={publicQuestions(sampleQuestions)}/>;
}

