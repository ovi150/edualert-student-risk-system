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
import { PageHeader, SectionCard } from "@/components/edualert/DashboardCard";
import { useStore } from "@/lib/edualert/store";
import { avg } from "@/lib/edualert/derive";
import { pageHead } from "@/lib/edualert/head";

export const Route = createFileRoute("/lecturers")({
  head: () =>
    pageHead("Lecturers", "Prototype lecturer records, assigned courses and cohort indicators."),
  component: () => (
    <AppLayout allow={["admin"]}>
      <LecturersPage />
    </AppLayout>
  ),
});

function LecturersPage() {
  const { lecturers, courses, students, riskAssessments } = useStore();
  return (
    <>
      <PageHeader title="Lecturers" description="Teaching staff represented in the prototype data." />
      <SectionCard title="Lecturer register">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Courses</TableHead>
                <TableHead className="text-right">Students</TableHead>
                <TableHead className="text-right">Avg attendance</TableHead>
                <TableHead className="text-right">At risk</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lecturers.map((l) => {
                const own = courses.filter((c) => c.lecturerId === l.id);
                const ids = own.map((c) => c.id);
                const cohort = students.filter((s) => ids.includes(s.courseId));
                const atRisk = riskAssessments.filter(
                  (r) =>
                    cohort.some((s) => s.id === r.studentId) &&
                    (r.riskLevel === "HIGH" || r.riskLevel === "CRITICAL"),
                ).length;
                return (
                  <TableRow key={l.id}>
                    <TableCell className="font-medium">{l.name}</TableCell>
                    <TableCell className="break-all">{l.email}</TableCell>
                    <TableCell>{l.department}</TableCell>
                    <TableCell>{own.map((c) => c.code).join(", ") || "—"}</TableCell>
                    <TableCell className="text-right tabular-nums">{cohort.length}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {avg(cohort.map((s) => s.attendance))}%
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{atRisk}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </SectionCard>
    </>
  );
}
