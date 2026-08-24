import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { useStore } from "@/lib/edualert/store";
import { pageHead } from "@/lib/edualert/head";

export const Route = createFileRoute("/assessments")({
  head: () =>
    pageHead(
      "Assessment Marks",
      "Review and edit validated assessment marks (0–100); weighted assessment averages and academic risk recalculate automatically.",
    ),
  component: () => (
    <AppLayout allow={["lecturer", "admin"]}>
      <AssessmentsPage />
    </AppLayout>
  ),
});

function AssessmentsPage() {
  const {
    courses,
    students,
    assessments,
    assessmentResults,
    saveAssessmentResult,
    currentUser,
  } = useStore();

  const visibleCourses =
    currentUser?.role === "lecturer"
      ? courses.filter((c) => c.lecturerId === currentUser.linkedLecturerId)
      : courses;

  const [courseId, setCourseId] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<{
    assessmentId: string;
    studentId: string;
    label: string;
    studentName: string;
  } | null>(null);
  const [markValue, setMarkValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  const rows = useMemo(() => {
    const courseIds = new Set(visibleCourses.map((c) => c.id));
    return students
      .filter((s) => courseIds.has(s.courseId))
      .filter((s) => courseId === "all" || s.courseId === courseId)
      .flatMap((s) => {
        const course = courses.find((c) => c.id === s.courseId);
        return assessments
          .filter((a) => a.courseId === s.courseId)
          .map((a) => ({
            key: `${a.id}-${s.id}`,
            assessment: a,
            student: s,
            course,
            mark:
              assessmentResults.find(
                (r) => r.assessmentId === a.id && r.studentId === s.id,
              )?.mark ?? null,
          }));
      })
      .filter((r) => {
        const q = query.trim().toLowerCase();
        if (!q) return true;
        return (
          r.student.name.toLowerCase().includes(q) ||
          r.student.studentId.toLowerCase().includes(q) ||
          r.assessment.name.toLowerCase().includes(q)
        );
      });
  }, [visibleCourses, students, courses, assessments, assessmentResults, courseId, query]);

  const openEdit = (row: (typeof rows)[number]) => {
    setEditing({
      assessmentId: row.assessment.id,
      studentId: row.student.id,
      label: row.assessment.name,
      studentName: row.student.name,
    });
    setMarkValue(row.mark === null ? "" : String(row.mark));
    setError(null);
  };

  const save = () => {
    if (!editing) return;
    const raw = markValue.trim();
    if (raw === "") {
      setError("Mark is required.");
      return;
    }
    const value = Number(raw);
    if (Number.isNaN(value) || value < 0 || value > 100) {
      setError("Mark must be between 0 and 100.");
      return;
    }
    saveAssessmentResult(editing.assessmentId, editing.studentId, value);
    toast.success(
      `Mark saved for ${editing.studentName}. Assessment average and academic risk recalculated.`,
    );
    setEditing(null);
  };

  return (
    <>
      <PageHeader
        title="Assessments"
        description="Edit assessment marks (0–100). Saving recalculates the student's weighted assessment average and academic risk."
      />

      <SectionCard title="Assessment records">
        <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="asc">Course</Label>
            <Select value={courseId} onValueChange={setCourseId}>
              <SelectTrigger id="asc">
                <SelectValue placeholder="All courses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All courses</SelectItem>
                {visibleCourses.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.code} — {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="asq">Search</Label>
            <Input
              id="asq"
              value={query}
              placeholder="Search by student name, student ID or assessment"
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        {rows.length ? (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Assessment</TableHead>
                  <TableHead>Student ID</TableHead>
                  <TableHead>Student Name</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead className="text-right">Weight</TableHead>
                  <TableHead className="text-right">Mark</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.key}>
                    <TableCell className="font-medium">{row.assessment.name}</TableCell>
                    <TableCell className="tabular-nums">{row.student.studentId}</TableCell>
                    <TableCell>
                      <Link
                        to="/students/$id"
                        params={{ id: row.student.studentId }}
                        className="text-primary underline-offset-4 hover:underline"
                      >
                        {row.student.name}
                      </Link>
                    </TableCell>
                    <TableCell>{row.course ? row.course.code : "—"}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {row.assessment.weight}%
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {row.mark === null ? "—" : row.mark}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="outline" onClick={() => openEdit(row)}>
                        Edit
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <EmptyState message="No assessment records match the current filters." />
        )}
      </SectionCard>

      <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit assessment mark</DialogTitle>
            <DialogDescription>
              {editing ? `${editing.label} — ${editing.studentName}` : ""}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="edit-mark">Mark (0–100)</Label>
            <Input
              id="edit-mark"
              type="number"
              min={0}
              max={100}
              value={markValue}
              aria-invalid={!!error}
              aria-describedby={error ? "edit-mark-error" : undefined}
              onChange={(e) => {
                setMarkValue(e.target.value);
                setError(null);
              }}
            />
            {error ? (
              <p id="edit-mark-error" role="alert" className="text-xs text-destructive">
                {error}
              </p>
            ) : null}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button onClick={save}>Save mark</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
