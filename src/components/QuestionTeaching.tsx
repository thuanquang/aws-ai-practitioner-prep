import type { CertificationTrack } from '@/lib/certification/types';
import RichText from './RichText';

/** Explain a missed decision using the exact instruction cited by its editorial record. */
export default function QuestionTeaching({ track, questionId }: { track: CertificationTrack; questionId: string }) {
  const placement = track.placementByQuestionId?.[questionId];
  if (!placement) return null;
  return <div aria-label="Teaching for this question">
    {placement.status === 'corrected' && <p>This question has revised wording or an answer correction. Earlier answers remain attached to the earlier version.</p>}
    <h3>Revisit the reasoning</h3>
    {placement.sections.map(ref => {
      const lesson = track.courseLessonById[ref.lessonId];
      const section = lesson?.tutorial?.sections.find(item => item.id === ref.sectionId);
      return section ? <details key={`${ref.lessonId}/${ref.sectionId}`}>
        <summary>{lesson.title} · {section.title}</summary>
        <RichText>{section.paragraphs.join('\n\n')}</RichText>
      </details> : null;
    })}
    <details><summary>Compare the closest alternatives</summary><RichText>{placement.distractorDistinctions}</RichText></details>
  </div>;
}
