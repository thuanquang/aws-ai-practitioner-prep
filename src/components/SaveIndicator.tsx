"use client";

export function SaveIndicator({ status, conflict, retry, reload, download }: {
  status: string; conflict: boolean; retry: () => void; reload: () => void; download: () => void;
}) {
  return <div className="save-indicator" role="status">
    {conflict ? <>
      <span>Updated in another tab</span>
      <button onClick={download}>Keep a copy</button>
      <button onClick={reload}>Load latest</button>
    </> : <button disabled={!status.includes("Retry")} onClick={retry}>{status}</button>}
  </div>;
}
