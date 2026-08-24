import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/edualert/AppLayout";
import { DashboardCard, EmptyState, PageHeader, SectionCard } from "@/components/edualert/DashboardCard";
import { BarsChart } from "@/components/edualert/charts";
import { RiskBadge } from "@/components/edualert/RiskBadge";
import { notificationsFor, useStore } from "@/lib/edualert/store";
import { generateRecommendations } from "@/lib/edualert/riskEngine";

export const Route = createFileRoute("/student/dashboard")({
  head: () => ({
    meta: [
      { title: "Student Dashboard — EduAlert" },
      {
        name: "description",
        content:
          "Students view their attendance, assessment results, learning activity, academic risk status and supportive recommendations.",
      },
      { property: "og:title", content: "Student Dashboard — EduAlert" },
      {
        property: "og:description",
        content: "Understand your academic risk indicators and what to do next.",
      },
    ],
  }),
  component: () => (
    <AppLayout allow={["student"]}>
      <StudentDashboard />
    </AppLayout>
  ),
});

function StudentDashboard() {
  const { students, currentUser, riskFor, notifications, assessments, assessmentResults } =
    useStore();
  const me = students.find((s) => s.id === currentUser?.linkedStudentId);
  if (!me) return <EmptyState message="No linked student record for this demo user." />;
  const risk = riskFor(me.id);
  const mine = notificationsFor(notifications, "student", me.id).slice(0, 5);
  const results = assessmentResults
    .filter((r) => r.studentId === me.id)
    .map((r) => ({
      name: assessments.find((a) => a.id === r.assessmentId)?.name.replace(/ —.*/, "") ?? "Assessment",
      mark: r.mark,
    }));

  return (
    <>
      <PageHeader
        title={`Welcome back, ${me.name}.`}
        description="Your academic indicators are calculated from prototype data using transparent rules."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardCard
          label="Academic Risk"
          value={
            risk ? (
              <span className="flex items-center gap-2">
                <RiskBadge level={risk.riskLevel} />
              </span>
            ) : (
              "—"
            )
          }
          hint={risk ? `Risk score ${risk.totalScore} / 100` : undefined}
        />
        <DashboardCard label="Attendance" value={`${me.attendance}%`} />
        <DashboardCard label="Assessment Average" value={`${me.assessmentAverage}%`} />
        <DashboardCard label="Learning Activity" value={`${me.activityLevel}%`} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <SectionCard title="Academic Performance" description="Your assessment results">
          {results.length ? (
            <BarsChart data={results} dataKey="mark" label="Mark" />
          ) : (
            <EmptyState message="No assessment results recorded yet." />
          )}
        </SectionCard>
        <SectionCard title="Risk Explanation" description="Why this risk level was calculated">
          {risk ? (
            <div className="space-y-3 text-sm">
              <p className="text-muted-foreground">
                Attendance +{risk.attendancePoints} · Assessment +{risk.assessmentPoints} · Activity
                +{risk.activityPoints} = <strong className="text-foreground">{risk.totalScore}</strong>{" "}
                points
              </p>
              <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
                {risk.reasons.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
          ) : (
            <EmptyState message="No risk assessment available." />
          )}
        </SectionCard>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <SectionCard title="Recommendations" description="Supportive next steps — not a prediction of failure">
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
            {generateRecommendations(me, risk?.riskLevel ?? "LOW").map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </SectionCard>
        <SectionCard title="Notifications">
          <ul className="space-y-3">
            {mine.map((n) => (
              <li key={n.id} className="rounded-md border border-border p-3">
                <p className="text-sm font-medium text-foreground">{n.title}</p>
                <p className="text-sm text-muted-foreground">{n.message}</p>
              </li>
            ))}
            {mine.length === 0 ? (
              <li className="text-sm text-muted-foreground">No notifications yet.</li>
            ) : null}
          </ul>
        </SectionCard>
      </div>
    </>
  );
}
