import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/edualert/AppLayout";
import { DashboardCard, PageHeader, SectionCard } from "@/components/edualert/DashboardCard";
import { BarsChart, RiskDistributionChart } from "@/components/edualert/charts";
import { StudentTable } from "@/components/edualert/StudentTable";
import { useStore } from "@/lib/edualert/store";
import { avg, LEVELS, riskByCourse, riskDistribution } from "@/lib/edualert/derive";
import { pageHead } from "@/lib/edualert/head";

export const Route = createFileRoute("/risk-analytics")({
  head: () =>
    pageHead(
      "Risk Analytics",
      "Institutional distribution of academic risk levels, average risk scores and highest-risk students.",
    ),
  component: () => (
    <AppLayout allow={["management"]}>
      <RiskAnalytics />
    </AppLayout>
  ),
});

function RiskAnalytics() {
  const { students, courses, riskAssessments } = useStore();
  const top = [...students]
    .sort(
      (a, b) =>
        (riskAssessments.find((r) => r.studentId === b.id)?.totalScore ?? 0) -
        (riskAssessments.find((r) => r.studentId === a.id)?.totalScore ?? 0),
    )
    .slice(0, 10);

  return (
    <>
      <PageHeader
        title="Risk Analytics"
        description="How academic risk is distributed across the institution."
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <DashboardCard
          label="Average risk score"
          value={avg(riskAssessments.map((r) => r.totalScore))}
        />
        {LEVELS.map((l) => (
          <DashboardCard
            key={l}
            label={`${l} risk`}
            value={riskAssessments.filter((r) => r.riskLevel === l).length}
          />
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <SectionCard title="Risk distribution">
          <RiskDistributionChart data={riskDistribution(riskAssessments)} />
        </SectionCard>
        <SectionCard title="Average risk score by course">
          <BarsChart
            data={riskByCourse(students, courses, riskAssessments)}
            dataKey="avgScore"
            label="Average risk score"
            color="var(--risk-medium)"
          />
        </SectionCard>
      </div>

      <div className="mt-4">
        <SectionCard title="Highest risk students">
          <StudentTable students={top} courses={courses} risks={riskAssessments} />
        </SectionCard>
      </div>
    </>
  );
}
