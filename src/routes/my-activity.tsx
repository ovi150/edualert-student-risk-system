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
import { pageHead } from "@/lib/edualert/head";

export const Route = createFileRoute("/my-activity")({
  head: () =>
    pageHead(
      "My Learning Activity",
      "Prototype learning activity data: weekly activity, login frequency and participation.",
    ),
  component: () => (
    <AppLayout allow={["student"]}>
      <MyActivity />
    </AppLayout>
  ),
});

function MyActivity() {
  const { students, currentUser, learningActivity } = useStore();
  const me = students.find((s) => s.id === currentUser?.linkedStudentId);
  if (!me) return <EmptyState message="No linked student record." />;
  const rows = learningActivity.filter((a) => a.studentId === me.id);

  return (
    <>
      <PageHeader
        title="My Learning Activity"
        description="Prototype Learning Activity Data — no external LMS is connected."
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <DashboardCard label="Activity level" value={`${me.activityLevel}%`} />
        <DashboardCard label="Participation" value={`${me.participation}%`} />
        <DashboardCard
          label="Total logins"
          value={rows.reduce((a, b) => a + b.logins, 0)}
        />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <SectionCard title="Weekly activity">
          <TrendChart
            data={rows.map((r) => ({ name: `Wk ${r.week}`, activity: r.activityPercent }))}
            dataKey="activity"
            label="Activity %"
          />
        </SectionCard>
        <SectionCard title="Recent activity">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Week</TableHead>
                  <TableHead className="text-right">Activity</TableHead>
                  <TableHead className="text-right">Logins</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows
                  .slice()
                  .reverse()
                  .map((r) => (
                    <TableRow key={r.id}>
                      <TableCell>Week {r.week}</TableCell>
                      <TableCell className="text-right tabular-nums">{r.activityPercent}%</TableCell>
                      <TableCell className="text-right tabular-nums">{r.logins}</TableCell>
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
