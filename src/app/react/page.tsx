import { preload } from 'react-dom';
import ReactCourse from '@/components/ReactCourse';
export const metadata = {
  title: 'React, agent-first',
  description: 'A 24-week plan from zero JavaScript to a React job: daily tasks with exact links, exercises by hand, review rounds with planted bugs, checkpoints and one app you can defend.',
};
export default function ReactPage() {
  // Asks for the saved progress together with the scripts, instead of after them. useSavedProgress then picks up this answer.
  preload('/api/react/progress', { as: 'fetch', crossOrigin: 'anonymous' });
  return <ReactCourse />;
}
