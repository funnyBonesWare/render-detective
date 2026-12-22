// The lab: mounts a case for real in a hidden React root, fires its trigger
// and reports which components React called. No StrictMode here, because it
// would double every render, and no React Compiler, because it would add
// memoisation the code on screen does not have.
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import type { CaseFile } from "./cases";
import { renderedNames, resetCounts } from "./tracker";

/** A button is clicked; an input gets the text in its data-trigger typed in. */
function fire(el: HTMLElement): void {
  if (el instanceof HTMLInputElement) {
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
    setValue?.call(el, el.dataset["trigger"] ?? "");
    el.dispatchEvent(new Event("input", { bubbles: true }));
    return;
  }
  el.click();
}

export function investigate(caseFile: CaseFile): string[] {
  const host = document.createElement("div");
  host.hidden = true;
  host.setAttribute("aria-hidden", "true");
  document.body.appendChild(host);
  const root = createRoot(host);
  try {
    const Scene = caseFile.Scene;
    flushSync(() => {
      root.render(<Scene />);
    });
    // Forget the mount: only renders caused by the trigger count.
    resetCounts();
    const trigger = host.querySelector<HTMLElement>("[data-trigger]");
    if (!trigger) throw new Error(`Case "${caseFile.id}" has no trigger`);
    flushSync(() => {
      fire(trigger);
    });
    return renderedNames();
  } finally {
    root.unmount();
    host.remove();
    resetCounts();
  }
}
