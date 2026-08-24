import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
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
import { PageHeader, SectionCard } from "@/components/edualert/DashboardCard";
import { useStore } from "@/lib/edualert/store";
import { avg } from "@/lib/edualert/derive";
import type { Course } from "@/lib/edualert/types";
import { pageHead } from "@/lib/edualert/head";

export const Route = createFileRoute("/courses")({
  head: () =>
    pageHead("Courses", "Manage prototype courses, assigned lecturers and cohort risk summaries."),
  component: () => (
    <AppLayout allow={["admin"]}>
      <CoursesPage />
    </AppLayout>
  ),
});

function CoursesPage() {
  const { courses, lecturers, students, riskAssessments, addCourse, updateCourse, deleteCourse } =
    useStore();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Course | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  return (
    <>
      <PageHeader
        title="Courses"
        description="Course records are stored in prototype data in your browser."
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setOpen(true);
            }}
          >
            Add course
          </Button>
        }
      />

      <SectionCard title="Course catalogue">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Course name</TableHead>
                <TableHead>Lecturer</TableHead>
                <TableHead className="text-right">Students</TableHead>
                <TableHead className="text-right">Avg attendance</TableHead>
                <TableHead className="text-right">Avg mark</TableHead>
                <TableHead className="text-right">At risk</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {courses.map((c) => {
                const cohort = students.filter((s) => s.courseId === c.id);
                const atRisk = riskAssessments.filter(
                  (r) =>
                    cohort.some((s) => s.id === r.studentId) &&
                    (r.riskLevel === "HIGH" || r.riskLevel === "CRITICAL"),
                ).length;
                return (
                  <TableRow key={c.id}>
                    <TableCell className="font-mono text-xs">{c.code}</TableCell>
                    <TableCell className="font-medium">{c.name}</TableCell>
                    <TableCell>{lecturers.find((l) => l.id === c.lecturerId)?.name ?? "—"}</TableCell>
                    <TableCell className="text-right tabular-nums">{cohort.length}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {avg(cohort.map((s) => s.attendance))}%
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {avg(cohort.map((s) => s.assessmentAverage))}%
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{atRisk}</TableCell>
                    <TableCell className="space-x-2 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setEditing(c);
                          setOpen(true);
                        }}
                      >
                        Edit
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setDeleteId(c.id)}>
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </SectionCard>

      <CourseDialog
        open={open}
        onOpenChange={setOpen}
        course={editing}
        onSave={(data) => {
          if (editing) {
            updateCourse(editing.id, data);
            toast.success("Course updated in prototype data.");
          } else {
            addCourse({ ...data, year: 2026 });
            toast.success("Course saved to prototype data.");
          }
          setOpen(false);
        }}
      />

      <AlertDialog open={!!deleteId} onOpenChange={(v) => !v && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this course?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the course and its enrolments from prototype data in your browser.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteId) deleteCourse(deleteId);
                setDeleteId(null);
                toast.success("Course deleted from prototype data.");
              }}
            >
              Delete course
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function CourseDialog({
  open,
  onOpenChange,
  course,
  onSave,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  course: Course | null;
  onSave: (data: { code: string; name: string; lecturerId: string }) => void;
}) {
  const { lecturers } = useStore();
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [lecturerId, setLecturerId] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [seeded, setSeeded] = useState<string | null>(null);

  if (open && seeded !== (course?.id ?? "new")) {
    setSeeded(course?.id ?? "new");
    setCode(course?.code ?? "");
    setName(course?.name ?? "");
    setLecturerId(course?.lecturerId ?? "");
    setErrors({});
  }
  if (!open && seeded !== null) setSeeded(null);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{course ? "Edit course" : "Add course"}</DialogTitle>
          <DialogDescription>Frontend demonstration only — no backend is used.</DialogDescription>
        </DialogHeader>
        <form
          className="space-y-3"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            const next: Record<string, string> = {};
            if (!code.trim()) next["code"] = "Course code is required.";
            if (!name.trim()) next["name"] = "Course name is required.";
            if (!lecturerId) next["lecturerId"] = "Lecturer is required.";
            setErrors(next);
            if (Object.keys(next).length) return;
            onSave({ code: code.trim().toUpperCase(), name: name.trim(), lecturerId });
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="cc">Course code</Label>
            <Input id="cc" value={code} onChange={(e) => setCode(e.target.value)} aria-invalid={!!errors["code"]} />
            {errors["code"] ? (
              <p role="alert" className="text-xs text-destructive">
                {errors["code"]}
              </p>
            ) : null}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cn">Course name</Label>
            <Input id="cn" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!errors["name"]} />
            {errors["name"] ? (
              <p role="alert" className="text-xs text-destructive">
                {errors["name"]}
              </p>
            ) : null}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cl">Lecturer</Label>
            <Select value={lecturerId} onValueChange={setLecturerId}>
              <SelectTrigger id="cl">
                <SelectValue placeholder="Select lecturer" />
              </SelectTrigger>
              <SelectContent>
                {lecturers.map((l) => (
                  <SelectItem key={l.id} value={l.id}>
                    {l.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors["lecturerId"] ? (
              <p role="alert" className="text-xs text-destructive">
                {errors["lecturerId"]}
              </p>
            ) : null}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Save course</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
