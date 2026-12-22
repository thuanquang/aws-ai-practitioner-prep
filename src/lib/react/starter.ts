/**
 * The project setup for day 29. scripts/verify-react-course.ts builds a real project from exactly these
 * commands and files, so what the learner copies is what was tested.
 */
export const starterVersions = 'Tested on 22 December 2026 with React 19.3, TypeScript 7.1, Vite 8.4 and Vitest 5.1.';

export type StarterFile = { path: string; language: string; note: string; code: string };
export const starterCommands = {
  create: ['npm create vite@latest app -- --template react-ts --no-interactive', 'cd app', 'npm install'],
  testing: ['npm install -D vitest jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom'],
  try: ['npm run dev', 'npx vitest run'],
};
export const starterFiles: StarterFile[] = [
  { path: 'vite.config.ts', language: 'ts', note: 'Replace the whole file. The `test` part makes a pretend browser for your tests.', code: `import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/setup-tests.ts"],
  },
});
` },
  { path: 'src/setup-tests.ts', language: 'ts', note: 'A new file. It adds checks such as `toBeInTheDocument`.', code: `import "@testing-library/jest-dom/vitest";
` },
  { path: '.oxlintrc.json', language: 'json', note: 'Replace the whole file. The rule `react/exhaustive-deps` warns about effects in week 8.', code: `{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "rules": {
    "react/rules-of-hooks": "error",
    "react/exhaustive-deps": "warn",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
` },
];
export const starterSteps = [
  'In your repository, make a new branch. Move your old page into a folder called `old` with `git mv`.',
  'In the same folder, run the first three commands. They create the React project in `app`.',
  'Install the testing tools with the fourth command.',
  'Open `app` in your editor. Replace or create the three files below.',
  'Run `npm run dev` and open the address it prints. You should see the starter page. Stop it with Ctrl+C.',
  'Run `npx vitest run`. It should say that it found no test files. That is right for now.',
  'Make the folder `src/practice` for the exercises, then commit.',
];
