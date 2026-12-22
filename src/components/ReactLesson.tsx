"use client";
import InterviewLessonView from "./InterviewLessonView";
import { reactLessons } from "@/lib/react/lessons";

/** One in-app lesson. It has its own file so that the page downloads the lesson texts and their viewer only when one is opened. */
export default function ReactLesson({ lessonId }: { lessonId: string }) {
  return <InterviewLessonView lesson={reactLessons[lessonId]} />;
}
