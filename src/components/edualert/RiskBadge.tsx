import type { RiskLevel } from "@/lib/edualert/types";
import { cn } from "@/lib/utils";

const styles: Record<RiskLevel, string> = {
  LOW: "bg-risk-low-soft text-risk-low border-risk-low/30",
  MEDIUM: "bg-risk-medium-soft text-risk-medium border-risk-medium/30",
  HIGH: "bg-risk-high-soft text-risk-high border-risk-high/30",
  CRITICAL: "bg-risk-critical-soft text-risk-critical border-risk-critical/40",
};

const glyph: Record<RiskLevel, string> = {
  LOW: "●",
  MEDIUM: "◆",
  HIGH: "▲",
  CRITICAL: "■",
};

export function RiskBadge({ level, className }: { level: RiskLevel; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide",
        styles[level],
        className,
      )}
    >
      <span aria-hidden="true">{glyph[level]}</span>
      {level}
    </span>
  );
}

export const RISK_COLORS: Record<RiskLevel, string> = {
  LOW: "var(--risk-low)",
  MEDIUM: "var(--risk-medium)",
  HIGH: "var(--risk-high)",
  CRITICAL: "var(--risk-critical)",
};
