import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Bell,
  BookOpen,
  ClipboardCheck,
  FileBarChart,
  GraduationCap,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  Activity,
  Settings as SettingsIcon,
  ShieldAlert,
  SlidersHorizontal,
  Users,
  UserCog,
  ScrollText,
  Lightbulb,
  Building2,
  PieChart,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { notificationsFor, ROLE_LABEL, useStore } from "@/lib/edualert/store";
import type { Role } from "@/lib/edualert/types";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  to: string;
  icon: typeof LayoutDashboard;
}

export const NAV: Record<Role, NavItem[]> = {
  admin: [
    { label: "Dashboard", to: "/admin/dashboard", icon: LayoutDashboard },
    { label: "Users", to: "/users", icon: UserCog },
    { label: "Students", to: "/students", icon: GraduationCap },
    { label: "Lecturers", to: "/lecturers", icon: Users },
    { label: "Courses", to: "/courses", icon: BookOpen },
    { label: "Enrolments", to: "/enrolments", icon: ListChecks },
    { label: "Assessments", to: "/assessments", icon: ClipboardCheck },
    { label: "Risk Monitoring", to: "/risk-monitoring", icon: ShieldAlert },
    { label: "Risk Rules", to: "/risk-rules", icon: SlidersHorizontal },
    { label: "Reports", to: "/reports", icon: FileBarChart },
    { label: "Audit Activity", to: "/audit", icon: ScrollText },
    { label: "Settings", to: "/settings", icon: SettingsIcon },
  ],
  lecturer: [
    { label: "Dashboard", to: "/lecturer/dashboard", icon: LayoutDashboard },
    { label: "My Students", to: "/students", icon: GraduationCap },
    { label: "Attendance", to: "/attendance", icon: ClipboardCheck },
    { label: "Assessments", to: "/assessments", icon: ListChecks },
    { label: "Learning Activity", to: "/learning-activity", icon: Activity },
    { label: "Risk Monitoring", to: "/risk-monitoring", icon: ShieldAlert },
    { label: "Notifications", to: "/notifications", icon: Bell },
    { label: "Reports", to: "/reports", icon: FileBarChart },
  ],
  student: [
    { label: "Dashboard", to: "/student/dashboard", icon: LayoutDashboard },
    { label: "My Attendance", to: "/my-attendance", icon: ClipboardCheck },
    { label: "My Assessments", to: "/my-assessments", icon: ListChecks },
    { label: "My Activity", to: "/my-activity", icon: Activity },
    { label: "My Risk Status", to: "/my-risk", icon: ShieldAlert },
    { label: "Recommendations", to: "/recommendations", icon: Lightbulb },
    { label: "Notifications", to: "/notifications", icon: Bell },
  ],
  management: [
    { label: "Dashboard", to: "/management/dashboard", icon: LayoutDashboard },
    { label: "Institutional Overview", to: "/institutional-overview", icon: Building2 },
    { label: "Risk Analytics", to: "/risk-analytics", icon: PieChart },
    { label: "Performance Analytics", to: "/performance-analytics", icon: TrendingUp },
    { label: "Reports", to: "/reports", icon: FileBarChart },
  ],
};

export const HOME_FOR: Record<Role, string> = {
  admin: "/admin/dashboard",
  lecturer: "/lecturer/dashboard",
  student: "/student/dashboard",
  management: "/management/dashboard",
};

function NavList({ role, onNavigate }: { role: Role; onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav aria-label="Main navigation" className="space-y-1 p-3">
      {NAV[role].map((item) => {
        const Icon = item.icon;
        const active = pathname === item.to;
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-sidebar-foreground/85 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              active && "bg-sidebar-accent text-sidebar-accent-foreground",
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-2 border-b border-sidebar-border px-4 py-4">
      <ShieldAlert className="size-6 text-sidebar-primary" aria-hidden="true" />
      <div>
        <p className="text-sm font-semibold text-sidebar-foreground">EduAlert</p>
        <p className="text-[11px] text-sidebar-foreground/70">Frontend Prototype</p>
      </div>
    </div>
  );
}

export function AppLayout({
  children,
  allow,
}: {
  children: ReactNode;
  allow: Role[];
}) {
  const { currentUser, hydrated, logout, notifications, markAllRead, markRead } = useStore();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (hydrated && !currentUser) navigate({ to: "/login", replace: true });
  }, [hydrated, currentUser, navigate]);

  const role = currentUser?.role;
  const mine = useMemo(
    () => notificationsFor(notifications, role, currentUser?.linkedStudentId),
    [notifications, role, currentUser?.linkedStudentId],
  );
  const unread = mine.filter((n) => !n.read).length;

  if (!hydrated)
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
        Loading prototype data…
      </div>
    );

  if (!currentUser || !role) return null;

  if (!allow.includes(role))
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="max-w-md rounded-lg border border-border bg-card p-8 text-center">
          <h1 className="text-xl font-semibold text-foreground">Access Restricted</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            You do not have permission to access this area.
          </p>
          <Button asChild className="mt-6">
            <Link to={HOME_FOR[role]}>Return to my dashboard</Link>
          </Button>
        </div>
      </div>
    );

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden w-64 shrink-0 flex-col bg-sidebar lg:flex">
        <Brand />
        <ScrollArea className="flex-1">
          <NavList role={role} />
        </ScrollArea>
        <p className="border-t border-sidebar-border px-4 py-3 text-[11px] leading-relaxed text-sidebar-foreground/60">
          ICT503 Assessment 02 — backend integration planned for later development.
        </p>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-border bg-card px-4 py-3">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open navigation">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 bg-sidebar p-0">
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <Brand />
              <NavList role={role} onNavigate={() => setOpen(false)} />
            </SheetContent>
          </Sheet>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-foreground">
              EduAlert — Student Academic Risk Early Warning System
            </p>
            <p className="text-xs text-muted-foreground">Demo authentication — frontend prototype.</p>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="relative"
                aria-label={`Notifications, ${unread} unread`}
              >
                <Bell className="size-5" />
                {unread > 0 ? (
                  <span className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-risk-high text-[10px] font-bold text-primary-foreground">
                    {unread}
                  </span>
                ) : null}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <DropdownMenuLabel className="flex items-center justify-between">
                Notifications
                <button
                  onClick={markAllRead}
                  className="text-xs font-normal text-secondary underline"
                >
                  Mark all as read
                </button>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <div className="max-h-80 overflow-y-auto">
                {mine.slice(0, 8).map((n) => (
                  <DropdownMenuItem
                    key={n.id}
                    onSelect={() => markRead(n.id)}
                    className="flex flex-col items-start gap-1 whitespace-normal"
                  >
                    <span className="text-xs font-semibold">
                      {n.read ? "" : "• "}
                      {n.title}
                    </span>
                    <span className="text-xs text-muted-foreground">{n.message}</span>
                    <span className="text-[10px] text-muted-foreground">
                      {new Date(n.createdAt).toLocaleString()}
                    </span>
                  </DropdownMenuItem>
                ))}
                {mine.length === 0 ? (
                  <p className="p-4 text-xs text-muted-foreground">No notifications yet.</p>
                ) : null}
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="max-w-[220px] justify-start">
                <span className="truncate text-left">
                  <span className="block text-xs font-semibold leading-tight">
                    {currentUser.name}
                  </span>
                  <span className="block text-[10px] leading-tight text-muted-foreground">
                    {ROLE_LABEL[role]}
                  </span>
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>{currentUser.email}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={() => {
                  logout();
                  navigate({ to: "/login", replace: true });
                }}
              >
                <LogOut className="mr-2 size-4" /> Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
