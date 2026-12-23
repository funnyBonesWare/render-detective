# Render Detective

A puzzle game for React developers: guess which components re-render, then see what React actually did.

Play it at https://render-detective.sahilsiddiqui.xyz

## How it plays

- Eight cases, each a small component tree with one state change to trigger.
- Mark the components you expect to re-render, then run the case.
- Each verdict says what you caught, missed, wrongly accused or cleared, with a short explanation.
- A score out of eight at the end; a case counts only if every node is right.

## How the verdict works

Each case is made of real React components that call `track(name)` in their body. When you run a case, `src/game/lab.tsx` mounts it in a hidden React root, resets the render counts after mount, fires the trigger, and reports the names React called. Nothing stores the answers, so the verdict is whatever React did. The lab does not use StrictMode, because it would double every render and skew the counts, and it runs without React Compiler, because that would add memoisation the code on screen does not have.

## The eight cases

1. **The Innocent Child**: a parent re-rendering also re-renders plain children, even ones with no props.
2. **The Memo Alibi**: `memo` skips a child whose props have not changed; children without `memo` get no such check.
3. **The Inline Object**: an object written inside the parent is new on every render.
4. **The Two Callbacks**: a new inline function defeats `memo`; `useCallback` keeps the same one.
5. **The Quiet Children**: a wrapper's own state does not re-render the children it was handed.
6. **The Context Leak**: a context change reaches its consumers, even below a `memo` component.
7. **State Moved Down**: state in one component only renders that component and what sits below it.
8. **Same Value**: setting state to the value it already holds renders nothing.

## Run locally

Install Bun, then run `bun install`, `bun run dev`, `bun run test` or `bun run build`.

## Add a case

Add an entry to `CASES` in `src/game/cases.tsx` with a title, trigger text, tree, code string, explanation, rule and a `Scene`. Components in the scene call `track(name)` in their body, and the scene renders one element with `data-trigger`: the lab clicks it, or types its `data-trigger` text into it if it is an input. Keep the code string equal to the components minus the `track` lines, then update `src/test/game.test.tsx` with the names that should render.

## Author

Built by [Sahil Siddiqui](https://sahilsiddiqui.xyz/), senior frontend developer.
