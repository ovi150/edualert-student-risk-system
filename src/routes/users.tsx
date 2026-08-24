import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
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
import { ROLE_LABEL, useStore } from "@/lib/edualert/store";
import type { Role, User } from "@/lib/edualert/types";
import { pageHead } from "@/lib/edualert/head";

export const Route = createFileRoute("/users")({
  head: () =>
    pageHead("User Management", "Administrators manage prototype users, roles and account status."),
  component: () => (
    <AppLayout allow={["admin"]}>
      <UsersPage />
    </AppLayout>
  ),
});

const ROLES: Role[] = ["admin", "lecturer", "student", "management"];

function UsersPage() {
  const { users, addUser, updateUser } = useStore();
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("all");
  const [editing, setEditing] = useState<User | null>(null);
  const [open, setOpen] = useState(false);

  const list = users.filter(
    (u) =>
      (role === "all" || u.role === role) &&
      (!query.trim() ||
        u.name.toLowerCase().includes(query.toLowerCase()) ||
        u.email.toLowerCase().includes(query.toLowerCase())),
  );

  return (
    <>
      <PageHeader
        title="Users"
        description="Frontend-managed demo users. Saved to prototype data in your browser."
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setOpen(true);
            }}
          >
            Add user
          </Button>
        }
      />

      <SectionCard title="User accounts">
        <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:w-2/3">
          <div className="space-y-1.5">
            <Label htmlFor="uq">Search</Label>
            <Input id="uq" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name or email" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ur">Filter by role</Label>
            <Select value={role} onValueChange={setRole}>
              <SelectTrigger id="ur">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All roles</SelectItem>
                {ROLES.map((r) => (
                  <SelectItem key={r} value={r}>
                    {ROLE_LABEL[r]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {list.length ? (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {list.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-mono text-xs">{u.id}</TableCell>
                    <TableCell className="font-medium">{u.name}</TableCell>
                    <TableCell className="break-all">{u.email}</TableCell>
                    <TableCell>{ROLE_LABEL[u.role]}</TableCell>
                    <TableCell>{u.status}</TableCell>
                    <TableCell className="space-x-2 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setEditing(u);
                          setOpen(true);
                        }}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          updateUser(u.id, {
                            status: u.status === "Active" ? "Disabled" : "Active",
                          });
                          toast.success(
                            `Demo user ${u.status === "Active" ? "disabled" : "enabled"}.`,
                          );
                        }}
                      >
                        {u.status === "Active" ? "Disable" : "Enable"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <EmptyState message="No users match the current filters." />
        )}
      </SectionCard>

      <UserDialog
        open={open}
        onOpenChange={setOpen}
        user={editing}
        onSave={(data) => {
          if (editing) {
            updateUser(editing.id, data);
            toast.success("User updated in prototype data.");
          } else {
            addUser({ ...data, status: "Active" });
            toast.success("User saved to prototype data.");
          }
          setOpen(false);
        }}
      />
    </>
  );
}

function UserDialog({
  open,
  onOpenChange,
  user,
  onSave,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  user: User | null;
  onSave: (data: { name: string; email: string; role: Role }) => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("student");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [seeded, setSeeded] = useState<string | null>(null);

  if (open && seeded !== (user?.id ?? "new")) {
    setSeeded(user?.id ?? "new");
    setName(user?.name ?? "");
    setEmail(user?.email ?? "");
    setRole(user?.role ?? "student");
    setErrors({});
  }
  if (!open && seeded !== null) setSeeded(null);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{user ? "Edit user" : "Add user"}</DialogTitle>
          <DialogDescription>Frontend demonstration only — no backend is used.</DialogDescription>
        </DialogHeader>
        <form
          className="space-y-3"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            const next: Record<string, string> = {};
            if (!name.trim()) next["name"] = "Name is required.";
            if (!/^\S+@\S+\.\S+$/.test(email)) next["email"] = "A valid email is required.";
            setErrors(next);
            if (Object.keys(next).length) return;
            onSave({ name: name.trim(), email: email.trim(), role });
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="un">Name</Label>
            <Input id="un" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!errors["name"]} />
            {errors["name"] ? (
              <p role="alert" className="text-xs text-destructive">
                {errors["name"]}
              </p>
            ) : null}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ue">Email</Label>
            <Input id="ue" type="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errors["email"]} />
            {errors["email"] ? (
              <p role="alert" className="text-xs text-destructive">
                {errors["email"]}
              </p>
            ) : null}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="urole">Role</Label>
            <Select value={role} onValueChange={(v) => setRole(v as Role)}>
              <SelectTrigger id="urole">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ROLES.map((r) => (
                  <SelectItem key={r} value={r}>
                    {ROLE_LABEL[r]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Save user</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
