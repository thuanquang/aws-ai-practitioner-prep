import { memo } from "react";
import Markdown from "react-markdown";

/**
 * The React course's Markdown: paragraphs, lists, links, bold and code, with RichText's looks.
 * RichText also brings the math typesetter and the French recordings, which would double what this page
 * downloads. Lessons still use it, and load it when one is opened. A test compares the two on every course text.
 */
function CourseText({ children, inline = false }: { children: string; inline?: boolean }) {
  const content = <Markdown components={{
    p: ({ children }) => inline ? <span>{children}</span> : <p>{children}</p>,
    a: inline ? ({ children }) => <span>{children}</span> : ({ href, children }) => <a href={href} target="_blank" rel="noreferrer noopener">{children}</a>,
  }}>{children}</Markdown>;
  return inline ? <span className="rich-text rich-inline ">{content}</span> : <div className="rich-text ">{content}</div>;
}

export default memo(CourseText);
