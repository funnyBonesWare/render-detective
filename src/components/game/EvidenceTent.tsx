// The numbered folded marker placed next to a marked component.
export function EvidenceTent({
  number,
  settle = false,
  className = "",
}: {
  number?: number;
  settle?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 28"
      width="32"
      height="28"
      aria-hidden="true"
      className={`shrink-0 ${settle ? "tent-settle" : ""} ${className}`}
    >
      <ellipse cx="16" cy="25.5" rx="14" ry="2" className="fill-line" />
      <path
        d="M22 3 24.5 3 30.5 22 26 24.5Z"
        className="fill-evidence-deep stroke-ink"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path
        d="M3 24.5 8 3h14l4 21.5Z"
        className="fill-evidence stroke-ink"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      {number !== undefined && (
        <text
          x="14.6"
          y="19.5"
          textAnchor="middle"
          className="fill-ink"
          style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 13 }}
        >
          {number}
        </text>
      )}
    </svg>
  );
}
