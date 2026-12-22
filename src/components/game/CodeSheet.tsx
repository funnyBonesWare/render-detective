export function CodeSheet({ code }: { code: string }) {
  const lines = code.split("\n");
  return (
    <section
      aria-labelledby="code-heading"
      className="min-w-0 rounded-sm border border-line bg-sheet"
    >
      <div className="flex items-baseline justify-between gap-3 border-b border-line px-4 py-2.5">
        <h3 id="code-heading" className="display text-sm font-bold tracking-wide uppercase">
          Exhibit: the code
        </h3>
        <span className="font-mono text-xs text-ink-soft">App.jsx</span>
      </div>
      <pre
        tabIndex={0}
        aria-labelledby="code-heading"
        className="overflow-x-auto bg-tint py-3 font-mono text-[0.8125rem] leading-[1.6] -outline-offset-3"
      >
        <code className="block w-max min-w-full">
          {lines.map((line, i) => (
            <span key={i} className="flex pr-4">
              <span
                aria-hidden="true"
                className="w-10 shrink-0 pr-3 text-right text-ink-soft select-none"
              >
                {i + 1}
              </span>
              <span className="whitespace-pre">{line || " "}</span>
            </span>
          ))}
        </code>
      </pre>
      <p className="border-t border-line px-4 py-2.5 text-[0.8125rem] text-ink-soft">
        The lab runs this exact code in React, with a render counter added to each component.
      </p>
    </section>
  );
}
