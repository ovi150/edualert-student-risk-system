import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/edualert/AppLayout";
import { EmptyState, PageHeader, SectionCard } from "@/components/edualert/DashboardCard";
import { useStore } from "@/lib/edualert/store";
import { generateRecommendations } from "@/lib/edualert/riskEngine";
import { pageHead } from "@/lib/edualert/head";

export const Route = createFileRoute("/recommendations")({
  head: () =>
    pageHead(
      "Recommendations",
      "Supportive, rule-based guidance generated from your attendance, assessment and learning activity indicators.",
    ),
  component: () => (
    <AppLayout allow={["student"]}>
      <RecommendationsPage />
    </AppLayout>
  ),
});

function RecommendationsPage() {
  const { students, currentUser, riskFor } = useStore();
  const me = students.find((s) => s.id === currentUser?.linkedStudentId);
  if (!me) return <EmptyState message="No linked student record." />;
  const risk = riskFor(me.id);
  const recs = generateRecommendations(me, risk?.riskLevel ?? "LOW");

  return (
    <>
      <PageHeader
        title="Recommendations"
        description="These suggestions are supportive guidance. Risk classification is not a definitive prediction of failure."
      />
      <SectionCard title="Suggested next steps">
        <ul className="space-y-3">
          {recs.map((r) => (
            <li key={r} className="rounded-md border border-border p-4 text-sm text-foreground">
              {r}
            </li>
          ))}
        </ul>
      </SectionCard>
    </>
  );
}
