import type { GroupSchedule, KeyedQuestion } from "../types/quiz";
import type { AssessmentType } from "../lib/assessment";
export interface ExamDefinition { title: string; courseCode: string; questions: KeyedQuestion[]; assessmentType?: AssessmentType }
export interface QuizSettings {
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  showImmediateResults: boolean;
}
export interface QuizTheme {
  accent: string;
  logo?: string;
  banner?: string;
  font: "system" | "serif" | "mono";
}
export const defaultSettings: QuizSettings = {shuffleQuestions:false,shuffleOptions:false,showImmediateResults:true};
export const defaultTheme: QuizTheme = {accent:"#171717",font:"system"};
export interface Workspace { groups: GroupSchedule[]; roster: string[]; exam?: ExamDefinition;
  timeZone?: string; studentNames?: Record<string, string>;
  studentDetails?: Record<string, {level: string; department: string}>;
  questionBank?: KeyedQuestion[]; settings?: QuizSettings; theme?: QuizTheme;
  published?: {exam: ExamDefinition; settings: QuizSettings; theme: QuizTheme; at: string; revision: number};
  schemaVersion?: number;
}
export const initialWorkspace: Workspace = {
  groups: [
    {id:"a",name:"Group A",start:"2027-01-01T09:00",end:"2027-01-01T09:20",studentIds:[]},
    {id:"b",name:"Group B",start:"2027-01-01T09:25",end:"2027-01-01T09:45",studentIds:[]},
    {id:"c",name:"Group C",start:"2027-01-01T09:50",end:"2027-01-01T10:10",studentIds:[]}
  ],
  roster: [], timeZone: "UTC", studentNames: {}
};
