import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AppLayout } from "@/components/edualert/AppLayout";
import { DashboardCard, PageHeader, SectionCard } from "@/components/edualert/DashboardCard";
import { RiskDistributionChart, TrendChart } from "@/components/edualert/charts";
import { StudentTable } from "@/components/edualert/StudentTable";
import { notificationsFor, useStore } from "@/lib/edualert/store";
import { attendanceTrend, avg, riskDistribution } from "@/lib/edualert/derive";

export const Route = createFileRoute("/lecturer/dashboard")({
  head: () => ({
    meta: [
      { title: "Lecturer Dashboard — EduAlert" },
      {
        name: "description",
        content:
          "Lecturer view of assigned students, attendance, assessment averages and academic risk in the EduAlert prototype.",
      },
      { property: "og:title", content: "Lecturer Dashboard — EduAlert" },
      {
        property: "og:description",
        content: "Track assigned students and recalculate academic risk.",
      },
    ],
  }),
  component: () => (
    <AppLayout allow={["lecturer"]}>
      <LecturerDashboard />
    </AppLayout>
  ),
});

function LecturerDashboard() {
  const store = useStore();
  const { students, courses, riskAssessments, currentUser, notifications, recalcAll } = store;
  const myCourses = courses.filter((c) => c.lecturerId === currentUser?.linkedLecturerId);
  const myCourseIds = myCourses.map((c) => c.id);
  const myStudents = students.filter((s) => myCourseIds.includes(s.courseId));
  const myRisks = riskAssessments.filter((r) => myStudents.some((s) => s.id === r.studentId));
  const attention = myStudents.filter((s) => {
    const r = myRisks.find((x) => x.studentId === s.id);
    return r?.riskLevel === "HIGH" || r?.riskLevel === "CRITICAL";
  });
  const recent = notificationsFor(notifications, "lecturer").slice(0, 5);

  return (
    <>
      <PageHeader
        title="Lecturer Dashboard"
        description={`Assigned courses: ${myCourses.map((c) => c.code).join(", ") || "none"}.`}
        actions={
          <Button
            onClick={() => {
              recalcAll();
              toast.success("Risk assessment recalculated.");
            }}
          >
            Recalculate Risk
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardCard label="My Students" value={myStudents.length} />
        <DashboardCard
          label="Attendance Today"
          value={`${avg(myStudents.map((s) => s.attendance))}%`}
          hint="Prototype average"
        />
        <DashboardCard label="At-Risk Students" value={attention.length} />
        <DashboardCard
          label="Average Assessment"
          value={`${avg(myStudents.map((s) => s.assessmentAverage))}%`}
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <SectionCard title="Attendance Trend">
          <TrendChart data={attendanceTrend(myStudents)} dataKey="attendance" label="Attendance %" />
        </SectionCard>
        <SectionCard title="Risk Distribution">
          <RiskDistributionChart data={riskDistribution(myRisks)} />
        </SectionCard>
      </div>

      <div className="mt-6 grid gap-4">
        <SectionCard
          title="Students Requiring Attention"
          description="High and critical risk students in your courses"
        >
          <StudentTable students={attention} courses={courses} risks={riskAssessments} />
        </SectionCard>
        <SectionCard title="Recent Notifications">
          <ul className="space-y-3">
            {recent.map((n) => (
              <li key={n.id} className="rounded-md border border-border p-3">
                <p className="text-sm font-medium text-foreground">{n.title}</p>
                <p className="text-sm text-muted-foreground">{n.message}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {new Date(n.createdAt).toLocaleString()}
                </p>
              </li>
            ))}
            {recent.length === 0 ? (
              <li className="text-sm text-muted-foreground">No notifications yet.</li>
            ) : null}
          </ul>
        </SectionCard>
      </div>
    </>
  );
}
