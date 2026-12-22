"use client";
import CourseText from "./CourseText";
import s from "./InterviewPrep.module.css";
import f from "./FrenchCourse.module.css";
import r from "./ReactCourse.module.css";
import { CodeBlock, CopyButton } from "./ReactParts";
import { prompts } from "@/lib/react/prompts";
import { resourceById } from "@/lib/react/resources";
import { starterCommands, starterFiles, starterSteps, starterVersions } from "@/lib/react/starter";

/** Prompts for tools the learner already has, and the project setup for day 29. This page calls no AI itself. */
export default function ReactPrompts() {
  return (
    <section id="prompts" className={s.module}>
      <div className={s.moduleHead}>
        <span className={s.label}>Copy and paste</span>
        <h2>Prompts and setup</h2>
        <p>Prompts for Claude Code and <a className={f.link} href={resourceById.get("gemini")!.url} target="_blank" rel="noreferrer noopener">Gemini</a>, which you already have. Each one keeps the thinking on your side: the agent asks, checks and types, and you decide.</p>
      </div>
      <ul className={r.prompts}>
        {prompts.map(prompt => <li key={prompt.id} id={`prompt-${prompt.id}`} className={f.unit}>
          <div className={r.promptHead}><b>{prompt.title}</b><span className={f.kind}>{prompt.tool}</span><CopyButton text={prompt.text} /></div>
          <div className={f.taskDetail}><CourseText>{prompt.when}</CourseText></div>
          <details className={r.fold}>
            <summary>Read the prompt</summary>
            <pre className={r.promptText}>{prompt.text}</pre>
          </details>
        </li>)}
      </ul>
      <article id="setup" className={f.unit}>
        <div className={f.unitHead}><strong>Set up the React project</strong><span>Day 29</span></div>
        <p className={f.focus}>Do this once, when the plan gets there. {starterVersions}</p>
        <ol className={r.steps}>{starterSteps.map(step => <li key={step}><CourseText inline>{step}</CourseText></li>)}</ol>
        <CodeBlock name="Commands" code={[...starterCommands.create, ...starterCommands.testing].join("\n")} />
        {starterFiles.map(file => <div key={file.path} className={r.file}>
          <div className={f.taskDetail}><CourseText>{file.note}</CourseText></div>
          <CodeBlock name={`app/${file.path}`} code={file.code} />
        </div>)}
        <CodeBlock name="Try it" code={starterCommands.try.join("\n")} />
      </article>
    </section>
  );
}
