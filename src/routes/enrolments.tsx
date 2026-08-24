import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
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
import { useStore } from "@/lib/edualert/store";
import { pageHead } from "@/lib/edualert/head";

export const Route = createFileRoute("/enrolments")({
  head: () =>
    pageHead("Enrolments", "Enrol prototype students into courses or remove existing enrolments."),
  component: () => (
    <AppLayout allow={["admin"]}>
      <EnrolmentsPage />
    </AppLayout>
  ),
});

function EnrolmentsPage() {
  const { students, courses, enrolments, enrol, removeEnrolment } = useStore();
  const [studentId, setStudentId] = useState("");
  const [courseId, setCourseId] = useState("");

  return (
    <>
      <PageHeader
        title="Enrolments"
        description="Enrolment handling is demonstrated in the frontend and stored in your browser."
      />

      <SectionCard title="Enrol a student">
        <form
          className="grid items-end gap-3 sm:grid-cols-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!studentId || !courseId) {
              toast.error("Select both a student and a course.");
              return;
            }
            if (enrolments.some((en) => en.studentId === studentId && en.courseId === courseId)) {
              toast.error("This student is already enrolled in that course.");
              return;
            }
            enrol(studentId, courseId);
            toast.success("Enrolment saved to prototype data.");
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="es">Student</Label>
            <Select value={studentId} onValueChange={setStudentId}>
              <SelectTrigger id="es">
                <SelectValue placeholder="Select student" />
              </SelectTrigger>
              <SelectContent>
                {students.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name} ({s.studentId})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ec">Course</Label>
            <Select value={courseId} onValueChange={setCourseId}>
              <SelectTrigger id="ec">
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
          </div>
          <Button type="submit">Enrol student</Button>
        </form>
      </SectionCard>

      <div className="mt-4">
        <SectionCard title="Current enrolments">
          {enrolments.length ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Course</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {enrolments.map((en) => (
                    <TableRow key={en.id}>
                      <TableCell className="font-medium">
                        {students.find((s) => s.id === en.studentId)?.name ?? "—"}
                      </TableCell>
                      <TableCell>
                        {courses.find((c) => c.id === en.courseId)?.code ?? "—"}
                      </TableCell>
                      <TableCell>{en.status}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            removeEnrolment(en.id);
                            toast.success("Enrolment removed from prototype data.");
                          }}
                        >
                          Remove
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <EmptyState message="No enrolments recorded." />
          )}
        </SectionCard>
      </div>
    </>
  );
}
