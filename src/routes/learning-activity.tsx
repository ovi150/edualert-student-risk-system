import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

export const Route = createFileRoute("/learning-activity")({
  head: () =>
    pageHead(
      "Learning Activity",
      "Prototype learning activity data: weekly activity, login frequency and classroom participation.",
    ),
  component: () => (
    <AppLayout allow={["lecturer", "admin"]}>
      <LearningActivityPage />
    </AppLayout>
  ),
});

function LearningActivityPage() {
  const { students, learningActivity, courses, currentUser } = useStore();
  const visible =
    currentUser?.role === "lecturer"
      ? students.filter((s) =>
          courses
            .filter((c) => c.lecturerId === currentUser.linkedLecturerId)
            .some((c) => c.id === s.courseId),
        )
      : students;
  const [studentId, setStudentId] = useState(visible[0]?.id ?? "");
  const student = students.find((s) => s.id === studentId);
  const rows = learningActivity.filter((a) => a.studentId === studentId);

  return (
    <>
      <PageHeader
        title="Learning Activity"
        description="Prototype Learning Activity Data — not connected to any external LMS."
      />

      <SectionCard title="Select a student">
        <div className="space-y-1.5 sm:max-w-sm">
          <Label htmlFor="la-student">Student</Label>
          <Select value={studentId} onValueChange={setStudentId}>
            <SelectTrigger id="la-student">
              <SelectValue placeholder="Select student" />
            </SelectTrigger>
            <SelectContent>
              {visible.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </SectionCard>

      {student ? (
        <>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <DashboardCard label="Activity percentage" value={`${student.activityLevel}%`} />
            <DashboardCard
              label="Weekly activity (avg)"
              value={`${Math.round(rows.reduce((a, b) => a + b.activityPercent, 0) / (rows.length || 1))}%`}
            />
            <DashboardCard
              label="Login frequency"
              value={`${rows.reduce((a, b) => a + b.logins, 0)} logins`}
              hint="Across recorded weeks"
            />
            <DashboardCard label="Participation" value={`${student.participation}%`} />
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
                      <TableHead className="text-right">Participation</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rows
                      .slice()
                      .reverse()
                      .map((r) => (
                        <TableRow key={r.id}>
                          <TableCell>Week {r.week}</TableCell>
                          <TableCell className="text-right tabular-nums">
                            {r.activityPercent}%
                          </TableCell>
                          <TableCell className="text-right tabular-nums">{r.logins}</TableCell>
                          <TableCell className="text-right tabular-nums">
                            {r.participation}%
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </div>
            </SectionCard>
          </div>
        </>
      ) : (
        <div className="mt-4">
          <EmptyState message="No students available." />
        </div>
      )}
    </>
  );
}
