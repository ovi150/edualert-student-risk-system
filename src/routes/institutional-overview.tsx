import { createFileRoute } from "@tanstack/react-router";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AppLayout } from "@/components/edualert/AppLayout";
import { DashboardCard, PageHeader, SectionCard } from "@/components/edualert/DashboardCard";
import { useStore } from "@/lib/edualert/store";
import { avg, LEVELS } from "@/lib/edualert/derive";
import { pageHead } from "@/lib/edualert/head";

export const Route = createFileRoute("/institutional-overview")({
  head: () =>
    pageHead(
      "Institutional Overview",
      "Course-level attendance, assessment, activity and risk summaries for university management.",
    ),
  component: () => (
    <AppLayout allow={["management"]}>
      <InstitutionalOverview />
    </AppLayout>
  ),
});

function InstitutionalOverview() {
  const { students, courses, riskAssessments, lecturers } = useStore();

  return (
    <>
      <PageHeader
        title="Institutional Overview"
        description="Cohort performance summarised by course from prototype data."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardCard label="Courses" value={courses.length} />
        <DashboardCard label="Students" value={students.length} />
        <DashboardCard label="Average attendance" value={`${avg(students.map((s) => s.attendance))}%`} />
        <DashboardCard
          label="Average activity"
          value={`${avg(students.map((s) => s.activityLevel))}%`}
        />
      </div>

      <div className="mt-4">
        <SectionCard title="Course summary">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Course</TableHead>
                  <TableHead>Lecturer</TableHead>
                  <TableHead className="text-right">Students</TableHead>
                  <TableHead className="text-right">Attendance</TableHead>
                  <TableHead className="text-right">Assessment</TableHead>
                  <TableHead className="text-right">Activity</TableHead>
                  {LEVELS.map((l) => (
                    <TableHead key={l} className="text-right">
                      {l}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {courses.map((c) => {
                  const cohort = students.filter((s) => s.courseId === c.id);
                  const risks = riskAssessments.filter((r) =>
                    cohort.some((s) => s.id === r.studentId),
                  );
                  return (
                    <TableRow key={c.id}>
                      <TableCell className="font-medium">
                        {c.code} — {c.name}
                      </TableCell>
                      <TableCell>{lecturers.find((l) => l.id === c.lecturerId)?.name ?? "—"}</TableCell>
                      <TableCell className="text-right tabular-nums">{cohort.length}</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {avg(cohort.map((s) => s.attendance))}%
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {avg(cohort.map((s) => s.assessmentAverage))}%
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {avg(cohort.map((s) => s.activityLevel))}%
                      </TableCell>
                      {LEVELS.map((l) => (
                        <TableCell key={l} className="text-right tabular-nums">
                          {risks.filter((r) => r.riskLevel === l).length}
                        </TableCell>
                      ))}
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </SectionCard>
      </div>
    </>
  );
}
