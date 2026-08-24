import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AppLayout } from "@/components/edualert/AppLayout";
import { DashboardCard, PageHeader, SectionCard } from "@/components/edualert/DashboardCard";
import { BarsChart, TrendChart } from "@/components/edualert/charts";
import { StudentTable } from "@/components/edualert/StudentTable";
import { useStore } from "@/lib/edualert/store";
import {
  attendanceTrend,
  coursePerformance,
  LEVELS,
  riskByCourse,
} from "@/lib/edualert/derive";
import { exportCsv } from "@/lib/edualert/csv";
import { pageHead } from "@/lib/edualert/head";

export const Route = createFileRoute("/reports")({
  head: () =>
    pageHead(
      "Reports and Analytics",
      "Institutional risk summary, attendance, assessment and learning activity analysis with browser-side CSV export.",
    ),
  component: () => (
    <AppLayout allow={["admin", "lecturer", "management"]}>
      <ReportsPage />
    </AppLayout>
  ),
});

function ReportsPage() {
  const { students, courses, riskAssessments } = useStore();
  const atRisk = students.filter((s) => {
    const r = riskAssessments.find((x) => x.studentId === s.id);
    return r?.riskLevel === "HIGH" || r?.riskLevel === "CRITICAL";
  });

  const download = () => {
    const rows: (string | number)[][] = [
      [
        "Student ID",
        "Name",
        "Course",
        "Attendance %",
        "Assessment %",
        "Activity %",
        "Risk score",
        "Risk level",
      ],
      ...students.map((s) => {
        const r = riskAssessments.find((x) => x.studentId === s.id);
        return [
          s.studentId,
          s.name,
          courses.find((c) => c.id === s.courseId)?.code ?? "",
          s.attendance,
          s.assessmentAverage,
          s.activityLevel,
          r?.totalScore ?? 0,
          r?.riskLevel ?? "",
        ];
      }),
    ];
    exportCsv("edualert-risk-report.csv", rows);
    toast.success("CSV generated in your browser.");
  };

  return (
    <>
      <PageHeader
        title="Reports and Analytics"
        description="Generated from prototype data. CSV export is produced entirely in the browser."
        actions={<Button onClick={download}>Export CSV</Button>}
      />

      <SectionCard title="Institutional Risk Summary">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <DashboardCard label="Total Students" value={students.length} />
          {LEVELS.map((l) => (
            <DashboardCard
              key={l}
              label={l}
              value={riskAssessments.filter((r) => r.riskLevel === l).length}
            />
          ))}
        </div>
      </SectionCard>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <SectionCard title="Attendance Analysis" description="Weekly institutional average">
          <TrendChart data={attendanceTrend(students)} dataKey="attendance" label="Attendance %" />
        </SectionCard>
        <SectionCard title="Assessment Analysis" description="Average mark by course">
          <BarsChart data={coursePerformance(students, courses)} dataKey="assessment" label="Average mark" />
        </SectionCard>
        <SectionCard title="Learning Activity Analysis" description="Average activity by course">
          <BarsChart
            data={coursePerformance(students, courses)}
            dataKey="activity"
            label="Activity %"
            color="var(--color-secondary)"
          />
        </SectionCard>
        <SectionCard title="Risk by Course">
          <BarsChart
            data={riskByCourse(students, courses, riskAssessments)}
            dataKey="atRisk"
            label="At-risk students"
            color="var(--risk-high)"
          />
        </SectionCard>
      </div>

      <div className="mt-4">
        <SectionCard title="At-Risk Students" description="High and critical risk classifications">
          <StudentTable students={atRisk} courses={courses} risks={riskAssessments} />
        </SectionCard>
      </div>
    </>
  );
}
