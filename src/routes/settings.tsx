import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { AppLayout } from "@/components/edualert/AppLayout";
import { PageHeader, SectionCard } from "@/components/edualert/DashboardCard";
import { useStore } from "@/lib/edualert/store";
import { pageHead } from "@/lib/edualert/head";

export const Route = createFileRoute("/settings")({
  head: () =>
    pageHead(
      "Settings",
      "Notification preferences, interface preferences, prototype information and demo data reset.",
    ),
  component: () => (
    <AppLayout allow={["admin"]}>
      <SettingsPage />
    </AppLayout>
  ),
});

const completed = [
  "Frontend application structure",
  "Demo authentication",
  "Role-based navigation",
  "User management",
  "Student management",
  "Course management",
  "Enrolment interface",
  "Attendance recording",
  "Assessment recording",
  "Learning activity",
  "Rule-based risk engine",
  "Configurable risk rules",
  "Role dashboards",
  "Risk monitoring",
  "Notifications",
  "Reports and CSV export",
  "Prototype audit activity",
  "Responsive UI",
  "Basic accessibility",
  "Seven core functional test scenarios",
];

const future = [
  "Backend API",
  "Persistent PostgreSQL database",
  "Real authentication",
  "Server-side authorisation",
  "Production security",
  "External LMS integration",
  "Advanced testing (API, integration, performance, UAT)",
  "Production deployment",
];

function SettingsPage() {
  const { preferences, setPreferences, resetDemoData } = useStore();

  const toggle = (key: keyof typeof preferences, label: string, description: string) => (
    <div className="flex items-start justify-between gap-4 border-b border-border py-3 last:border-0">
      <div>
        <Label htmlFor={key} className="text-sm font-medium">
          {label}
        </Label>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <Switch
        id={key}
        checked={Boolean(preferences[key])}
        onCheckedChange={(v) => {
          setPreferences({ ...preferences, [key]: v });
          toast.success("Preference updated.");
        }}
      />
    </div>
  );

  return (
    <>
      <PageHeader
        title="Settings"
        description="Prototype configuration stored in your browser."
        actions={
          <Button asChild variant="outline">
            <Link to="/risk-rules">Open risk rules</Link>
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard title="Notification preferences">
          {toggle("highRiskAlerts", "High-risk alerts", "Generate alerts for high and critical risk.")}
          {toggle("attendanceWarnings", "Attendance warnings", "Alert when attendance falls below 75%.")}
          {toggle("assessmentWarnings", "Assessment warnings", "Alert when assessment average falls below 60%.")}
        </SectionCard>

        <SectionCard title="Interface preferences">
          {toggle("compactMode", "Compact mode", "Reduce spacing in tables and cards.")}
          <div className="flex items-start justify-between gap-4 py-3">
            <div>
              <Label htmlFor="theme" className="text-sm font-medium">
                Dark theme preference
              </Label>
              <p className="text-xs text-muted-foreground">
                Stored as a prototype preference for future development.
              </p>
            </div>
            <Switch
              id="theme"
              checked={preferences.theme === "dark"}
              onCheckedChange={(v) => {
                setPreferences({ ...preferences, theme: v ? "dark" : "light" });
                toast.success("Preference updated.");
              }}
            />
          </div>
        </SectionCard>

        <SectionCard title="Risk rules">
          <p className="text-sm text-muted-foreground">
            Attendance, assessment, learning-activity thresholds and risk-level boundaries are
            configured on the Risk Rules page. Risk rules are configured locally for this prototype.
          </p>
          <Button asChild className="mt-4">
            <Link to="/risk-rules">Configure risk rules</Link>
          </Button>
        </SectionCard>

        <SectionCard title="Reset Demo Data" description="Restore the original fictional dataset">
          <p className="text-sm text-muted-foreground">
            This restores students, courses, attendance, assessments, default risk rules,
            notifications and audit activity.
          </p>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" className="mt-4">
                Reset Demo Data
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Reset all prototype data?</AlertDialogTitle>
                <AlertDialogDescription>
                  All local changes will be discarded and the original fictional demo data restored.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    resetDemoData();
                    toast.success("Demo data restored.");
                  }}
                >
                  Reset demo data
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </SectionCard>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <SectionCard title="Prototype information">
          <div className="space-y-1 text-sm text-muted-foreground">
            <p className="text-base font-semibold text-foreground">EduAlert</p>
            <p>ICT503 Applied IT — Assessment 02</p>
            <p>Frontend Functional Prototype</p>
            <p>Backend/API/Database integration planned for future development.</p>
          </div>
        </SectionCard>
        <SectionCard title="Assessment 02 status">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-foreground">
                Completed in current prototype
              </h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                {completed.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-foreground">
                Remaining / future
              </h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                {future.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          </div>
        </SectionCard>
      </div>
    </>
  );
}
