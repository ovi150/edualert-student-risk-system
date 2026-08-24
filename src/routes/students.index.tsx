import { createFileRoute } from "@tanstack/react-router";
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
import { AppLayout } from "@/components/edualert/AppLayout";
import { PageHeader, SectionCard } from "@/components/edualert/DashboardCard";
import { StudentTable } from "@/components/edualert/StudentTable";
import { useStore } from "@/lib/edualert/store";
import { pageHead } from "@/lib/edualert/head";

export const Route = createFileRoute("/students/")({
  head: () =>
    pageHead(
      "Students",
      "Search, filter and manage the prototype student records monitored by EduAlert.",
    ),
  component: () => (
    <AppLayout allow={["admin", "lecturer"]}>
      <StudentsPage />
    </AppLayout>
  ),
});

function StudentsPage() {
  const { students, courses, riskAssessments, addStudent, currentUser } = useStore();
  const [query, setQuery] = useState("");
  const [course, setCourse] = useState("all");
  const [level, setLevel] = useState("all");
  const [sort, setSort] = useState("name");
  const [open, setOpen] = useState(false);

  const isLecturer = currentUser?.role === "lecturer";
  const myCourseIds = courses
    .filter((c) => c.lecturerId === currentUser?.linkedLecturerId)
    .map((c) => c.id);

  const list = useMemo(() => {
    const filtered = students
      .filter((s) => (isLecturer ? myCourseIds.includes(s.courseId) : true))
      .filter((s) => {
        const r = riskAssessments.find((x) => x.studentId === s.id);
        const q = query.trim().toLowerCase();
        return (
          (!q ||
            s.name.toLowerCase().includes(q) ||
            s.studentId.toLowerCase().includes(q) ||
            s.email.toLowerCase().includes(q)) &&
          (course === "all" || s.courseId === course) &&
          (level === "all" || r?.riskLevel === level)
        );
      });
    const score = (id: string) =>
      riskAssessments.find((r) => r.studentId === id)?.totalScore ?? 0;
    return [...filtered].sort((a, b) => {
      if (sort === "risk") return score(b.id) - score(a.id);
      if (sort === "attendance") return a.attendance - b.attendance;
      if (sort === "assessment") return a.assessmentAverage - b.assessmentAverage;
      return a.name.localeCompare(b.name);
    });
  }, [students, riskAssessments, query, course, level, sort, isLecturer, myCourseIds]);

  return (
    <>
      <PageHeader
        title={isLecturer ? "My Students" : "Students"}
        description="Prototype student records. Changes are saved to prototype data in your browser."
        actions={
          !isLecturer ? <Button onClick={() => setOpen(true)}>Add student</Button> : undefined
        }
      />

      <SectionCard title="Student register">
        <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5">
            <Label htmlFor="q">Search</Label>
            <Input
              id="q"
              placeholder="Name, ID or email"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="course">Course</Label>
            <Select value={course} onValueChange={setCourse}>
              <SelectTrigger id="course">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All courses</SelectItem>
                {courses.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.code}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="level">Risk level</Label>
            <Select value={level} onValueChange={setLevel}>
              <SelectTrigger id="level">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All levels</SelectItem>
                {["LOW", "MEDIUM", "HIGH", "CRITICAL"].map((l) => (
                  <SelectItem key={l} value={l}>
                    {l}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sort">Sort by</Label>
            <Select value={sort} onValueChange={setSort}>
              <SelectTrigger id="sort">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Name</SelectItem>
                <SelectItem value="risk">Risk score (highest)</SelectItem>
                <SelectItem value="attendance">Attendance (lowest)</SelectItem>
                <SelectItem value="assessment">Assessment (lowest)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <StudentTable students={list} courses={courses} risks={riskAssessments} />
      </SectionCard>

      <AddStudentDialog open={open} onOpenChange={setOpen} onSave={addStudent} />
    </>
  );
}

function AddStudentDialog({
  open,
  onOpenChange,
  onSave,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSave: ReturnType<typeof useStore>["addStudent"];
}) {
  const { courses } = useStore();
  const [form, setForm] = useState({
    studentId: "",
    name: "",
    email: "",
    courseId: "",
    year: "1",
    attendance: "80",
    assessmentAverage: "70",
    activityLevel: "70",
    participation: "70",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!form.studentId.trim()) next["studentId"] = "Student ID is required.";
    if (!form.name.trim()) next["name"] = "Name is required.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next["email"] = "A valid email is required.";
    if (!form.courseId) next["courseId"] = "Course is required.";
    setErrors(next);
    if (Object.keys(next).length) return;

    onSave({
      studentId: form.studentId.trim(),
      name: form.name.trim(),
      email: form.email.trim(),
      courseId: form.courseId,
      year: Number(form.year),
      attendance: Number(form.attendance),
      assessmentAverage: Number(form.assessmentAverage),
      activityLevel: Number(form.activityLevel),
      participation: Number(form.participation),
    });
    toast.success("Student saved to prototype data.");
    onOpenChange(false);
  };

  const field = (key: keyof typeof form, label: string, type = "text") => (
    <div className="space-y-1.5">
      <Label htmlFor={key}>{label}</Label>
      <Input
        id={key}
        type={type}
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        aria-invalid={!!errors[key]}
      />
      {errors[key] ? (
        <p role="alert" className="text-xs text-destructive">
          {errors[key]}
        </p>
      ) : null}
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add student</DialogTitle>
          <DialogDescription>Frontend demonstration only — no backend is used.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2" noValidate>
          {field("studentId", "Student ID")}
          {field("name", "Full name")}
          {field("email", "Email", "email")}
          <div className="space-y-1.5">
            <Label htmlFor="courseId">Course</Label>
            <Select
              value={form.courseId}
              onValueChange={(v) => setForm({ ...form, courseId: v })}
            >
              <SelectTrigger id="courseId">
                <SelectValue placeholder="Select course" />
              </SelectTrigger>
              <SelectContent>
                {courses.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.code} — {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors["courseId"] ? (
              <p role="alert" className="text-xs text-destructive">
                {errors["courseId"]}
              </p>
            ) : null}
          </div>
          {field("year", "Year", "number")}
          {field("attendance", "Attendance %", "number")}
          {field("assessmentAverage", "Assessment average %", "number")}
          {field("activityLevel", "Learning activity %", "number")}
          {field("participation", "Participation %", "number")}
          <DialogFooter className="sm:col-span-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Save student</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
