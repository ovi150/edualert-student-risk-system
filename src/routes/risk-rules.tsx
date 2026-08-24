import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AppLayout } from "@/components/edualert/AppLayout";
import { PageHeader, SectionCard } from "@/components/edualert/DashboardCard";
import { useStore } from "@/lib/edualert/store";
import { DEFAULT_RISK_RULES } from "@/lib/edualert/riskEngine";
import type { Band, RiskRules } from "@/lib/edualert/types";
import { pageHead } from "@/lib/edualert/head";

export const Route = createFileRoute("/risk-rules")({
  head: () =>
    pageHead(
      "Risk Rules",
      "Configure the attendance, assessment, activity thresholds and risk-level boundaries used by the EduAlert risk engine.",
    ),
  component: () => (
    <AppLayout allow={["admin"]}>
      <RiskRulesPage />
    </AppLayout>
  ),
});

type Key = "attendance" | "assessment" | "activity";

function RiskRulesPage() {
  const { rules, setRules, resetRules, recalcAll } = useStore();
  const [draft, setDraft] = useState<RiskRules>(rules);
  const [errors, setErrors] = useState<string[]>([]);

  const update = (key: Key, index: number, field: keyof Band, value: string) => {
    const bands = draft[key].map((b, i) =>
      i === index ? { ...b, [field]: Number(value) } : b,
    );
    setDraft({ ...draft, [key]: bands });
  };

  const validate = (r: RiskRules): string[] => {
    const problems: string[] = [];
    (["attendance", "assessment", "activity"] as Key[]).forEach((key) => {
      const bands = r[key];
      bands.forEach((b) => {
        if (b.min < 0 || b.min > 100) problems.push(`${key}: thresholds must be between 0 and 100.`);
        if (b.points < 0 || b.points > 100) problems.push(`${key}: points must be between 0 and 100.`);
      });
      for (let i = 1; i < bands.length; i++) {
        if ((bands[i]?.min ?? 0) >= (bands[i - 1]?.min ?? 0))
          problems.push(`${key}: thresholds must be in descending order.`);
      }
    });
    const { low, medium, high } = r.boundaries;
    if (!(low < medium && medium < high && high < 100))
      problems.push("Risk-level boundaries must satisfy low < medium < high < 100.");
    return [...new Set(problems)];
  };

  const bandEditor = (key: Key, title: string) => (
    <SectionCard title={title} description="Higher thresholds are checked first">
      <div className="space-y-3">
        {draft[key].map((b, i) => (
          <div key={`${key}-${i}`} className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor={`${key}-min-${i}`}>Minimum value (%)</Label>
              <Input
                id={`${key}-min-${i}`}
                type="number"
                value={b.min}
                onChange={(e) => update(key, i, "min", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`${key}-pts-${i}`}>Risk points</Label>
              <Input
                id={`${key}-pts-${i}`}
                type="number"
                value={b.points}
                onChange={(e) => update(key, i, "points", e.target.value)}
              />
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  );

  return (
    <>
      <PageHeader
        title="Risk Rules"
        description="Risk rules are configured locally for this prototype."
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => {
                resetRules();
                setDraft(DEFAULT_RISK_RULES);
                setErrors([]);
                toast.success("Default risk rules restored.");
              }}
            >
              Reset Default Rules
            </Button>
            <Button
              onClick={() => {
                const problems = validate(draft);
                setErrors(problems);
                if (problems.length) {
                  toast.error("Risk rules are not valid.");
                  return;
                }
                setRules(draft);
                toast.success("Risk rules updated.");
              }}
            >
              Save Risk Rules
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                recalcAll();
                toast.success("Risk assessment recalculated for all students.");
              }}
            >
              Recalculate All Risks
            </Button>
          </>
        }
      />

      {errors.length ? (
        <div
          role="alert"
          className="mb-4 rounded-md border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
        >
          <ul className="list-disc space-y-1 pl-5">
            {errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        {bandEditor("attendance", "Attendance thresholds")}
        {bandEditor("assessment", "Assessment thresholds")}
        {bandEditor("activity", "Learning activity thresholds")}
        <SectionCard title="Risk-level boundaries" description="Total score is capped at 100 points">
          <div className="grid gap-3 sm:grid-cols-3">
            {(["low", "medium", "high"] as const).map((key) => (
              <div key={key} className="space-y-1.5">
                <Label htmlFor={`b-${key}`}>
                  {key === "low" ? "LOW up to" : key === "medium" ? "MEDIUM up to" : "HIGH up to"}
                </Label>
                <Input
                  id={`b-${key}`}
                  type="number"
                  value={draft.boundaries[key]}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      boundaries: { ...draft.boundaries, [key]: Number(e.target.value) },
                    })
                  }
                />
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Scores above the HIGH boundary are classified as CRITICAL.
          </p>
        </SectionCard>
      </div>
    </>
  );
}
