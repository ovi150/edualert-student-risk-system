import { createFileRoute, Link, useParams, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { BarsChart, TrendChart } from "@/components/edualert/charts";
import { RiskBadge } from "@/components/edualert/RiskBadge";
import { useStore } from "@/lib/edualert/store";
import { calculateAcademicRisk, generateRecommendations } from "@/lib/edualert/riskEngine";
import { pageHead } from "@/lib/edualert/head";

export const Route = createFileRoute("/students/$id")({
  head: () =>
    pageHead(
      "Student details",
      "Detailed academic indicators, risk calculation breakdown, activity and notifications for a prototype student.",
    ),
  component: () => (
    <AppLayout allow={["admin", "lecturer", "management"]}>
      <StudentProfile />
    </AppLayout>
  ),
});

function NotFound({ message }: { message: string }) {
  return (
    <SectionCard title="Student not found">
      <p className="text-sm text-muted-foreground">{message}</p>
      <Button asChild className="mt-4">
        <Link to="/students">Back to Students</Link>
      </Button>
    </SectionCard>
  );
}

function StudentProfile() {
  const { id } = useParams({ from: "/students/$id" });
  const router = useRouter();
  const store = useStore();
  const {
    students,
    courses,
    riskFor,
    riskHistory,
    attendance,
    assessments,
    assessmentResults,
    learningActivity,
    notifications,
    rules,
    updateStudent,
    recalcStudent,
    currentUser,
  } = store;
  const student =
    students.find((s) => s.studentId === id) ?? students.find((s) => s.id === id);
  const [draft, setDraft] = useState<{ attendance: string; activity: string } | null>(null);

  if (!student)
    return (
      <NotFound
        message={`No student matches the identifier "${id}" in the prototype dataset.`}
      />
    );

  const course = courses.find((c) => c.id === student.courseId);

  if (
    currentUser?.role === "lecturer" &&
    course?.lecturerId !== currentUser.linkedLecturerId
  )
    return (
      <NotFound message="This student is not enrolled in a course assigned to your account." />
    );

  const risk = riskFor(student.id) ?? calculateAcademicRisk(student, rules);
  const canEdit = currentUser?.role === "admin" || currentUser?.role === "lecturer";

  const attendanceRows = attendance.filter((a) => a.studentId === student.id);
  const resultRows = assessmentResults.filter((r) => r.studentId === student.id);
  const activityRows = learningActivity.filter((a) => a.studentId === student.id);
  const history = riskHistory.filter((r) => r.studentId === student.id).slice(0, 8);
  const studentNotifications = notifications
    .filter((n) => n.studentId === student.id)
    .slice(0, 6);
  const latestActivity = activityRows[activityRows.length - 1];

  const values = draft ?? {
    attendance: String(student.attendance),
    activity: String(student.activityLevel),
  };

  return (
    <>
      <div className="mb-4">
        <Button variant="outline" size="sm" onClick={() => router.history.back()}>
          ← Back
        </Button>
      </div>

      <PageHeader
        title={student.name}
        description={`${student.studentId} · ${course ? `${course.code} ${course.name}` : "No course"} · Year ${student.year}`}
        actions={
          <Button
            onClick={() => {
              const result = recalcStudent(student.id);
              toast.success(
                `Risk assessment recalculated — ${result?.riskLevel} (${result?.totalScore}/100).`,
              );
            }}
          >
            Recalculate Risk
          </Button>
        }
      />

      <SectionCard title="Academic Risk Overview">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <DashboardCard label="Attendance" value={`${student.attendance}%`} />
          <DashboardCard label="Assessment average" value={`${student.assessmentAverage}%`} />
          <DashboardCard label="Learning activity" value={`${student.activityLevel}%`} />
          <DashboardCard label="Risk score" value={`${risk.totalScore} / 100`} />
          <DashboardCard label="Risk level" value={<RiskBadge level={risk.riskLevel} />} />
        </div>
      </SectionCard>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <SectionCard title="Personal Information">
          <dl className="space-y-2 text-sm">
            {[
              ["Name", student.name],
              ["Student ID", student.studentId],
              ["Email", student.email],
              ["Course", course ? `${course.code} — ${course.name}` : "—"],
              ["Year", `Year ${student.year}`],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="text-right font-medium text-foreground">{v}</dd>
              </div>
            ))}
          </dl>
        </SectionCard>

        <SectionCard title="Academic Indicators">
          <dl className="space-y-2 text-sm">
            {[
              ["Attendance", `${student.attendance}%`],
              ["Assessment average", `${student.assessmentAverage}%`],
              ["Learning activity", `${student.activityLevel}%`],
              ["Participation", `${student.participation}%`],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="text-right font-medium tabular-nums text-foreground">{v}</dd>
              </div>
            ))}
          </dl>
          {canEdit ? (
            <form
              className="mt-4 space-y-3 border-t border-border pt-4"
              onSubmit={(e) => {
                e.preventDefault();
                const a = Number(values.attendance);
                const l = Number(values.activity);
                if ([a, l].some((n) => Number.isNaN(n) || n < 0 || n > 100)) {
                  toast.error("Values must be between 0 and 100.");
                  return;
                }
                updateStudent(student.id, { attendance: a, activityLevel: l });
                setDraft(null);
                toast.success("Indicators saved to prototype data and risk recalculated.");
              }}
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="att">Attendance %</Label>
                  <Input
                    id="att"
                    type="number"
                    min={0}
                    max={100}
                    value={values.attendance}
                    onChange={(e) => setDraft({ ...values, attendance: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="act">Learning activity %</Label>
                  <Input
                    id="act"
                    type="number"
                    min={0}
                    max={100}
                    value={values.activity}
                    onChange={(e) => setDraft({ ...values, activity: e.target.value })}
                  />
                </div>
              </div>
              <Button type="submit" variant="outline" size="sm">
                Save indicators
              </Button>
            </form>
          ) : null}
        </SectionCard>

        <SectionCard title="Risk Calculation Breakdown" description="Using the configured Risk Rules">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Indicator</TableHead>
                  <TableHead className="text-right">Value</TableHead>
                  <TableHead className="text-right">Points</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell>Attendance</TableCell>
                  <TableCell className="text-right tabular-nums">{student.attendance}%</TableCell>
                  <TableCell className="text-right tabular-nums">+{risk.attendancePoints}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Assessment performance</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {student.assessmentAverage}%
                  </TableCell>
                  <TableCell className="text-right tabular-nums">+{risk.assessmentPoints}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Learning activity</TableCell>
                  <TableCell className="text-right tabular-nums">{student.activityLevel}%</TableCell>
                  <TableCell className="text-right tabular-nums">+{risk.activityPoints}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Total risk score</TableCell>
                  <TableCell />
                  <TableCell className="text-right font-semibold tabular-nums">
                    {risk.totalScore} / 100
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
          <div className="mt-4 flex items-center gap-3 text-sm">
            <span className="text-muted-foreground">Final classification</span>
            <RiskBadge level={risk.riskLevel} />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Boundaries — LOW ≤ {rules.boundaries.low}, MEDIUM ≤ {rules.boundaries.medium}, HIGH ≤{" "}
            {rules.boundaries.high}, above is CRITICAL. Last evaluated{" "}
            {new Date(risk.evaluatedAt).toLocaleString()}.
          </p>
        </SectionCard>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <SectionCard title="Risk Factors" description="Derived from the student's current values">
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
            {risk.reasons.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard title="Recent Academic Activity" description="Prototype learning activity data">
          <dl className="space-y-2 text-sm">
            {[
              ["Latest week", latestActivity ? `Week ${latestActivity.week}` : "—"],
              [
                "Weekly learning activity",
                latestActivity ? `${latestActivity.activityPercent}%` : "—",
              ],
              ["Login frequency", latestActivity ? `${latestActivity.logins} logins` : "—"],
              ["Participation", latestActivity ? `${latestActivity.participation}%` : "—"],
              ["Attendance records", `${attendanceRows.length} recorded`],
              ["Assessment results", `${resultRows.length} recorded`],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="text-right font-medium tabular-nums text-foreground">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4">
            <TrendChart
              data={activityRows.map((a) => ({ name: `Wk ${a.week}`, activity: a.activityPercent }))}
              dataKey="activity"
              label="Activity %"
            />
          </div>
        </SectionCard>

        <SectionCard title="Attendance History">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {attendanceRows.map((a) => (
                  <TableRow key={a.id}>
                    <TableCell>{a.date}</TableCell>
                    <TableCell>{a.status}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </SectionCard>

        <SectionCard title="Assessment History">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Assessment</TableHead>
                  <TableHead className="text-right">Weight</TableHead>
                  <TableHead className="text-right">Mark</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {resultRows.map((r) => {
                  const a = assessments.find((x) => x.id === r.assessmentId);
                  return (
                    <TableRow key={r.id}>
                      <TableCell>{a?.name ?? "—"}</TableCell>
                      <TableCell className="text-right">{a?.weight ?? 0}%</TableCell>
                      <TableCell className="text-right tabular-nums">{r.mark}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </SectionCard>

        <SectionCard title="Risk History" description="Previous frontend risk evaluations">
          {history.length ? (
            <BarsChart
              data={history
                .slice()
                .reverse()
                .map((h, i) => ({ name: `#${i + 1}`, score: h.totalScore }))}
              dataKey="score"
              label="Risk score"
              color="var(--risk-medium)"
            />
          ) : (
            <EmptyState message="No previous evaluations recorded." />
          )}
        </SectionCard>

        <SectionCard title="Recent Notifications" description="Alerts raised for this student">
          {studentNotifications.length ? (
            <ul className="space-y-3 text-sm">
              {studentNotifications.map((n) => (
                <li key={n.id} className="border-b border-border pb-3 last:border-0 last:pb-0">
                  <p className="font-medium text-foreground">{n.title}</p>
                  <p className="text-muted-foreground">{n.message}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {new Date(n.createdAt).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState message="No notifications recorded for this student." />
          )}
        </SectionCard>
      </div>

      <div className="mt-4">
        <SectionCard title="Recommendations" description="Supportive guidance, not a prediction of failure">
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
            {generateRecommendations(student, risk.riskLevel).map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </SectionCard>
      </div>
    </>
  );
}
