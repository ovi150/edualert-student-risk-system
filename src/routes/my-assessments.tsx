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
import { DashboardCard, EmptyState, PageHeader, SectionCard } from "@/components/edualert/DashboardCard";
import { BarsChart } from "@/components/edualert/charts";
import { useStore } from "@/lib/edualert/store";
import { pageHead } from "@/lib/edualert/head";

export const Route = createFileRoute("/my-assessments")({
  head: () =>
    pageHead("My Assessments", "Students review their assessment results and current average."),
  component: () => (
    <AppLayout allow={["student"]}>
      <MyAssessments />
    </AppLayout>
  ),
});

function MyAssessments() {
  const { students, currentUser, assessments, assessmentResults } = useStore();
  const me = students.find((s) => s.id === currentUser?.linkedStudentId);
  if (!me) return <EmptyState message="No linked student record." />;
  const rows = assessmentResults.filter((r) => r.studentId === me.id);

  return (
    <>
      <PageHeader title="My Assessments" description="Results recorded by your lecturers." />
      <div className="grid gap-4 sm:grid-cols-3">
        <DashboardCard label="Assessment average" value={`${me.assessmentAverage}%`} />
        <DashboardCard label="Results recorded" value={rows.length} />
        <DashboardCard
          label="Highest mark"
          value={rows.length ? `${Math.max(...rows.map((r) => r.mark))}%` : "—"}
        />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <SectionCard title="Results">
          <BarsChart
            data={rows.map((r) => ({
              name: assessments.find((a) => a.id === r.assessmentId)?.name.replace(/ —.*/, "") ?? "—",
              mark: r.mark,
            }))}
            dataKey="mark"
            label="Mark"
          />
        </SectionCard>
        <SectionCard title="Assessment history">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Assessment</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Weight</TableHead>
                  <TableHead className="text-right">Mark</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r) => {
                  const a = assessments.find((x) => x.id === r.assessmentId);
                  return (
                    <TableRow key={r.id}>
                      <TableCell>{a?.name ?? "—"}</TableCell>
                      <TableCell>{a?.date ?? "—"}</TableCell>
                      <TableCell className="text-right">{a?.weight ?? 0}%</TableCell>
                      <TableCell className="text-right tabular-nums">{r.mark}</TableCell>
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
