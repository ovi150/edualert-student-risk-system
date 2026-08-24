import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/edualert/AppLayout";
import { DashboardCard, EmptyState, PageHeader, SectionCard } from "@/components/edualert/DashboardCard";
import { RiskBadge } from "@/components/edualert/RiskBadge";
import { useStore } from "@/lib/edualert/store";
import { pageHead } from "@/lib/edualert/head";

export const Route = createFileRoute("/my-risk")({
  head: () =>
    pageHead(
      "My Risk Status",
      "Transparent explanation of how attendance, assessment and learning activity contribute to your academic risk score.",
    ),
  component: () => (
    <AppLayout allow={["student"]}>
      <MyRisk />
    </AppLayout>
  ),
});

function MyRisk() {
  const { students, currentUser, riskFor, rules } = useStore();
  const me = students.find((s) => s.id === currentUser?.linkedStudentId);
  if (!me) return <EmptyState message="No linked student record." />;
  const risk = riskFor(me.id);

  return (
    <>
      <PageHeader
        title="My Risk Status"
        description="Your risk level is calculated with transparent, rule-based scoring — it is not a prediction of failure."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardCard
          label="Risk level"
          value={risk ? <RiskBadge level={risk.riskLevel} /> : "—"}
        />
        <DashboardCard label="Risk score" value={risk ? `${risk.totalScore} / 100` : "—"} />
        <DashboardCard label="Attendance" value={`${me.attendance}%`} hint={`+${risk?.attendancePoints ?? 0} points`} />
        <DashboardCard
          label="Assessment"
          value={`${me.assessmentAverage}%`}
          hint={`+${risk?.assessmentPoints ?? 0} points`}
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <SectionCard title="How this score was calculated">
          {risk ? (
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                Attendance {me.attendance}% → +{risk.attendancePoints} points
              </li>
              <li>
                Assessment {me.assessmentAverage}% → +{risk.assessmentPoints} points
              </li>
              <li>
                Learning activity {me.activityLevel}% → +{risk.activityPoints} points
              </li>
              <li className="font-semibold text-foreground">
                Total risk score: {risk.totalScore} → {risk.riskLevel}
              </li>
            </ul>
          ) : (
            <EmptyState message="No risk assessment available." />
          )}
        </SectionCard>
        <SectionCard title="Reasons">
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
            {(risk?.reasons ?? []).map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-muted-foreground">
            Current risk-level boundaries: LOW ≤ {rules.boundaries.low}, MEDIUM ≤{" "}
            {rules.boundaries.medium}, HIGH ≤ {rules.boundaries.high}, CRITICAL above.
          </p>
        </SectionCard>
      </div>
    </>
  );
}
