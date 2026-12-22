/** One study workspace per installation. */
export function workspaceId(track: "aif" | "saa" = "aif"): string {
  return track === "saa" ? "f41fc03d-7c7a-4e50-a7e6-c996f0a3ba12" : "2c4e7eed-e2a4-4034-8a30-14cd5386320c";
}

/** Interview checklist shares the progress table under its own row. */
export const interviewWorkspaceId = "41aa0b10-4ffb-4854-a9f5-c6a798b496a6";

/** French A0 → B1 track, also its own row. */
export const frenchWorkspaceId = "8d3f6b2e-5c41-4e7a-9a0d-2f6c1e9b7a53";

/** React track, also its own row. */
export const reactWorkspaceId = "8e7420e7-6668-4ec1-bd80-2f12c846fe58";
