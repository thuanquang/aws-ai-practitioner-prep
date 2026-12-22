/**
 * One Vitest file for each review round, with one test for each planted bug, named after the bug's id.
 * scripts/verify-react-course.ts runs each file twice in a real React project: every test must fail
 * on the round's code and pass on its repaired code.
 */
export const roundProofs: Record<string, string> = {
  'round-1': `import { expect, test } from "vitest";
import { addBonus, label, passedEssays } from "./subject";

test("edge", () => expect(passedEssays([{ score: 50 }, { score: 49 }])).toHaveLength(1));
test("changes-original", () => {
  const essays = [{ title: "My city", score: 40 }];
  expect(addBonus(essays, 5)[0].score).toBe(45);
  expect(essays[0].score).toBe(40);
});
test("thrown-away", () => expect(label({ title: " My city", score: 70 })).toBe("MY CITY: 70"));
`,
  'round-2': `import { expect, test } from "vitest";
import { countIf, firstWaiting, longest } from "./subject";

const essays = [{ id: 1, status: "approved" }, { id: 2, status: "waiting" }];
test("gives-up", () => {
  expect(firstWaiting(essays)?.id).toBe(2);
  expect(firstWaiting([])).toBe(null);
});
test("too-far", () => {
  expect(longest(["My city", "My first job", "Me"])).toBe("My first job");
  expect(longest([])).toBe("");
});
export const alwaysRight = countIf(essays, (essay) => essay.id === 1) === 1;
`,
  'round-c1': `import { expect, test } from "vitest";
import { addScores, averageScore } from "./subject";

const getScore = async (id) => (id === 1 ? 80 : null);
test("no-await", async () => expect((await addScores([{ id: 1 }], getScore))[0].score).toBe(80));
test("changes-original", async () => {
  const essays = [{ id: 1 }];
  await addScores(essays, getScore);
  expect(essays).toEqual([{ id: 1 }]);
});
test("counts-all", () => {
  expect(averageScore([{ score: 80 }, { score: null }])).toBe(80);
  expect(averageScore([{ score: 0 }, { score: 80 }])).toBe(40);
  expect(averageScore([])).toBe(0);
});
`,
  'round-3': `import { JSDOM } from "jsdom";
import { expect, test } from "vitest";
import page from "./subject.html?raw";

const open = () => new JSDOM("<!doctype html><body>" + page, { runScripts: "dangerously" }).window;
test("no-label", () => expect(open().document.querySelector("label").control?.id).toBe("title"));
test("dead-button", () => {
  const { document } = open();
  document.querySelector("#title").value = "My city";
  document.querySelector("button").click();
  expect(document.querySelectorAll("li")).toHaveLength(1);
});
test("reloads", () => {
  const { document, Event } = open();
  const event = new Event("submit", { cancelable: true });
  document.querySelector("form").dispatchEvent(event);
  expect(event.defaultPrevented).toBe(true);
});
`,
  'round-4': `import { afterEach, expect, test, vi } from "vitest";
import { loadEssays, parseStatus, scoreLine } from "./subject";

const reply = (body, status = 200) => vi.stubGlobal("fetch", async () => new Response(body, { status }));
afterEach(() => vi.unstubAllGlobals());
test("no-ok", async () => {
  reply("[]", 500);
  await expect(loadEssays("/essays.json")).rejects.toThrow();
});
test("any-data", async () => {
  reply('{ "essays": [] }');
  await expect(loadEssays("/essays.json")).rejects.toThrow();
});
test("bang", () => {
  expect(scoreLine({ id: 1, title: "My city", status: "waiting" })).toBe("My city: no score yet");
  expect(scoreLine({ id: 1, title: "My city", status: "waiting", score: 70 })).toBe("My city: 70 points");
});
test("as-status", () => {
  expect(parseStatus("waiting")).toBe("waiting");
  expect(() => parseStatus("aproved")).toThrow();
});
`,
  'round-5': `import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import EssayBoard from "./subject";

const job = { id: 1, title: "My job", student: "An", comments: 2 };
const city = { id: 2, title: "My city", student: "Binh", comments: 0 };
test("sorts-prop", () => {
  const essays = [job, city];
  render(<EssayBoard essays={essays} />);
  expect(screen.getAllByRole("listitem")[0]).toHaveTextContent("My city");
  expect(essays).toEqual([job, city]);
});
test("index-key", async () => {
  const { rerender } = render(<EssayBoard essays={[job]} />);
  await userEvent.click(screen.getByRole("checkbox", { name: "My job" }));
  rerender(<EssayBoard essays={[job, city]} />);
  expect(screen.getByRole("checkbox", { name: "My job" })).toBeChecked();
});
test("zero", () => {
  render(<EssayBoard essays={[city]} />);
  expect(screen.getByRole("listitem")).not.toHaveTextContent("0");
});
`,
  'round-6': `import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import EssayPanel from "./subject";

const click = (name) => userEvent.click(screen.getByRole("button", { name }));
test("copied-prop", () => {
  const { rerender } = render(<EssayPanel title="My city" />);
  rerender(<EssayPanel title="My job" />);
  expect(screen.getByRole("heading")).toHaveTextContent("My job");
});
test("old-score", async () => {
  render(<EssayPanel title="My city" />);
  await click("+10");
  expect(screen.getByText("Score: 60")).toBeInTheDocument();
});
test("reloads", () => {
  render(<EssayPanel title="My city" />);
  expect(fireEvent.submit(screen.getByRole("textbox").closest("form"))).toBe(false);
});
test("pops-state", async () => {
  render(<EssayPanel title="My city" />);
  await userEvent.type(screen.getByRole("textbox"), "Good");
  fireEvent.submit(screen.getByRole("textbox").closest("form"));
  expect(screen.getAllByRole("listitem")).toHaveLength(1);
  await click("Undo");
  expect(screen.queryAllByRole("listitem")).toHaveLength(0);
});
`,
  'round-7': `import { expect, test } from "vitest";
import * as subject from "./subject";

const { reviewReducer } = subject;
const start = (more = {}) => ({ draftScore: 60, score: null, status: "waiting", reason: "", ...more });
test("stored-difference", () => {
  const next = reviewReducer(start(), { type: "corrected", score: 70 });
  expect(subject.difference ? subject.difference(next) : next.difference).toBe(10);
});
test("after-approval", () => {
  const approved = start({ score: 70, status: "approved" });
  expect(reviewReducer(approved, { type: "corrected", score: 10 })).toBe(approved);
});
test("changes-original", () => {
  const essay = start({ score: 0 });
  expect(reviewReducer(essay, { type: "approved" }).status).toBe("approved");
  expect(essay.status).toBe("waiting");
});
test("empty-reason", () => {
  expect(reviewReducer(start(), { type: "returned", reason: "Too short" })).toMatchObject({ status: "returned", reason: "Too short" });
  const essay = start();
  expect(reviewReducer(essay, { type: "returned", reason: "  " })).toBe(essay);
});
`,
  'round-8': `import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import ClassPage from "./subject";

let waiting = {};
const answer = (classId, reply) => act(async () => waiting["/classes/" + classId + ".json"](reply));
const essays = (title) => new Response(JSON.stringify([{ id: 1, title }]));
beforeEach(() => {
  waiting = {};
  vi.stubGlobal("fetch", (url) => new Promise((resolve) => { waiting[url] = resolve; }));
});
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

test("late-reply", async () => {
  const { rerender } = render(<ClassPage classId="a" />);
  rerender(<ClassPage classId="b" />);
  await answer("b", essays("From B"));
  await answer("a", essays("From A"));
  expect(screen.getByRole("listitem")).toHaveTextContent("From B");
});
test("old-error", async () => {
  const { rerender } = render(<ClassPage classId="a" />);
  await answer("a", new Response("[]", { status: 500 }));
  expect(screen.getByRole("alert")).toBeInTheDocument();
  rerender(<ClassPage classId="b" />);
  await answer("b", essays("From B"));
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});
test("no-cleanup", () => {
  vi.useFakeTimers();
  const { unmount } = render(<ClassPage classId="a" />);
  act(() => vi.advanceTimersByTime(2000));
  expect(screen.getByText("Open for 2 seconds")).toBeInTheDocument();
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});
test("old-title", () => {
  const { rerender } = render(<ClassPage classId="a" />);
  rerender(<ClassPage classId="b" />);
  expect(document.title).toBe("Class b");
});
`,
  'round-c2': `import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import ReviewQueue from "./subject";

const city = { id: 1, title: "My city" };
const job = { id: 2, title: "My job" };
test("stored-list", () => {
  const { rerender } = render(<ReviewQueue essays={[city]} />);
  rerender(<ReviewQueue essays={[city, job]} />);
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
});
test("no-cleanup", () => {
  const added = vi.spyOn(window, "addEventListener"), removed = vi.spyOn(window, "removeEventListener");
  const { unmount } = render(<ReviewQueue essays={[city]} />);
  unmount();
  const keys = (spy) => spy.mock.calls.filter(([type]) => type === "keydown").length;
  expect(keys(added)).toBeGreaterThan(0);
  expect(keys(removed)).toBe(keys(added));
  vi.restoreAllMocks();
});
test("pushes-state", async () => {
  render(<ReviewQueue essays={[city]} />);
  await userEvent.click(screen.getByRole("button", { name: "Pick My city" }));
  expect(screen.getByRole("button", { name: "Approve 1" })).toBeInTheDocument();
});
test("index-key", async () => {
  render(<ReviewQueue essays={[city, job]} />);
  await userEvent.type(screen.getByRole("textbox", { name: "Note for My job" }), "Read again");
  await userEvent.type(screen.getByRole("textbox", { name: "Search" }), "job");
  expect(screen.getByRole("textbox", { name: "Note for My job" })).toHaveValue("Read again");
});
test("zero", () => {
  const { container } = render(<ReviewQueue essays={[city]} />);
  expect(container).not.toHaveTextContent("0");
});
`,
};
