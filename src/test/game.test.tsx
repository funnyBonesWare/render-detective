import { describe, expect, it } from "vitest";
import { CASES } from "@/game/cases";
import { investigate } from "@/game/lab";
import { judgeCase, judgeNode, missedCases, totalScore } from "@/game/score";

// What each case must show, taken from the game brief. These live only in the
// test: the app itself asks React.
const EXPECTED: Record<string, string[]> = {
  "innocent-child": ["App", "Header", "Footer"],
  "memo-alibi": ["App", "Clock"],
  "inline-object": ["App", "Panel"],
  "two-callbacks": ["App", "SaveButton"],
  "quiet-children": ["CounterBox"],
  "context-leak": ["App", "ThemeLabel"],
  "state-moved-down": ["SearchBox"],
  "same-value": [],
};

describe("the lab runs real React", () => {
  it("has 8 cases with 3 to 5 nodes each", () => {
    expect(CASES).toHaveLength(8);
    for (const c of CASES) {
      expect(c.tree.length).toBeGreaterThanOrEqual(3);
      expect(c.tree.length).toBeLessThanOrEqual(5);
    }
  });

  for (const c of CASES) {
    it(`${c.title}: renders exactly the expected components`, () => {
      expect(investigate(c).sort()).toEqual([...(EXPECTED[c.id] ?? ["?"])].sort());
    });
    it(`${c.title}: gives the same result when run twice`, () => {
      expect(investigate(c).sort()).toEqual(investigate(c).sort());
    });
  }
});

describe("scoring", () => {
  it("labels each node", () => {
    expect(judgeNode(true, true)).toBe("caught");
    expect(judgeNode(false, true)).toBe("missed");
    expect(judgeNode(true, false)).toBe("wrongly-accused");
    expect(judgeNode(false, false)).toBe("cleared");
  });

  it("counts a case only if every node is right", () => {
    const ids = ["App", "Badge", "Clock"];
    expect(judgeCase(ids, ["App", "Clock"], ["App", "Clock"]).solved).toBe(true);
    expect(judgeCase(ids, ["App"], ["App", "Clock"]).solved).toBe(false);
    expect(judgeCase(ids, ["App", "Clock", "Badge"], ["App", "Clock"]).solved).toBe(false);
    expect(judgeCase(ids, [], []).solved).toBe(true);
  });

  it("scores out of the cases solved and lists the missed ones", () => {
    const results = [true, false, true, true, false, true, true, true];
    expect(totalScore(results)).toBe(6);
    expect(missedCases(results)).toEqual([1, 4]);
  });
});
