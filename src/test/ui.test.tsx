import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Game } from "@/components/game/Game";
import { CASES } from "@/game/cases";

const click = (name: RegExp | string) =>
  act(() => {
    fireEvent.click(screen.getByRole("button", { name }));
  });

const treeButtons = () => [...document.querySelectorAll<HTMLButtonElement>("button[data-node]")];

const renderedLine = () => screen.getByText(/React rendered:/).textContent;

async function playAll() {
  for (let i = 0; i < CASES.length; i++) {
    await click("Run the case");
    await click(i + 1 === CASES.length ? "See your score" : "Next case");
  }
}

beforeEach(() => {
  // The lab drives its own React root, outside Testing Library's act().
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", false);
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("the game screen", () => {
  it("gives the same verdict whatever the player marks", async () => {
    render(<Game />);
    await click("Run the case");
    const unmarked = renderedLine();
    cleanup();
    window.localStorage.clear();

    render(<Game />);
    for (const button of treeButtons()) {
      await act(() => {
        fireEvent.click(button);
      });
    }
    await click("Run the case");
    expect(renderedLine()).toBe(unmarked);
  });

  it("uses native buttons for nodes, so Enter and Space both work", () => {
    render(<Game />);
    expect(treeButtons().length).toBeGreaterThan(0);
    for (const button of treeButtons()) expect(button.type).toBe("button");
  });

  it("moves focus to the verdict, then to the next case heading", async () => {
    render(<Game />);
    await click("Run the case");
    expect(document.activeElement).toBe(screen.getByRole("heading", { name: /Verdict:/ }));
    await click("Next case");
    expect(document.activeElement).toBe(screen.getByRole("heading", { name: CASES[1]!.title }));
  });

  it("plays to the end when localStorage throws", async () => {
    vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
      throw new DOMException("blocked", "SecurityError");
    });
    render(<Game />);
    await playAll();
    expect(screen.getByRole("heading", { name: /cases solved/ })).toBeInTheDocument();
    await click("Start again");
    expect(screen.getByRole("heading", { name: CASES[0]!.title })).toBeInTheDocument();
  });

  it("shows the result in a selectable field when the clipboard is blocked", async () => {
    vi.stubGlobal("navigator", {
      clipboard: { writeText: () => Promise.reject(new Error("blocked")) },
    });
    render(<Game />);
    await playAll();
    await click("Copy result");
    const field = screen.getByLabelText<HTMLTextAreaElement>(/Copying is blocked/);
    expect(field.value).toContain("Render Detective:");
    expect(document.activeElement).toBe(field);
    expect(field.selectionEnd).toBe(field.value.length);
  });
});

describe("reduced motion", () => {
  it("turns the marker animation off", () => {
    const css = readFileSync(resolve(process.cwd(), "src/styles.css"), "utf8");
    expect(css).toMatch(
      /@media \(prefers-reduced-motion: reduce\)\s*{\s*\.tent-settle\s*{\s*animation: none;/,
    );
  });
});
