import imported from "./imported.json";
export type QuestionKind = "single" | "multiple" | "ordering" | "matching";
export type QuestionSource = string;
export const questionSources = {
  cloudcertprep: {name:"CloudCertPrep",url:"https://github.com/nastaso/cloudcertprep",license:"MIT"},
  "community-mock": {name:"AWS AI Practitioner Exam Mock",url:"https://github.com/iamirtasam/AWS-AI-Practitioner-Exam-Mock",license:"MIT"},
} as const;
export type ExamQuestion = { id:string; domain:number; prompt:string; options:string[]; correct:number[]; explanation:string; lesson:string; kind:QuestionKind; source:QuestionSource; pairs?:string[]; sourceId?:string; sourceUrl?:string; shuffleOptions?:boolean; rationales?:string[]; difficulty?:string; task?:string; hint?:string; conceptId?:string; retryId?:string; retryFor?:string };
export const questions:ExamQuestion[] = imported as ExamQuestion[];
export const questionById = Object.fromEntries(questions.map(item=>[item.id,item]));
export function isCorrect(question:ExamQuestion, answer:number[] = []) {
  if(answer.length!==question.correct.length) return false;
  if(question.kind==="ordering" || question.kind==="matching") return answer.every((v,i)=>v===question.correct[i]);
  return new Set(answer).size===answer.length && answer.every(v=>question.correct.includes(v));
}
