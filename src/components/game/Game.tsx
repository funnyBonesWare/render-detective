import { ArrowRight, Check, Search, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CASES } from "@/game/cases";
import { investigate } from "@/game/lab";
import { judgeCase, type CaseOutcome } from "@/game/score";
import { clearResults, loadResults, saveResults } from "@/game/storage";
import { CaseTree } from "./CaseTree";
import { CodeSheet } from "./CodeSheet";
import { EvidenceTent } from "./EvidenceTent";
import { Summary } from "./Summary";

const TOTAL = CASES.length;

interface Verdict extends CaseOutcome {
  rendered: string[];
}

export function Game() {
  const [results, setResults] = useState<boolean[]>([]);
  const [index, setIndex] = useState(0);
  const [marked, setMarked] = useState<string[]>([]);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [labError, setLabError] = useState(false);
  const [ready, setReady] = useState(false);

  const titleRef = useRef<HTMLHeadingElement>(null);
  const verdictRef = useRef<HTMLHeadingElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const focusNext = useRef<"title" | "summary" | null>(null);

  // Saved progress is read after the first render so the server and the
  // browser start from the same page.
  useLayoutEffect(() => {
    setReady(true);
    const saved = loadResults(TOTAL);
    if (saved.length) {
      setResults(saved);
      setIndex(saved.length);
    }
  }, []);

  useEffect(() => {
    if (verdict) verdictRef.current?.focus();
  }, [verdict]);

  useEffect(() => {
    if (focusNext.current === "title") titleRef.current?.focus();
    if (focusNext.current === "summary") summaryRef.current?.focus();
    focusNext.current = null;
  }, [index]);

  const current = CASES[index];
  const finished = index >= TOTAL;

  const toggle = (id: string) => {
    setMarked((prev) => (prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]));
  };

  const run = () => {
    if (!current || verdict) return;
    let rendered: string[];
    try {
      rendered = investigate(current);
    } catch {
      setLabError(true);
      return;
    }
    setLabError(false);
    const outcome = judgeCase(
      current.tree.map((n) => n.id),
      marked,
      rendered,
    );
    const nextResults = [...results.slice(0, index), outcome.solved];
    setResults(nextResults);
    saveResults(nextResults);
    setVerdict({ ...outcome, rendered });
  };

  const next = () => {
    focusNext.current = index + 1 >= TOTAL ? "summary" : "title";
    setVerdict(null);
    setMarked([]);
    setIndex(index + 1);
  };

  const restart = () => {
    clearResults();
    focusNext.current = "title";
    setResults([]);
    setMarked([]);
    setVerdict(null);
    setIndex(0);
  };

  return (
    <div
      data-ready={ready}
      className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-4 px-3 py-4 sm:px-6 sm:py-6"
    >
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="flex items-center gap-2.5">
          <EvidenceTent className="h-8 w-9" />
          <h1 className="display text-2xl font-extrabold tracking-tight uppercase sm:text-3xl">
            Render Detective
          </h1>
        </div>
        <ol aria-label="Case progress" className="flex gap-1">
          {CASES.map((c, i) => {
            const done = i < results.length;
            const ok = results[i] === true;
            const isCurrent = !finished && i === index;
            const state = done ? (ok ? "solved" : "not solved") : isCurrent ? "current" : "to do";
            return (
              <li
                key={c.id}
                aria-current={isCurrent ? "step" : undefined}
                className={`display flex size-7 items-center justify-center rounded-sm border-[1.5px] text-sm font-bold ${
                  done
                    ? ok
                      ? "border-cleared bg-cleared text-sheet"
                      : "border-wrong bg-wrong text-sheet"
                    : isCurrent
                      ? "border-ink bg-evidence text-ink"
                      : "border-line bg-sheet text-ink-soft"
                }`}
              >
                {done ? (
                  ok ? (
                    <Check aria-hidden="true" className="size-4" strokeWidth={3} />
                  ) : (
                    <X aria-hidden="true" className="size-4" strokeWidth={3} />
                  )
                ) : (
                  <span aria-hidden="true">{i + 1}</span>
                )}
                <span className="sr-only">
                  Case {i + 1}: {state}
                </span>
              </li>
            );
          })}
        </ol>
      </header>

      <main className="flex flex-col gap-4">
        {finished || !current ? (
          <Summary cases={CASES} results={results} headingRef={summaryRef} onRestart={restart} />
        ) : (
          <>
            <section
              aria-labelledby="case-title"
              className="rounded-sm border border-line bg-sheet px-4 py-4 sm:px-6 sm:py-5"
            >
              <p className="display inline-block bg-evidence px-2 py-0.5 text-sm font-bold tracking-wide uppercase">
                Case {index + 1} of {TOTAL}
              </p>
              <h2
                id="case-title"
                ref={titleRef}
                tabIndex={-1}
                className="display mt-2 text-3xl font-extrabold sm:text-4xl"
              >
                {current.title}
              </h2>
              <p className="mt-3 border-l-4 border-evidence pl-3 text-base sm:text-lg">
                <span className="display mr-2 text-sm font-bold tracking-wide text-ink-soft uppercase">
                  Trigger
                </span>
                <span className="font-medium">{current.trigger}</span>
              </p>
            </section>

            <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
              <div className="flex min-w-0 flex-col gap-4">
                <section
                  aria-labelledby="tree-heading"
                  className="rounded-sm border border-line bg-sheet"
                >
                  <div className="flex items-baseline justify-between gap-3 border-b border-line px-4 py-2.5">
                    <h3
                      id="tree-heading"
                      className="display text-sm font-bold tracking-wide uppercase"
                    >
                      Component tree
                    </h3>
                    <span className="text-xs font-medium text-ink-soft">
                      {marked.length} of {current.tree.length} marked
                    </span>
                  </div>
                  <div className="p-4">
                    {!verdict && (
                      <p id="tree-help" className="mb-3 text-sm text-ink-soft">
                        Mark every component that will re-render. Mark none if nothing will.
                      </p>
                    )}
                    <CaseTree
                      nodes={current.tree}
                      marked={marked}
                      verdicts={verdict ? verdict.verdicts : null}
                      onToggle={toggle}
                    />
                  </div>
                </section>

                {!verdict ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={run}
                      className="display inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-sm bg-ink px-6 text-lg font-bold tracking-wide text-sheet uppercase hover:bg-ink-soft sm:w-auto"
                    >
                      <Search aria-hidden="true" className="size-5" strokeWidth={2.5} />
                      Run the case
                    </button>
                    {labError && (
                      <p role="alert" className="text-sm font-medium text-wrong">
                        The lab could not run this case. Try again.
                      </p>
                    )}
                  </div>
                ) : (
                  <section
                    aria-labelledby="verdict-heading"
                    className={`rounded-sm border border-t-[6px] border-line bg-sheet ${
                      verdict.solved ? "border-t-cleared" : "border-t-wrong"
                    }`}
                  >
                    <div className="px-4 py-4 sm:px-5">
                      <h3
                        id="verdict-heading"
                        ref={verdictRef}
                        tabIndex={-1}
                        className={`display flex items-center gap-2 text-2xl font-extrabold ${
                          verdict.solved ? "text-cleared" : "text-wrong"
                        }`}
                      >
                        {verdict.solved ? (
                          <Check aria-hidden="true" className="size-6" strokeWidth={3} />
                        ) : (
                          <X aria-hidden="true" className="size-6" strokeWidth={3} />
                        )}
                        {verdict.solved ? "Verdict: case solved" : "Verdict: case not solved"}
                      </h3>
                      <p className="mt-2 text-sm font-medium text-ink-soft">
                        React rendered:{" "}
                        <span className="font-mono text-ink">
                          {verdict.rendered.length ? verdict.rendered.join(", ") : "nothing"}
                        </span>
                      </p>
                      <p className="mt-3">{current.explanation}</p>
                      <div className="mt-4 border-l-4 border-evidence bg-evidence-pale px-3 py-2.5">
                        <p className="display text-xs font-bold tracking-wide uppercase">
                          Rule to remember
                        </p>
                        <p className="mt-0.5 font-medium">{current.rule}</p>
                      </div>
                      <button
                        type="button"
                        onClick={next}
                        className="display mt-4 inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-sm bg-ink px-6 text-lg font-bold tracking-wide text-sheet uppercase hover:bg-ink-soft sm:w-auto"
                      >
                        {index + 1 >= TOTAL ? "See your score" : "Next case"}
                        <ArrowRight aria-hidden="true" className="size-5" strokeWidth={2.5} />
                      </button>
                    </div>
                  </section>
                )}
              </div>

              <CodeSheet code={current.code} />
            </div>
          </>
        )}
      </main>

      <footer className="mt-auto flex flex-wrap items-center justify-center gap-x-4 pt-2 text-sm text-ink-soft">
        <p>
          Built by{" "}
          <a href="https://sahilsiddiqui.xyz/" className="inline-block py-1 underline">
            Sahil Siddiqui
          </a>
          , senior frontend developer
        </p>
        <a
          href="https://github.com/funnyBonesWare/render-detective"
          className="inline-block py-1 underline"
        >
          Code
        </a>
      </footer>
    </div>
  );
}
