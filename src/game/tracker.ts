// Render tracker shared by the case components and the lab.
// Every case component calls track(name) in its body, so a count here
// means React really called that component.
const counts = new Map<string, number>();

export function track(name: string): void {
  counts.set(name, (counts.get(name) ?? 0) + 1);
}

export function resetCounts(): void {
  counts.clear();
}

export function renderedNames(): string[] {
  return [...counts.keys()];
}
