import type { ReactResource, Skill } from './types';

const LI = 'https://www.linkedin.com/learning/';
const linkedin = (id: string, slug: string, title: string, skill: Skill, detail: string): ReactResource =>
  ({ id, title, url: `${LI}${slug}`, skill, detail, cost: 'LinkedIn Learning' });

/** Every link was opened and measured on 22 December 2026. */
export const resources: ReactResource[] = [
  linkedin('li-js', 'learning-the-javascript-language-22309208', 'Learning the JavaScript Language', 'javascript', '4 h 7. All of it, in weeks 1 to 4. Short videos that build up one idea at a time.'),
  { id: 'mdn-js', title: 'MDN: JavaScript for beginners', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting', skill: 'javascript', cost: 'Free', detail: 'Arrays, page events, JSON and requests. The pages are long, so tasks name the sections to read.' },
  { id: 'mdn-async', title: 'MDN: How to use promises', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Async_JS/Promises', skill: 'javascript', cost: 'Free', detail: 'For requests that fail, in week 4.' },
  { id: 'node', title: 'Node.js: introduction', url: 'https://nodejs.org/en/learn/getting-started/introduction-to-nodejs', skill: 'tools', cost: 'Free', detail: 'Runs JavaScript outside a browser. Only the example at the top is used.' },

  linkedin('li-html', 'html-essential-training-22425519', 'HTML Essential Training', 'web', 'Chapter 7 only, web forms: 35 min. The rest is not needed for this app.'),
  linkedin('li-css', 'css-essential-training-26985268', 'CSS Essential Training', 'web', 'Chapters 4 and 5 only, boxes and Flexbox: 62 min.'),
  { id: 'mdn-html', title: 'MDN: Structuring content with HTML', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content', skill: 'web', cost: 'Free', detail: 'Page structure and forms, with small tasks you can check yourself.' },
  { id: 'mdn-css', title: 'MDN: CSS styling and layout', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics', skill: 'web', cost: 'Free', detail: 'The box model and Flexbox tasks.' },
  { id: 'mdn-a11y', title: 'MDN: HTML, a good basis for accessibility', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Accessibility/HTML', skill: 'web', cost: 'Free', detail: 'Selected sections in week 11.' },
  { id: 'wai', title: 'W3C: Easy Checks for accessibility', url: 'https://www.w3.org/WAI/test-evaluate/preliminary/', skill: 'web', cost: 'Free', detail: 'A first accessibility review anyone can do, used in week 11.' },

  linkedin('li-ts', 'typescript-for-javascript-developers', 'TypeScript for JavaScript Developers', 'typescript', '1 h 2. All of it, in week 4.'),
  { id: 'ts-handbook', title: 'TypeScript Handbook', url: 'https://www.typescriptlang.org/docs/handbook/2/everyday-types.html', skill: 'typescript', cost: 'Free', detail: 'Two pages: Everyday Types and Narrowing. Read the named sections, not the whole page.' },
  { id: 'react-ts', title: 'react.dev: Using TypeScript', url: 'https://react.dev/learn/typescript', skill: 'typescript', cost: 'Free', detail: 'Types for props in week 5, events in week 6, state and reducers in week 7.' },

  { id: 'react-learn', title: 'react.dev: Learn', url: 'https://react.dev/learn', skill: 'react', cost: 'Free', detail: 'The official course and the spine of weeks 5 to 8: about 43,000 words and 73 small exercises, of which you do 67. Where a video disagrees with it, this wins.' },
  linkedin('li-react-practice', 'react-practice-for-beginners-build-and-modify-basic-components', 'React Practice for Beginners', 'react', '35 min. All of it, in weeks 5 and 6. Every chapter ends with something to build in the browser.'),
  linkedin('li-rendering', 'rendering-data-in-react', 'Rendering Data in React', 'react', '31 min. All of it, in weeks 5 and 6. Lists, conditions, filters and sorting.'),
  linkedin('li-react', 'react-essential-training', 'React Essential Training', 'react', '1 h 45. All of it, in weeks 7 and 8. Chapters 5 and 6 use Next.js: watch them, do not build them.'),
  { id: 'vite', title: 'Vite: getting started', url: 'https://vite.dev/guide/', skill: 'tools', cost: 'Free', detail: 'Starts the project and serves it. The setup on this page is all you need.' },
  { id: 'react-router', title: 'React Router', url: 'https://reactrouter.com/start/declarative/installation', skill: 'react', cost: 'Free', detail: 'Pages with their own address, in week 10. Use the Declarative guide.' },
  { id: 'tanstack-query', title: 'TanStack Query', url: 'https://tanstack.com/query/latest/docs/framework/react/quick-start', skill: 'react', cost: 'Free', detail: 'Replaces hand-written loading code in week 10, after you have written it yourself once.' },

  linkedin('li-vitest', 'testing-in-react-with-vitest', 'Testing in React with Vitest', 'testing', '1 h 6. All of it, in week 9. Watch the Redux chapter without building it.'),
  { id: 'testing-library', title: 'Testing Library', url: 'https://testing-library.com/docs/queries/about', skill: 'testing', cost: 'Free', detail: 'How to find things on the page the way a user does. Week 9.' },
  { id: 'vitest', title: 'Vitest', url: 'https://vitest.dev/guide/', skill: 'testing', cost: 'Free', detail: 'Runs the test files from week 5 on. From week 9 you write your own and look up its checks.' },
  { id: 'msw', title: 'Mock Service Worker', url: 'https://mswjs.io/docs/quick-start', skill: 'testing', cost: 'Free', detail: 'Fakes the network in tests. Week 9.' },
  linkedin('li-beyond', 'testing-in-react-beyond-unit-tests', 'Testing in React: Beyond Unit Tests', 'testing', '1 h 17. All of it, in week 19.'),
  { id: 'playwright', title: 'Playwright', url: 'https://playwright.dev/docs/intro', skill: 'testing', cost: 'Free', detail: 'Tests in a real browser. Week 19.' },

  { id: 'google-review', title: 'Google: what to look for in a code review', url: 'https://google.github.io/eng-practices/review/reviewer/looking-for.html', skill: 'agent', cost: 'Free', detail: '1,900 words on how reviewers think. Week 11.' },
  linkedin('li-review', 'programming-foundations-conducting-code-reviews', 'Conducting Code Reviews', 'agent', '1 h 26. All of it, in week 11.'),
  linkedin('li-claude', 'claude-code-101-by-anthropic', 'Claude Code 101 by Anthropic', 'agent', 'All of it, in week 12. LinkedIn lists 1 h 7, and the 12 videos on its public page add up to 36 min.'),
  { id: 'claude-docs', title: 'Claude Code: common workflows', url: 'https://code.claude.com/docs/en/common-workflows', skill: 'agent', cost: 'Free docs, your own Claude account', detail: 'Read "Plan before editing" on day 15. The rest is for looking things up.' },
  linkedin('li-git', 'git-essential-training-25677984', 'Git Essential Training', 'agent', 'Three videos, 12 min: pull requests, commit messages and merge conflicts. You know the rest.'),
  { id: 'gemini', title: 'Gemini', url: 'https://gemini.google.com/', skill: 'agent', cost: 'Your Gemini plan', detail: 'A listener for spoken explanations and mock interviews. It asks questions; it does not write your code.' },

  { id: 'csharp-js', title: 'Microsoft: C# for JavaScript developers', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/tour-of-csharp/tips-for-javascript-developers', skill: 'csharp', cost: 'Free', detail: 'By week 13 your JavaScript is stronger than your C#, so this page works in your favor.' },
  { id: 'dotnet', title: '.NET 10 download', url: 'https://dotnet.microsoft.com/en-us/download/dotnet/10.0', skill: 'csharp', cost: 'Free', detail: 'The long-term version, supported until November 2028. Versions 8 and 9 stopped getting fixes in November 2026.' },
  linkedin('li-aspnet', 'building-web-apis-with-asp-dot-net-core-8', 'Building Web APIs with ASP.NET Core 8', 'csharp', '2 h 37. All of it, in weeks 14 and 15. It uses .NET 8; you follow along on .NET 10, and the tasks say what changed.'),
  { id: 'ms-webapi', title: 'Microsoft: build a minimal web API', url: 'https://learn.microsoft.com/en-us/aspnet/core/tutorials/min-web-api?view=aspnetcore-10.0', skill: 'csharp', cost: 'Free', detail: 'The official tutorial. The link opens the .NET 10 version; keep it there.' },
  { id: 'ms-ef', title: 'Microsoft: getting started with EF Core', url: 'https://learn.microsoft.com/en-us/ef/core/get-started/overview/first-app', skill: 'csharp', cost: 'Free', detail: 'The database library. Weeks 15 and 16.' },
  { id: 'ms-auth', title: 'Microsoft: sign-in for an API', url: 'https://learn.microsoft.com/en-us/aspnet/core/security/authentication/identity-api-authorization?view=aspnetcore-10.0', skill: 'csharp', cost: 'Free', detail: 'Week 17, with the page on roles.' },
  { id: 'ms-tests', title: 'Microsoft: integration tests', url: 'https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests?view=aspnetcore-10.0', skill: 'csharp', cost: 'Free', detail: 'Week 18.' },

  { id: 'vite-deploy', title: 'Vite: deploying a static site', url: 'https://vite.dev/guide/static-deploy', skill: 'ship', cost: 'Free', detail: 'GitHub Pages for version 1, in week 12.' },
  { id: 'github-actions', title: 'GitHub Actions: build and test', url: 'https://docs.github.com/en/actions/tutorials/build-and-test-code/nodejs', skill: 'ship', cost: 'Free for public repositories', detail: 'Runs your checks on every push. Week 20.' },
  { id: 'azure', title: 'Azure App Service quickstart', url: 'https://learn.microsoft.com/en-us/azure/app-service/quickstart-dotnetcore', skill: 'ship', cost: 'Free tier, needs an account', detail: 'One way to put the API online in week 20. Check the free tier and its limits before you sign up.' },
  { id: 'owasp', title: 'OWASP cheat sheets', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html', skill: 'ship', cost: 'Free', detail: 'Permissions in week 17 and cross-site scripting in week 20. Selected sections only.' },
  { id: 'github-readme', title: 'GitHub: about READMEs', url: 'https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes', skill: 'interview', cost: 'Free', detail: 'Week 21.' },
  { id: 'fe-handbook', title: 'Front End Interview Handbook', url: 'https://www.frontendinterviewhandbook.com/coding/build-front-end-user-interfaces', skill: 'interview', cost: 'Free. The practice site it links to is partly paid and not needed', detail: 'How interface coding rounds are judged. Week 22.' },
  { id: 'behavioral', title: 'Tech Interview Handbook: behavioral interviews', url: 'https://www.techinterviewhandbook.org/behavioral-interview/', skill: 'interview', cost: 'Free. Skip the courses it links to', detail: 'A clear way to build answers about your work. Week 23.' },
];
export const resourceById = new Map(resources.map(resource => [resource.id, resource]));

export const skillLabels: Record<Skill, string> = {
  javascript: 'JavaScript', web: 'HTML, CSS and accessibility', typescript: 'TypeScript', react: 'React', testing: 'Testing',
  agent: 'Working with an agent, and reviewing', csharp: 'C# and the API', ship: 'Putting it online', interview: 'Interviews', tools: 'Tools',
};

export const notUsed = [
  { title: 'The tic-tac-toe tutorial on react.dev', reason: 'A good tutorial of 6,400 words. Your own app does the same job, and you have to defend that one.' },
  { title: 'React Foundations by Pearson (LinkedIn, 12 h 52)', reason: 'Recent, but over an hour of it teaches class components, which the Learn section of react.dev does not.' },
  { title: 'The Explore React.js Development path (LinkedIn, 19 h 9)', reason: 'It includes courses from 2021 and an AWS project you do not need.' },
  { title: 'Certificates', reason: 'LinkedIn Learning has no React Professional Certificate, and you asked for no others. A working app you can defend says more.' },
  { title: 'Redux', reason: 'Some ads ask for it. Reducers, context and a query library cover this app, and Redux is quick to learn after them. Add it if a job you want asks for it.' },
  { title: 'An AI coach inside this page', reason: 'It would spend the OpenAI credit, which will not be topped up. Claude Code and Gemini do this job with the prompts below.' },
];
