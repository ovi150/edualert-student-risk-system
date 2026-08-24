import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AppLayout } from "@/components/edualert/AppLayout";
import { DashboardCard, PageHeader, SectionCard } from "@/components/edualert/DashboardCard";
import { BarsChart, RiskDistributionChart, TrendChart } from "@/components/edualert/charts";
import { StudentTable } from "@/components/edualert/StudentTable";
import { useStore } from "@/lib/edualert/store";
import {
  assessmentTrend,
  attendanceTrend,
  avg,
  coursePerformance,
  riskByCourse,
  riskDistribution,
} from "@/lib/edualert/derive";

export const Route = createFileRoute("/admin/dashboard")({
  head: () => ({
    meta: [
      { title: "Administrator Dashboard — EduAlert" },
      {
        name: "description",
        content:
          "Institution-wide academic risk KPIs, risk distribution, attendance trends and at-risk students for EduAlert administrators.",
      },
      { property: "og:title", content: "Administrator Dashboard — EduAlert" },
      {
        property: "og:description",
        content: "Monitor institutional academic risk across students and courses.",
      },
    ],
  }),
  component: () => (
    <AppLayout allow={["admin"]}>
      <AdminDashboard />
    </AppLayout>
  ),
});

function AdminDashboard() {
  const { students, courses, riskAssessments, recalcAll } = useStore();
  const atRisk = riskAssessments.filter(
    (r) => r.riskLevel === "HIGH" || r.riskLevel === "CRITICAL",
  );
  const atRiskStudents = students.filter((s) => atRisk.some((r) => r.studentId === s.id));

  return (
    <>
      <PageHeader
        title="Administrator Dashboard"
        description="Institutional academic risk overview generated from prototype data."
        actions={
          <Button
            onClick={() => {
              recalcAll();
              toast.success("Risk assessment recalculated for all students.");
            }}
          >
            Recalculate All Risks
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <DashboardCard label="Total Students" value={students.length} />
        <DashboardCard label="At-Risk Students" value={atRisk.length} hint="High or Critical" />
        <DashboardCard
          label="Average Attendance"
          value={`${avg(students.map((s) => s.attendance))}%`}
        />
        <DashboardCard
          label="Average Assessment"
          value={`${avg(students.map((s) => s.assessmentAverage))}%`}
        />
        <DashboardCard label="Active Courses" value={courses.length} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <SectionCard title="Risk Distribution" description="Students by current risk level">
          <RiskDistributionChart data={riskDistribution(riskAssessments)} />
        </SectionCard>
        <SectionCard title="Attendance Trend" description="Institutional weekly average">
          <TrendChart data={attendanceTrend(students)} dataKey="attendance" label="Attendance %" />
        </SectionCard>
        <SectionCard title="Assessment Performance" description="Average mark by course">
          <BarsChart data={coursePerformance(students, courses)} dataKey="assessment" label="Average mark" />
        </SectionCard>
        <SectionCard title="Risk by Course" description="High and critical risk students per course">
          <BarsChart
            data={riskByCourse(students, courses, riskAssessments)}
            dataKey="atRisk"
            label="At-risk students"
            color="var(--risk-high)"
          />
        </SectionCard>
      </div>

      <div className="mt-6">
        <SectionCard title="At-Risk Students" description="High and critical risk classifications">
          <StudentTable students={atRiskStudents} courses={courses} risks={riskAssessments} />
        </SectionCard>
      </div>
    </>
  );
}
