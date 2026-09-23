import imported from "./imported.json";
import original from "./original-questions.json";
import community from "./community-questions.json";
import type { ExamQuestion } from "../questions";

export const questionSources = {
  "saa-original": { name: "Original · AWS-documented scenarios", url: "https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/solutions-architect-associate-03.html", license: "Original practice", licenseUrl: "/certification/saa-source-notices.json" },
  "saa-cloudcertprep": { name: "CloudCertPrep · reviewed SAA starter", url: "https://github.com/nastaso/cloudcertprep", license: "MIT", licenseUrl: "/certification/cloudcertprep-LICENSE.txt" },
  "saa-community-guide": { name: "Community SAA study guide · practice", url: "https://github.com/ChathurangaVKD/AWS-Certified-Solutions-Architect-Associate-SAA-C03", license: "MIT", licenseUrl: "/certification/saa-community-guide-LICENSE.txt" },
} as const;
export const questions: ExamQuestion[] = [...original, ...imported, ...community] as ExamQuestion[];
export const questionById: Record<string, ExamQuestion> = Object.fromEntries(questions.map(question => [question.id, question]));
