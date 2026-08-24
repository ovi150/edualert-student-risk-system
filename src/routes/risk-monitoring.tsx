import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AppLayout } from "@/components/edualert/AppLayout";
import { DashboardCard, PageHeader, SectionCard } from "@/components/edualert/DashboardCard";
import { RiskDistributionChart } from "@/components/edualert/charts";
import { StudentTable } from "@/components/edualert/StudentTable";
import { useStore } from "@/lib/edualert/store";
import { LEVELS, riskDistribution } from "@/lib/edualert/derive";
import { pageHead } from "@/lib/edualert/head";

export const Route = createFileRoute("/risk-monitoring")({
  head: () =>
    pageHead(
      "Risk Monitoring",
      "Monitor students by academic risk category and recalculate risk using the current rules.",
    ),
  component: () => (
    <AppLayout allow={["admin", "lecturer"]}>
      <RiskMonitoringPage />
    </AppLayout>
  ),
});

function RiskMonitoringPage() {
  const { students, courses, riskAssessments, recalcAll, currentUser } = useStore();
  const [tab, setTab] = useState("ALL");
  const visible =
    currentUser?.role === "lecturer"
      ? students.filter((s) =>
          courses
            .filter((c) => c.lecturerId === currentUser.linkedLecturerId)
            .some((c) => c.id === s.courseId),
        )
      : students;

  const inLevel = (level: string) =>
    visible.filter((s) => {
      const r = riskAssessments.find((x) => x.studentId === s.id);
      return level === "ALL" || r?.riskLevel === level;
    });

  return (
    <>
      <PageHeader
        title="Risk Monitoring"
        description="Students grouped by their current academic risk classification."
        actions={
          <Button
            onClick={() => {
              recalcAll();
              toast.success("Risk assessment recalculated.");
            }}
          >
            Recalculate All Risks
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {LEVELS.map((level) => (
          <DashboardCard
            key={level}
            label={`${level} risk`}
            value={inLevel(level).length}
            hint="Students"
          />
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <SectionCard title="Risk Distribution" className="lg:col-span-1">
          <RiskDistributionChart
            data={riskDistribution(
              riskAssessments.filter((r) => visible.some((s) => s.id === r.studentId)),
            )}
          />
        </SectionCard>
        <SectionCard title="Monitored students" className="lg:col-span-2">
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="flex-wrap">
              {["ALL", ...LEVELS].map((l) => (
                <TabsTrigger key={l} value={l}>
                  {l}
                </TabsTrigger>
              ))}
            </TabsList>
            {["ALL", ...LEVELS].map((l) => (
              <TabsContent key={l} value={l} className="mt-4">
                <StudentTable students={inLevel(l)} courses={courses} risks={riskAssessments} />
              </TabsContent>
            ))}
          </Tabs>
        </SectionCard>
      </div>
    </>
  );
}
