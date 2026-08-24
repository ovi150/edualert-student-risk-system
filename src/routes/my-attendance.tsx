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
import { TrendChart } from "@/components/edualert/charts";
import { useStore } from "@/lib/edualert/store";
import { attendanceTrend } from "@/lib/edualert/derive";
import { pageHead } from "@/lib/edualert/head";

export const Route = createFileRoute("/my-attendance")({
  head: () =>
    pageHead("My Attendance", "Students review their recorded attendance history and percentage."),
  component: () => (
    <AppLayout allow={["student"]}>
      <MyAttendance />
    </AppLayout>
  ),
});

function MyAttendance() {
  const { students, currentUser, attendance } = useStore();
  const me = students.find((s) => s.id === currentUser?.linkedStudentId);
  if (!me) return <EmptyState message="No linked student record." />;
  const rows = attendance.filter((a) => a.studentId === me.id);

  return (
    <>
      <PageHeader title="My Attendance" description="Attendance recorded by your lecturers." />
      <div className="grid gap-4 sm:grid-cols-3">
        <DashboardCard label="Attendance" value={`${me.attendance}%`} />
        <DashboardCard
          label="Classes recorded"
          value={rows.length}
        />
        <DashboardCard
          label="Absences"
          value={rows.filter((r) => r.status === "Absent").length}
        />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <SectionCard title="Attendance trend">
          <TrendChart data={attendanceTrend([me])} dataKey="attendance" label="Attendance %" />
        </SectionCard>
        <SectionCard title="Attendance history">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>{r.date}</TableCell>
                    <TableCell>{r.status}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </SectionCard>
      </div>
    </>
  );
}
