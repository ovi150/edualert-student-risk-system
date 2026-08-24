import { Link } from "@tanstack/react-router";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { RiskBadge } from "./RiskBadge";
import { EmptyState } from "./DashboardCard";
import type { Course, RiskAssessment, Student } from "@/lib/edualert/types";

export function StudentTable({
  students,
  courses,
  risks,
}: {
  students: Student[];
  courses: Course[];
  risks: RiskAssessment[];
}) {
  if (!students.length) return <EmptyState message="No students match the current filters." />;
  return (
    <div className="w-full overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Student ID</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Course</TableHead>
            <TableHead className="text-right">Attendance</TableHead>
            <TableHead className="text-right">Assessment</TableHead>
            <TableHead className="text-right">Activity</TableHead>
            <TableHead className="text-right">Risk Score</TableHead>
            <TableHead>Risk Level</TableHead>
            <TableHead className="text-right">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {students.map((s) => {
            const risk = risks.find((r) => r.studentId === s.id);
            const course = courses.find((c) => c.id === s.courseId);
            return (
              <TableRow key={s.id}>
                <TableCell className="font-mono text-xs">{s.studentId}</TableCell>
                <TableCell className="font-medium">{s.name}</TableCell>
                <TableCell>{course ? `${course.code}` : "—"}</TableCell>
                <TableCell className="text-right tabular-nums">{s.attendance}%</TableCell>
                <TableCell className="text-right tabular-nums">{s.assessmentAverage}%</TableCell>
                <TableCell className="text-right tabular-nums">{s.activityLevel}%</TableCell>
                <TableCell className="text-right tabular-nums">{risk?.totalScore ?? "—"}</TableCell>
                <TableCell>{risk ? <RiskBadge level={risk.riskLevel} /> : "—"}</TableCell>
                <TableCell className="text-right">
                  <Button asChild variant="outline" size="sm">
                    <Link to="/students/$id" params={{ id: s.studentId }}>
                      View Student
                    </Link>
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
