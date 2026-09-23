/** One study workspace per installation. */
export function workspaceId(track: "aif" | "saa" = "aif"): string {
  return track === "saa" ? "f41fc03d-7c7a-4e50-a7e6-c996f0a3ba12" : "2c4e7eed-e2a4-4034-8a30-14cd5386320c";
}
