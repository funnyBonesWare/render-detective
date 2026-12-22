import { Check, Copy, RotateCcw, X } from "lucide-react";
import { useEffect, useRef, useState, type RefObject } from "react";
import type { CaseFile } from "@/game/cases";
import { missedCases, resultText, totalScore } from "@/game/score";

interface Props {
  cases: CaseFile[];
  results: boolean[];
  headingRef: RefObject<HTMLHeadingElement | null>;
  onRestart: () => void;
}

export function Summary({ cases, results, headingRef, onRestart }: Props) {
  const score = totalScore(results);
  const total = cases.length;
  const missed = missedCases(results);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "manual">("idle");
  const manualRef = useRef<HTMLTextAreaElement>(null);
  const text = resultText(
    results,
    total,
    typeof window === "undefined" ? undefined : window.location.href,
  );

  useEffect(() => {
    if (copyState !== "manual") return;
    manualRef.current?.focus();
    manualRef.current?.select();
  }, [copyState]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopyState("copied");
    } catch {
      setCopyState("manual");
    }
  };

  const remark =
    score === total
      ? "Clean record. Every render accounted for."
      : score >= 5
        ? "Good instincts. A few renders got away."
        : "Back to the evidence. The rules below will close the gaps.";

  return (
    <section aria-labelledby="summary-heading" className="mx-auto w-full max-w-3xl">
      <div className="rounded-sm border border-line bg-sheet">
        <div className="border-b border-line px-4 py-5 sm:px-6">
          <p className="display inline-block bg-evidence px-2 py-0.5 text-sm font-bold tracking-wide uppercase">
            Final report
          </p>
          <h2
            id="summary-heading"
            ref={headingRef}
            tabIndex={-1}
            className="display mt-3 text-5xl font-extrabold sm:text-6xl"
          >
            {score} / {total}{" "}
            <span className="ml-1 text-xl font-semibold sm:text-2xl">cases solved</span>
          </h2>
          <p className="mt-2 text-ink-soft">{remark}</p>
        </div>

        <ol className="grid gap-px bg-line sm:grid-cols-2">
          {cases.map((c, i) => {
            const ok = results[i] === true;
            return (
              <li key={c.id} className="flex items-center gap-3 bg-sheet px-4 py-2.5 sm:px-6">
                <span className="display w-5 text-sm font-bold text-ink-soft">{i + 1}</span>
                <span className="min-w-0 flex-1 font-medium">{c.title}</span>
                <span
                  className={`inline-flex shrink-0 items-center gap-1 text-sm font-semibold ${ok ? "text-cleared" : "text-wrong"}`}
                >
                  {ok ? (
                    <Check aria-hidden="true" className="size-4" strokeWidth={2.75} />
                  ) : (
                    <X aria-hidden="true" className="size-4" strokeWidth={2.75} />
                  )}
                  {ok ? "Solved" : "Not solved"}
                </span>
              </li>
            );
          })}
        </ol>

        <div className="border-t border-line px-4 py-5 sm:px-6">
          <h3 className="display text-lg font-bold">
            {missed.length ? "Rules you missed" : "No rules missed"}
          </h3>
          {missed.length > 0 && (
            <ul className="mt-3 grid gap-3">
              {missed.map((i) => {
                const c = cases[i];
                if (!c) return null;
                return (
                  <li key={c.id} className="border-l-4 border-evidence pl-3">
                    <p className="text-sm font-semibold text-ink-soft">
                      Case {i + 1}: {c.title}
                    </p>
                    <p className="mt-0.5">{c.rule}</p>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-line px-4 py-4 sm:px-6">
          <button
            type="button"
            onClick={copy}
            className="display inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-sm bg-ink px-5 text-base font-bold tracking-wide text-sheet uppercase hover:bg-ink-soft"
          >
            <Copy aria-hidden="true" className="size-4" />
            Copy result
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="display inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-sm border-[1.5px] border-ink bg-sheet px-5 text-base font-bold tracking-wide uppercase hover:bg-evidence-pale"
          >
            <RotateCcw aria-hidden="true" className="size-4" />
            Start again
          </button>
          <p role="status" className="text-sm font-medium text-cleared">
            {copyState === "copied" ? "Result copied." : ""}
          </p>
        </div>
        {copyState === "manual" && (
          <div className="border-t border-line px-4 py-4 sm:px-6">
            <label htmlFor="manual-result" className="text-sm font-medium">
              Copying is blocked in this browser. Select the text below and copy it yourself.
            </label>
            <textarea
              id="manual-result"
              ref={manualRef}
              readOnly
              rows={4}
              value={text}
              className="mt-2 block w-full rounded-sm border-[1.5px] border-ink bg-tint p-2 font-mono text-sm"
            />
          </div>
        )}
      </div>
    </section>
  );
}
