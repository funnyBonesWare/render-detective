import { Check, EyeOff, ShieldCheck, X, type LucideIcon } from "lucide-react";
import type { TreeNode } from "@/game/cases";
import type { NodeVerdict } from "@/game/score";
import { EvidenceTent } from "./EvidenceTent";

const VERDICTS: Record<NodeVerdict, { word: string; Icon: LucideIcon; className: string }> = {
  caught: { word: "Caught", Icon: Check, className: "bg-evidence text-ink border-ink" },
  missed: { word: "Missed", Icon: EyeOff, className: "bg-wrong text-sheet border-wrong" },
  "wrongly-accused": {
    word: "Wrongly accused",
    Icon: X,
    className: "bg-sheet text-wrong border-wrong",
  },
  cleared: {
    word: "Cleared",
    Icon: ShieldCheck,
    className: "bg-cleared text-sheet border-cleared",
  },
};

export function VerdictBadge({ verdict }: { verdict: NodeVerdict }) {
  const { word, Icon, className } = VERDICTS[verdict];
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-sm border-[1.5px] px-1.5 py-0.5 text-[0.8125rem] leading-5 font-semibold whitespace-nowrap ${className}`}
    >
      <Icon aria-hidden="true" className="size-3.5" strokeWidth={2.75} />
      {word}
    </span>
  );
}

interface Props {
  nodes: TreeNode[];
  marked: string[];
  verdicts: Record<string, NodeVerdict> | null;
  onToggle: (id: string) => void;
}

export function CaseTree({ nodes, marked, verdicts, onToggle }: Props) {
  const roots = nodes.filter((n) => n.parent === null);

  const renderNode = (node: TreeNode) => {
    const children = nodes.filter((n) => n.parent === node.id);
    const position = marked.indexOf(node.id);
    const isMarked = position >= 0;
    const verdict = verdicts?.[node.id];

    const label = (
      <>
        <span className="min-w-0 font-mono text-[0.9375rem] font-medium break-all">{node.id}</span>
        {node.memo && (
          <span className="shrink-0 rounded-sm border border-ink-soft px-1 font-mono text-xs leading-4 text-ink-soft">
            memo
          </span>
        )}
      </>
    );

    return (
      <li key={node.id}>
        {verdicts ? (
          <div
            data-node={node.id}
            className="flex min-h-12 flex-wrap items-center gap-x-2 gap-y-1 rounded-sm border-[1.5px] border-ink bg-sheet px-3 py-2"
          >
            {label}
            {isMarked && <EvidenceTent number={position + 1} />}
            <span className="sr-only">
              {isMarked ? ", you marked it:" : ", you left it unmarked:"}
            </span>
            <span className="ml-auto">{verdict && <VerdictBadge verdict={verdict} />}</span>
          </div>
        ) : (
          <button
            type="button"
            data-node={node.id}
            aria-pressed={isMarked}
            onClick={() => onToggle(node.id)}
            className={`flex min-h-12 w-full cursor-pointer items-center gap-2 rounded-sm border-[1.5px] border-ink px-3 py-2 text-left hover:bg-evidence-pale ${
              isMarked ? "bg-evidence-pale" : "bg-sheet"
            }`}
          >
            {label}
            <span className="ml-auto flex h-7 items-center">
              {isMarked ? (
                <>
                  <EvidenceTent number={position + 1} settle />
                  <span className="sr-only">, evidence marker {position + 1}</span>
                </>
              ) : (
                <span className="text-xs font-medium text-ink-soft">Mark</span>
              )}
            </span>
          </button>
        )}
        {children.length > 0 && <ul>{children.map(renderNode)}</ul>}
      </li>
    );
  };

  return <ul className="tree">{roots.map(renderNode)}</ul>;
}
