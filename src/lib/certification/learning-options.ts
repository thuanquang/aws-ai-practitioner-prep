/** Stable while reading/reloading, varied between questions; values remain answer-key indices. */
export function learningOptionOrder(id: string, length: number): number[] {
  let seed = [...id].reduce((value, character) => Math.imul(value ^ character.charCodeAt(0), 16777619) >>> 0, 2166136261);
  const order = Array.from({ length }, (_, index) => index);
  for (let index = order.length - 1; index > 0; index--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const other = Math.floor((seed / 4294967296) * (index + 1));
    [order[index], order[other]] = [order[other], order[index]];
  }
  return order;
}
