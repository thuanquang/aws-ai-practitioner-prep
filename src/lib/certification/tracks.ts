import * as aifContent from './content';
import * as aifCourse from './course';
import * as aifQuestions from './questions';
import * as saaContent from './saa/content';
import * as saaCourse from './saa/course';
import * as saaQuestions from './saa/questions';
import { createCertificationState } from './state';
import type { CertificationId, CertificationTrack } from './types';

export const tracks: Record<CertificationId, CertificationTrack> = {
  aif: {
    ...aifContent, ...aifQuestions, ...aifCourse,
    id: 'aif', code: 'AIF-C01', title: 'AWS Certified AI Practitioner', shortTitle: 'AI Practitioner',
    path: '/certification', minutes: 90, checked: aifContent.CHECKED,
    notice: 'CloudCertPrep: 419 questions. AWS AI Practitioner Exam Mock: 528 questions. Original wording and answer keys retained; not independently certified by AWS.',
    noticesUrl: '/certification/source-notices.json',
    courseVideo: aifCourse.COURSE_VIDEO, courseVideoMinutes: aifCourse.COURSE_VIDEO_MINUTES,
    state: createCertificationState(aifQuestions.questions, aifContent.domains, aifContent.roadmap.length),
  },
  saa: {
    ...saaContent, ...saaQuestions, ...saaCourse,
    id: 'saa', code: 'SAA-C03', title: 'AWS Certified Solutions Architect – Associate', shortTitle: 'Solutions Architect',
    path: '/certification/saa', minutes: 130, checked: saaContent.CHECKED,
    notice: 'Original architecture scenarios plus attributed MIT-licensed CloudCertPrep and community study-guide practice. Community answers may contain errors or outdated details; check doubtful items against AWS documentation. These are not official AWS exam items. See the source record for counts and review notes.',
    noticesUrl: '/certification/saa-source-notices.json',
    courseVideo: saaCourse.COURSE_VIDEO, courseVideoMinutes: saaCourse.COURSE_VIDEO_MINUTES,
    state: createCertificationState(saaQuestions.questions, saaContent.domains, saaContent.roadmap.length),
  },
};

/** Omitted track preserves all existing AIF bookmarks and API clients. */
export function trackFromRequest(request: Request): CertificationTrack | null {
  const id = new URL(request.url).searchParams.get('track') ?? 'aif';
  return id === 'aif' || id === 'saa' ? tracks[id] : null;
}

export function trackEndpoint(track: CertificationTrack, resource: string) {
  return `/api/certification/${resource}${track.id === 'aif' ? '' : '?track=saa'}`;
}
