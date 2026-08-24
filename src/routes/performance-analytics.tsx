import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/edualert/AppLayout";
import { DashboardCard, PageHeader, SectionCard } from "@/components/edualert/DashboardCard";
import { BarsChart, TrendChart } from "@/components/edualert/charts";
import { useStore } from "@/lib/edualert/store";
import { assessmentTrend, attendanceTrend, avg, coursePerformance } from "@/lib/edualert/derive";
import { pageHead } from "@/lib/edualert/head";

export const Route = createFileRoute("/performance-analytics")({
  head: () =>
    pageHead(
      "Performance Analytics",
      "Institutional attendance, assessment and learning activity performance across courses and year levels.",
    ),
  component: () => (
    <AppLayout allow={["management"]}>
      <PerformanceAnalytics />
    </AppLayout>
  ),
});

function PerformanceAnalytics() {
  const { students, courses } = useStore();
  const byYear = [1, 2, 3].map((y) => {
    const cohort = students.filter((s) => s.year === y);
    return {
      name: `Year ${y}`,
      assessment: avg(cohort.map((s) => s.assessmentAverage)),
      attendance: avg(cohort.map((s) => s.attendance)),
    };
  });

  return (
    <>
      <PageHeader
        title="Performance Analytics"
        description="Academic performance indicators to support planning and intervention."
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardCard label="Average attendance" value={`${avg(students.map((s) => s.attendance))}%`} />
        <DashboardCard
          label="Average assessment"
          value={`${avg(students.map((s) => s.assessmentAverage))}%`}
        />
        <DashboardCard
          label="Average activity"
          value={`${avg(students.map((s) => s.activityLevel))}%`}
        />
        <DashboardCard
          label="Average participation"
          value={`${avg(students.map((s) => s.participation))}%`}
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <SectionCard title="Attendance trend">
          <TrendChart data={attendanceTrend(students)} dataKey="attendance" label="Attendance %" />
        </SectionCard>
        <SectionCard title="Assessment trend">
          <TrendChart data={assessmentTrend(students)} dataKey="assessment" label="Assessment %" />
        </SectionCard>
        <SectionCard title="Performance by course">
          <BarsChart data={coursePerformance(students, courses)} dataKey="assessment" label="Average mark" />
        </SectionCard>
        <SectionCard title="Performance by year level">
          <BarsChart data={byYear} dataKey="assessment" label="Average mark" color="var(--color-secondary)" />
        </SectionCard>
      </div>
    </>
  );
}
