import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { AppLayout } from "@/components/edualert/AppLayout";
import { DashboardCard, PageHeader, SectionCard } from "@/components/edualert/DashboardCard";
import { BarsChart, RiskDistributionChart, TrendChart } from "@/components/edualert/charts";
import { StudentTable } from "@/components/edualert/StudentTable";
import { useStore } from "@/lib/edualert/store";
import {
  assessmentTrend,
  attendanceTrend,
  avg,
  riskByCourse,
  riskDistribution,
} from "@/lib/edualert/derive";

export const Route = createFileRoute("/management/dashboard")({
  head: () => ({
    meta: [
      { title: "Management Dashboard — EduAlert" },
      {
        name: "description",
        content:
          "University management view of institutional risk distribution, attendance trends and academic performance analytics.",
      },
      { property: "og:title", content: "Management Dashboard — EduAlert" },
      {
        property: "og:description",
        content: "Institutional analytics to support academic planning and intervention.",
      },
    ],
  }),
  component: () => (
    <AppLayout allow={["management"]}>
      <ManagementDashboard />
    </AppLayout>
  ),
});

function ManagementDashboard() {
  const { students, courses, riskAssessments } = useStore();
  const [course, setCourse] = useState("all");
  const [level, setLevel] = useState("all");
  const [year, setYear] = useState("all");

  const atRisk = riskAssessments.filter(
    (r) => r.riskLevel === "HIGH" || r.riskLevel === "CRITICAL",
  );

  const filtered = students.filter((s) => {
    const r = riskAssessments.find((x) => x.studentId === s.id);
    return (
      (course === "all" || s.courseId === course) &&
      (level === "all" || r?.riskLevel === level) &&
      (year === "all" || String(s.year) === year)
    );
  });

  return (
    <>
      <PageHeader
        title="University Management Dashboard"
        description="Institutional academic risk analytics from the EduAlert frontend prototype."
        actions={
          <Button asChild variant="outline">
            <Link to="/reports">Open reports</Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <DashboardCard label="Total Students" value={students.length} />
        <DashboardCard
          label="Students At Risk"
          value={riskAssessments.filter((r) => r.riskLevel !== "LOW").length}
          hint="Medium and above"
        />
        <DashboardCard label="High / Critical" value={atRisk.length} />
        <DashboardCard
          label="Average Attendance"
          value={`${avg(students.map((s) => s.attendance))}%`}
        />
        <DashboardCard
          label="Average Assessment"
          value={`${avg(students.map((s) => s.assessmentAverage))}%`}
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <SectionCard title="Institutional Risk Distribution">
          <RiskDistributionChart data={riskDistribution(riskAssessments)} />
        </SectionCard>
        <SectionCard title="Risk by Course">
          <BarsChart
            data={riskByCourse(students, courses, riskAssessments)}
            dataKey="atRisk"
            label="At-risk students"
            color="var(--risk-high)"
          />
        </SectionCard>
        <SectionCard title="Attendance Trend">
          <TrendChart data={attendanceTrend(students)} dataKey="attendance" label="Attendance %" />
        </SectionCard>
        <SectionCard title="Assessment Trend">
          <TrendChart data={assessmentTrend(students)} dataKey="assessment" label="Assessment %" />
        </SectionCard>
      </div>

      <div className="mt-6">
        <SectionCard
          title="Institutional At-Risk Overview"
          description="Filter the cohort by course, risk level and year"
        >
          <div className="mb-4 grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="f-course">Course</Label>
              <Select value={course} onValueChange={setCourse}>
                <SelectTrigger id="f-course">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All courses</SelectItem>
                  {courses.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.code} — {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="f-level">Risk level</Label>
              <Select value={level} onValueChange={setLevel}>
                <SelectTrigger id="f-level">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All levels</SelectItem>
                  {["LOW", "MEDIUM", "HIGH", "CRITICAL"].map((l) => (
                    <SelectItem key={l} value={l}>
                      {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="f-year">Year</Label>
              <Select value={year} onValueChange={setYear}>
                <SelectTrigger id="f-year">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All years</SelectItem>
                  {[1, 2, 3].map((y) => (
                    <SelectItem key={y} value={String(y)}>
                      Year {y}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <StudentTable students={filtered} courses={courses} risks={riskAssessments} />
        </SectionCard>
      </div>
    </>
  );
}
