import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { EmptyState, PageHeader, SectionCard } from "@/components/edualert/DashboardCard";
import { RiskBadge } from "@/components/edualert/RiskBadge";
import { useStore } from "@/lib/edualert/store";
import type { AttendanceRecord } from "@/lib/edualert/types";
import { pageHead } from "@/lib/edualert/head";

export const Route = createFileRoute("/attendance")({
  head: () =>
    pageHead(
      "Attendance Recording",
      "Lecturers record present, absent and late attendance; attendance percentages and academic risk update immediately.",
    ),
  component: () => (
    <AppLayout allow={["lecturer", "admin"]}>
      <AttendancePage />
    </AppLayout>
  ),
});

const STATUSES: AttendanceRecord["status"][] = ["Present", "Absent", "Late"];

function AttendancePage() {
  const { courses, students, currentUser, saveAttendance, riskFor, attendance } = useStore();
  const visibleCourses =
    currentUser?.role === "lecturer"
      ? courses.filter((c) => c.lecturerId === currentUser.linkedLecturerId)
      : courses;
  const [courseId, setCourseId] = useState(visibleCourses[0]?.id ?? "");
  const [date, setDate] = useState("2026-08-31");
  const [entries, setEntries] = useState<Record<string, AttendanceRecord["status"]>>({});

  const cohort = students.filter((s) => s.courseId === courseId);
  const statusFor = (studentId: string): AttendanceRecord["status"] =>
    entries[studentId] ??
    attendance.find((a) => a.studentId === studentId && a.date === date)?.status ??
    "Present";

  return (
    <>
      <PageHeader
        title="Attendance"
        description="Record class attendance. Saving updates attendance percentages and recalculates academic risk."
      />

      <SectionCard title="Record attendance">
        <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:w-2/3">
          <div className="space-y-1.5">
            <Label htmlFor="ac">Course</Label>
            <Select value={courseId} onValueChange={setCourseId}>
              <SelectTrigger id="ac">
                <SelectValue placeholder="Select course" />
              </SelectTrigger>
              <SelectContent>
                {visibleCourses.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.code} — {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ad">Class date</Label>
            <Input id="ad" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
        </div>

        {cohort.length ? (
          <>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead className="text-right">Attendance %</TableHead>
                    <TableHead>Risk</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cohort.map((s) => {
                    const risk = riskFor(s.id);
                    return (
                      <TableRow key={s.id}>
                        <TableCell className="font-medium">{s.name}</TableCell>
                        <TableCell className="text-right tabular-nums">{s.attendance}%</TableCell>
                        <TableCell>{risk ? <RiskBadge level={risk.riskLevel} /> : "—"}</TableCell>
                        <TableCell>
                          <div
                            role="radiogroup"
                            aria-label={`Attendance status for ${s.name}`}
                            className="flex flex-wrap gap-1.5"
                          >
                            {STATUSES.map((status) => {
                              const active = statusFor(s.id) === status;
                              return (
                                <Button
                                  key={status}
                                  type="button"
                                  role="radio"
                                  aria-checked={active}
                                  size="sm"
                                  variant={active ? "default" : "outline"}
                                  onClick={() => setEntries({ ...entries, [s.id]: status })}
                                >
                                  {status}
                                </Button>
                              );
                            })}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                onClick={() => {
                  const payload: Record<string, AttendanceRecord["status"]> = {};
                  cohort.forEach((s) => {
                    payload[s.id] = statusFor(s.id);
                  });
                  saveAttendance(courseId, date, payload);
                  setEntries({});
                  toast.success("Attendance recorded successfully.");
                }}
              >
                Save attendance
              </Button>
              <Button variant="outline" onClick={() => setEntries({})}>
                Reset changes
              </Button>
            </div>
          </>
        ) : (
          <EmptyState message="Select a course with enrolled students." />
        )}
      </SectionCard>
    </>
  );
}
