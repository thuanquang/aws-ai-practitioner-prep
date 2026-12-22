/**
 * Tasks added in plan 2 (22 December 2026): catch-up days, the daily speaking slot, weekly reading and
 * the word-endings lesson. progress.ts uses this so older saved progress never reopens a finished day.
 */
export const isNewInPlan2 = (taskId: string) => /^c\d{2}-/u.test(taskId) || /-(say|read)$/u.test(taskId) || taskId === 'fr-sounds-endings';
