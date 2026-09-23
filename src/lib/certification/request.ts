/** Browser writes must originate from the host serving this private workspace. */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const incoming = new URL(origin);
    const target = new URL(request.url);
    return incoming.host === (request.headers.get("host") ?? target.host)
      && incoming.protocol === target.protocol;
  } catch { return false; }
}
