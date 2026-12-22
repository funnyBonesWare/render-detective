// Pure scoring: compares what the player marked with what React rendered.
export type NodeVerdict = "caught" | "missed" | "wrongly-accused" | "cleared";

export interface CaseOutcome {
  verdicts: Record<string, NodeVerdict>;
  solved: boolean;
}

export function judgeNode(marked: boolean, rendered: boolean): NodeVerdict {
  if (rendered) return marked ? "caught" : "missed";
  return marked ? "wrongly-accused" : "cleared";
}

export function judgeCase(
  nodeIds: readonly string[],
  marked: readonly string[],
  rendered: readonly string[],
): CaseOutcome {
  const markedSet = new Set(marked);
  const renderedSet = new Set(rendered);
  const verdicts: Record<string, NodeVerdict> = {};
  let solved = true;
  for (const id of nodeIds) {
    const verdict = judgeNode(markedSet.has(id), renderedSet.has(id));
    verdicts[id] = verdict;
    if (verdict === "missed" || verdict === "wrongly-accused") solved = false;
  }
  return { verdicts, solved };
}

/** A case counts only if every node in it was right. */
export function totalScore(results: readonly boolean[]): number {
  return results.filter(Boolean).length;
}

/** Indexes of the cases the player got wrong, in order. */
export function missedCases(results: readonly boolean[]): number[] {
  const missed: number[] = [];
  results.forEach((ok, i) => {
    if (!ok) missed.push(i);
  });
  return missed;
}

export function resultText(results: readonly boolean[], total: number, url?: string): string {
  const solved: number[] = [];
  const missed: number[] = [];
  for (let i = 0; i < total; i++) (results[i] ? solved : missed).push(i + 1);
  const lines = [
    `Render Detective: ${totalScore(results)}/${total} cases solved`,
    `Solved: ${solved.length ? solved.join(" ") : "none"}`,
    `Missed: ${missed.length ? missed.join(" ") : "none"}`,
  ];
  if (url) lines.push(url);
  return lines.join("\n");
}
