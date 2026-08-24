import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Activity,
  BarChart3,
  Bell,
  ClipboardCheck,
  ShieldAlert,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DEMO_CREDENTIALS } from "@/lib/edualert/seed";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "EduAlert — Student Academic Risk Early Warning System" },
      {
        name: "description",
        content:
          "EduAlert monitors attendance, assessment performance and learning activity using transparent rule-based evaluation to identify students at academic risk.",
      },
      { property: "og:title", content: "EduAlert — Academic Risk Early Warning System" },
      {
        property: "og:description",
        content:
          "ICT503 Assessment 02 functional frontend prototype for higher-education academic risk monitoring.",
      },
    ],
  }),
  component: Landing,
});

const features = [
  {
    icon: ClipboardCheck,
    title: "Attendance monitoring",
    text: "Lecturers record present, absent and late states; attendance percentages update immediately.",
  },
  {
    icon: BarChart3,
    title: "Assessment performance",
    text: "Validated mark entry (0–100) recalculates each student's assessment average.",
  },
  {
    icon: Activity,
    title: "Learning activity",
    text: "Weekly activity, login frequency and participation indicators feed the risk engine.",
  },
  {
    icon: ShieldAlert,
    title: "Rule-based risk engine",
    text: "Deterministic, configurable scoring across attendance, assessment and activity — no machine learning.",
  },
  {
    icon: Bell,
    title: "Notifications",
    text: "High-risk, attendance and assessment alerts are generated as academic data changes.",
  },
  {
    icon: Users,
    title: "Four role experiences",
    text: "Administrator, Lecturer, Student and University Management dashboards.",
  },
];

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className="size-6 text-primary" aria-hidden="true" />
            <span className="text-lg font-semibold text-foreground">EduAlert</span>
          </div>
          <Button asChild>
            <Link to="/login">Demo login</Link>
          </Button>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-4 py-16">
          <span className="inline-flex rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
            ICT503 Applied IT — Assessment 02 · Frontend Prototype
          </span>
          <h1 className="mt-5 max-w-3xl text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
            Student Academic Risk Early Warning System
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
            EduAlert helps higher-education institutions identify students who may be at academic
            risk. It combines attendance, assessment performance and learning activity in a
            transparent, rule-based evaluation engine, then surfaces the result through role
            dashboards, explanations, notifications and reports.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/login">Enter the prototype</Link>
            </Button>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Demo authentication — frontend prototype. Backend integration planned for later
            development.
          </p>
        </section>

        <section className="border-y border-border bg-card">
          <div className="mx-auto grid max-w-6xl gap-4 px-4 py-14 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <Card key={f.title} className="border-border/70 shadow-sm">
                  <CardContent className="p-5">
                    <Icon className="size-5 text-secondary" aria-hidden="true" />
                    <h2 className="mt-3 text-sm font-semibold text-foreground">{f.title}</h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.text}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="text-lg font-semibold text-foreground">Demonstration accounts</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Fictional demonstration accounts. No real authentication service is used.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {DEMO_CREDENTIALS.map((c) => (
              <Card key={c.email} className="border-border/70">
                <CardContent className="p-4">
                  <p className="text-sm font-semibold text-foreground">{c.role}</p>
                  <p className="mt-2 break-all font-mono text-xs text-muted-foreground">{c.email}</p>
                  <p className="font-mono text-xs text-muted-foreground">{c.password}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-card py-8 text-center text-xs text-muted-foreground">
        EduAlert · ICT503 Applied IT — Assessment 02 Functional Frontend Prototype. All data is
        fictional and stored in the browser.
      </footer>
    </div>
  );
}
