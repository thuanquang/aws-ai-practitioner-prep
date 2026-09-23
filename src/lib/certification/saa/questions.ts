import imported from "./imported.json";
import original from "./original-questions.json";
import community from "./community-questions.json";
import certsafari from "./certsafari-questions.json";
import type { ExamQuestion } from "../questions";

export const questionSources = {
  "saa-original": { name: "Original · AWS-documented scenarios", url: "https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/solutions-architect-associate-03.html", license: "Original practice", licenseUrl: "/certification/saa-source-notices.json" },
  "saa-cloudcertprep": { name: "CloudCertPrep · reviewed SAA starter", url: "https://github.com/nastaso/cloudcertprep", license: "MIT", licenseUrl: "/certification/cloudcertprep-LICENSE.txt" },
  "saa-community-guide": { name: "Community SAA study guide · practice", url: "https://github.com/ChathurangaVKD/AWS-Certified-Solutions-Architect-Associate-SAA-C03", license: "MIT", licenseUrl: "/certification/saa-community-guide-LICENSE.txt" },
  "saa-certsafari": { name: "CertSafari · SAA-C03 practice", url: "https://www.certsafari.com/aws/solutions-architect-associate", license: "Owner permission reported by user", licenseUrl: "/certification/saa-source-notices.json" },
} as const;
export const questions: ExamQuestion[] = [...original, ...imported, ...community, ...certsafari] as ExamQuestion[];
export const questionById: Record<string, ExamQuestion> = Object.fromEntries(questions.map(question => [question.id, question]));
