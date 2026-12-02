/** Display helpers shared by the French page's components. */
export const hours = (minutes: number) => `${Math.round(minutes / 6) / 10} h`;
export const duration = (minutes: number) => minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h${minutes % 60 ? ` ${minutes % 60} min` : ""}`;
export const formatDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
export const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;
