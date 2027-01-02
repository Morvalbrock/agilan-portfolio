export interface HelpEntry {
  keys: string[];
  text: string;
}

/**
 * Pick the help entry whose keywords best match the question. With no match the assistant does not guess:
 * it says so and hands the question to a person.
 */
export function answer(
  help: HelpEntry[],
  question: string,
  handover: string,
  ticketNo: number,
): string {
  const q = question.toLowerCase();
  let best: HelpEntry | undefined;
  let score = 0;
  for (const h of help) {
    const s = h.keys.filter((k) => q.includes(k)).length;
    if (s > score) [best, score] = [h, s];
  }
  return best
    ? best.text
    : `I could not find that in my information, so I will not guess. I have ${handover} (reference SUP-${ticketNo}) and a person will reply to you.`;
}
