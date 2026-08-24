import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useStore } from "@/lib/edualert/store";
import { DEMO_CREDENTIALS } from "@/lib/edualert/seed";
import { HOME_FOR } from "@/components/edualert/AppLayout";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — EduAlert Prototype" },
      {
        name: "description",
        content: "Simulated demo login for the EduAlert academic risk early warning prototype.",
      },
      { property: "og:title", content: "Sign in — EduAlert Prototype" },
      {
        property: "og:description",
        content: "Use the fictional demo accounts to explore the four EduAlert role experiences.",
      },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { login } = useStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!email.trim()) next.email = "Email is required.";
    if (!password.trim()) next.password = "Password is required.";
    setErrors(next);
    if (Object.keys(next).length) return;

    const result = login(email, password);
    if (!result.ok || !result.user) {
      setErrors({ form: result.error ?? "Login failed." });
      toast.error(result.error ?? "Login failed.");
      return;
    }
    toast.success(`Signed in as ${result.user.name} (frontend demonstration only).`);
    navigate({ to: HOME_FOR[result.user.role] });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center gap-2">
          <ShieldAlert className="size-6 text-primary" aria-hidden="true" />
          <span className="text-lg font-semibold text-foreground">EduAlert</span>
        </div>
        <Card className="border-border/70 shadow-sm">
          <CardContent className="p-6">
            <h1 className="text-xl font-semibold text-foreground">Sign in</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Demo authentication — frontend prototype.
            </p>
            <form className="mt-6 space-y-4" onSubmit={submit} noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? "email-error" : undefined}
                />
                {errors.email ? (
                  <p id="email-error" role="alert" className="text-xs text-destructive">
                    {errors.email}
                  </p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={!!errors.password}
                  aria-describedby={errors.password ? "password-error" : undefined}
                />
                {errors.password ? (
                  <p id="password-error" role="alert" className="text-xs text-destructive">
                    {errors.password}
                  </p>
                ) : null}
              </div>
              {errors.form ? (
                <p role="alert" className="rounded-md bg-destructive/10 p-3 text-xs text-destructive">
                  {errors.form}
                </p>
              ) : null}
              <Button type="submit" className="w-full">
                Sign in
              </Button>
            </form>

            <div className="mt-6 border-t border-border pt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Demo accounts
              </p>
              <ul className="mt-2 space-y-1.5">
                {DEMO_CREDENTIALS.map((c) => (
                  <li key={c.email} className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-muted-foreground">
                      {c.email} / {c.password}
                    </span>
                    <button
                      type="button"
                      className="shrink-0 text-secondary underline"
                      onClick={() => {
                        setEmail(c.email);
                        setPassword(c.password);
                      }}
                    >
                      Use
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
