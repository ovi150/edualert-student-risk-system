import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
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
import { ROLE_LABEL, useStore } from "@/lib/edualert/store";
import { exportCsv } from "@/lib/edualert/csv";
import { pageHead } from "@/lib/edualert/head";

export const Route = createFileRoute("/audit")({
  head: () =>
    pageHead(
      "Prototype Audit Activity",
      "Frontend-generated activity log covering logins, record changes, risk recalculations and rule updates.",
    ),
  component: () => (
    <AppLayout allow={["admin"]}>
      <AuditPage />
    </AppLayout>
  ),
});

function AuditPage() {
  const { audit } = useStore();
  return (
    <>
      <PageHeader
        title="Prototype Audit Activity"
        description="Frontend-generated activity stored in your browser. This is not a production security audit log."
        actions={
          <Button
            variant="outline"
            onClick={() => {
              exportCsv("edualert-audit-activity.csv", [
                ["Activity", "User", "Role", "Action type", "Timestamp"],
                ...audit.map((a) => [a.activity, a.user, a.role, a.actionType, a.timestamp]),
              ]);
              toast.success("CSV generated in your browser.");
            }}
          >
            Export CSV
          </Button>
        }
      />

      <SectionCard title="Activity log">
        {audit.length ? (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Activity</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Action type</TableHead>
                  <TableHead>Timestamp</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {audit.slice(0, 200).map((a) => (
                  <TableRow key={a.id}>
                    <TableCell className="font-medium">{a.activity}</TableCell>
                    <TableCell>{a.user}</TableCell>
                    <TableCell>{a.role === "system" ? "System" : ROLE_LABEL[a.role]}</TableCell>
                    <TableCell className="font-mono text-xs">{a.actionType}</TableCell>
                    <TableCell>{new Date(a.timestamp).toLocaleString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <EmptyState message="No prototype activity recorded yet." />
        )}
      </SectionCard>
    </>
  );
}
