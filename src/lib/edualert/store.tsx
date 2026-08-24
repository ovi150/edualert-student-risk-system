import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { calculateAcademicRisk, DEFAULT_RISK_RULES } from "./riskEngine";
import {
  defaultPreferences,
  seedAssessmentResults,
  seedAssessments,
  seedAttendance,
  seedAudit,
  seedCourses,
  seedEnrolments,
  seedLearningActivity,
  seedLecturers,
  seedNotifications,
  seedStudents,
  seedUsers,
} from "./seed";
import type {
  AppNotification,
  Assessment,
  AssessmentResult,
  AttendanceRecord,
  AuditLog,
  Course,
  Enrolment,
  LearningActivity,
  Lecturer,
  Preferences,
  RiskAssessment,
  RiskRules,
  Role,
  Student,
  User,
} from "./types";

const KEY = "edualert:v1";

interface AppState {
  users: User[];
  lecturers: Lecturer[];
  courses: Course[];
  students: Student[];
  enrolments: Enrolment[];
  attendance: AttendanceRecord[];
  assessments: Assessment[];
  assessmentResults: AssessmentResult[];
  learningActivity: LearningActivity[];
  riskAssessments: RiskAssessment[];
  riskHistory: RiskAssessment[];
  notifications: AppNotification[];
  audit: AuditLog[];
  rules: RiskRules;
  preferences: Preferences;
  currentUserId: string | null;
}

function buildInitialState(): AppState {
  const rules = DEFAULT_RISK_RULES;
  const riskAssessments = seedStudents.map((s) => calculateAcademicRisk(s, rules));
  return {
    users: seedUsers,
    lecturers: seedLecturers,
    courses: seedCourses,
    students: seedStudents,
    enrolments: seedEnrolments,
    attendance: seedAttendance,
    assessments: seedAssessments,
    assessmentResults: seedAssessmentResults,
    learningActivity: seedLearningActivity,
    riskAssessments,
    riskHistory: riskAssessments,
    notifications: seedNotifications,
    audit: seedAudit,
    rules,
    preferences: defaultPreferences,
    currentUserId: null,
  };
}

interface StoreValue extends AppState {
  hydrated: boolean;
  currentUser: User | null;
  login: (email: string, password: string) => { ok: boolean; error?: string; user?: User };
  logout: () => void;
  riskFor: (studentId: string) => RiskAssessment | undefined;
  recalcStudent: (studentId: string, silent?: boolean) => RiskAssessment | undefined;
  recalcAll: () => void;
  updateStudent: (id: string, patch: Partial<Student>) => void;
  addStudent: (s: Omit<Student, "id">) => void;
  addUser: (u: Omit<User, "id">) => void;
  updateUser: (id: string, patch: Partial<User>) => void;
  addCourse: (c: Omit<Course, "id">) => void;
  updateCourse: (id: string, patch: Partial<Course>) => void;
  deleteCourse: (id: string) => void;
  enrol: (studentId: string, courseId: string) => void;
  removeEnrolment: (id: string) => void;
  saveAttendance: (courseId: string, date: string, entries: Record<string, AttendanceRecord["status"]>) => void;
  saveAssessmentResult: (assessmentId: string, studentId: string, mark: number) => void;
  setRules: (rules: RiskRules) => void;
  resetRules: () => void;
  setPreferences: (p: Preferences) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  addAudit: (activity: string, actionType: string) => void;
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => buildInitialState());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) setState({ ...buildInitialState(), ...(JSON.parse(raw) as AppState) });
    } catch {
      /* ignore corrupt prototype data */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage unavailable */
    }
  }, [state, hydrated]);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId],
  );

  const pushAudit = useCallback(
    (prev: AppState, activity: string, actionType: string): AuditLog[] => {
      const user = prev.users.find((u) => u.id === prev.currentUserId);
      const entry: AuditLog = {
        id: `AU-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        activity,
        user: user?.name ?? "System",
        role: user?.role ?? "system",
        actionType,
        timestamp: new Date().toISOString(),
      };
      return [entry, ...prev.audit];
    },
    [],
  );

  const notifyForRisk = (
    prev: AppState,
    student: Student,
    risk: RiskAssessment,
  ): AppNotification[] => {
    const items: AppNotification[] = [];
    const now = new Date().toISOString();
    const make = (
      title: string,
      message: string,
      type: AppNotification["type"],
    ): AppNotification => ({
      id: `N-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title,
      message,
      type,
      studentId: student.id,
      audience: ["admin", "lecturer", "management", "student"],
      read: false,
      createdAt: now,
    });

    if (
      prev.preferences.highRiskAlerts &&
      (risk.riskLevel === "HIGH" || risk.riskLevel === "CRITICAL")
    ) {
      items.push(
        make(
          `${risk.riskLevel === "CRITICAL" ? "Critical" : "High"} academic risk identified`,
          `${student.name} has been classified as ${risk.riskLevel} Risk (score ${risk.totalScore}/100) based on attendance, assessment performance and learning activity.`,
          "risk",
        ),
      );
    }
    if (prev.preferences.attendanceWarnings && student.attendance < 75) {
      items.push(
        make(
          "Attendance warning",
          `${student.name}'s attendance has fallen below the recommended threshold (${student.attendance}%).`,
          "attendance",
        ),
      );
    }
    if (prev.preferences.assessmentWarnings && student.assessmentAverage < 60) {
      items.push(
        make(
          "Assessment warning",
          `${student.name}'s assessment performance requires attention (${student.assessmentAverage}%).`,
          "assessment",
        ),
      );
    }
    items.push(
      make("Risk update", `Academic risk assessment has been updated for ${student.name}.`, "system"),
    );
    return [...items, ...prev.notifications];
  };

  const recalcInternal = (prev: AppState, studentId: string): AppState => {
    const student = prev.students.find((s) => s.id === studentId);
    if (!student) return prev;
    const risk = calculateAcademicRisk(student, prev.rules);
    return {
      ...prev,
      riskAssessments: [...prev.riskAssessments.filter((r) => r.studentId !== studentId), risk],
      riskHistory: [risk, ...prev.riskHistory].slice(0, 300),
      notifications: notifyForRisk(prev, student, risk),
      audit: pushAudit(prev, `Risk recalculated for ${student.name} → ${risk.riskLevel} (${risk.totalScore})`, "RISK_RECALCULATED"),
    };
  };

  const value: StoreValue = {
    ...state,
    hydrated,
    currentUser,
    login: (email, password) => {
      const user = state.users.find(
        (u) => u.email.toLowerCase() === email.trim().toLowerCase(),
      );
      if (!user || !user.password || user.password !== password)
        return { ok: false, error: "Invalid demo credentials. Use the listed demo accounts." };
      if (user.status === "Disabled") return { ok: false, error: "This demo user is disabled." };
      setState((prev) => ({
        ...prev,
        currentUserId: user.id,
        audit: pushAudit(
          { ...prev, currentUserId: user.id },
          `${user.name} logged in`,
          "LOGIN",
        ),
      }));
      return { ok: true, user };
    },
    logout: () =>
      setState((prev) => ({
        ...prev,
        audit: pushAudit(prev, `${currentUser?.name ?? "User"} logged out`, "LOGOUT"),
        currentUserId: null,
      })),
    riskFor: (studentId) => state.riskAssessments.find((r) => r.studentId === studentId),
    recalcStudent: (studentId) => {
      let result: RiskAssessment | undefined;
      setState((prev) => {
        const next = recalcInternal(prev, studentId);
        result = next.riskAssessments.find((r) => r.studentId === studentId);
        return next;
      });
      const student = state.students.find((s) => s.id === studentId);
      return student ? calculateAcademicRisk(student, state.rules) : result;
    },
    recalcAll: () =>
      setState((prev) => {
        const risks = prev.students.map((s) => calculateAcademicRisk(s, prev.rules));
        return {
          ...prev,
          riskAssessments: risks,
          riskHistory: [...risks, ...prev.riskHistory].slice(0, 300),
          audit: pushAudit(prev, "All student risks recalculated", "RISK_RECALCULATED"),
        };
      }),
    updateStudent: (id, patch) =>
      setState((prev) => {
        const students = prev.students.map((s) => (s.id === id ? { ...s, ...patch } : s));
        const withStudents = {
          ...prev,
          students,
          audit: pushAudit(prev, `Student updated: ${students.find((s) => s.id === id)?.name}`, "STUDENT_UPDATED"),
        };
        return recalcInternal(withStudents, id);
      }),
    addStudent: (s) =>
      setState((prev) => {
        const student: Student = { ...s, id: `ST-${Date.now()}` };
        const withStudent = {
          ...prev,
          students: [...prev.students, student],
          enrolments: [
            ...prev.enrolments,
            {
              id: `E-${Date.now()}`,
              studentId: student.id,
              courseId: student.courseId,
              status: "Enrolled" as const,
              enrolledAt: new Date().toISOString(),
            },
          ],
          audit: pushAudit(prev, `Student created: ${student.name}`, "STUDENT_CREATED"),
        };
        return recalcInternal(withStudent, student.id);
      }),
    addUser: (u) =>
      setState((prev) => ({
        ...prev,
        users: [...prev.users, { ...u, id: `U-${Date.now()}` }],
        audit: pushAudit(prev, `User created: ${u.name}`, "USER_CREATED"),
      })),
    updateUser: (id, patch) =>
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === id ? { ...u, ...patch } : u)),
        audit: pushAudit(prev, `User updated: ${prev.users.find((u) => u.id === id)?.name}`, "USER_UPDATED"),
      })),
    addCourse: (c) =>
      setState((prev) => ({
        ...prev,
        courses: [...prev.courses, { ...c, id: `C-${Date.now()}` }],
        audit: pushAudit(prev, `Course created: ${c.code}`, "COURSE_CREATED"),
      })),
    updateCourse: (id, patch) =>
      setState((prev) => ({
        ...prev,
        courses: prev.courses.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        audit: pushAudit(prev, `Course updated: ${prev.courses.find((c) => c.id === id)?.code}`, "COURSE_UPDATED"),
      })),
    deleteCourse: (id) =>
      setState((prev) => ({
        ...prev,
        courses: prev.courses.filter((c) => c.id !== id),
        enrolments: prev.enrolments.filter((e) => e.courseId !== id),
        audit: pushAudit(prev, `Course deleted: ${prev.courses.find((c) => c.id === id)?.code}`, "COURSE_DELETED"),
      })),
    enrol: (studentId, courseId) =>
      setState((prev) => ({
        ...prev,
        enrolments: [
          ...prev.enrolments,
          {
            id: `E-${Date.now()}`,
            studentId,
            courseId,
            status: "Enrolled",
            enrolledAt: new Date().toISOString(),
          },
        ],
        audit: pushAudit(prev, `Enrolment created for ${prev.students.find((s) => s.id === studentId)?.name}`, "ENROLMENT_CREATED"),
      })),
    removeEnrolment: (id) =>
      setState((prev) => ({
        ...prev,
        enrolments: prev.enrolments.filter((e) => e.id !== id),
        audit: pushAudit(prev, "Enrolment removed", "ENROLMENT_REMOVED"),
      })),
    saveAttendance: (courseId, date, entries) =>
      setState((prev) => {
        const others = prev.attendance.filter(
          (a) => !(a.courseId === courseId && a.date === date && entries[a.studentId]),
        );
        const added: AttendanceRecord[] = Object.entries(entries).map(([studentId, status]) => ({
          id: `AT-${studentId}-${date}`,
          studentId,
          courseId,
          date,
          status,
        }));
        const attendance = [...others, ...added];
        const students = prev.students.map((s) => {
          if (!entries[s.id]) return s;
          const recs = attendance.filter((a) => a.studentId === s.id);
          if (!recs.length) return s;
          const score = recs.reduce(
            (sum, r) => sum + (r.status === "Present" ? 1 : r.status === "Late" ? 0.5 : 0),
            0,
          );
          return { ...s, attendance: Math.round((score / recs.length) * 100) };
        });
        let next: AppState = {
          ...prev,
          attendance,
          students,
          audit: pushAudit(prev, `Attendance recorded for ${date}`, "ATTENDANCE_RECORDED"),
        };
        for (const id of Object.keys(entries)) next = recalcInternal(next, id);
        return next;
      }),
    saveAssessmentResult: (assessmentId, studentId, mark) =>
      setState((prev) => {
        const exists = prev.assessmentResults.some(
          (r) => r.assessmentId === assessmentId && r.studentId === studentId,
        );
        const assessmentResults = exists
          ? prev.assessmentResults.map((r) =>
              r.assessmentId === assessmentId && r.studentId === studentId ? { ...r, mark } : r,
            )
          : [
              ...prev.assessmentResults,
              { id: `R-${studentId}-${assessmentId}`, assessmentId, studentId, mark },
            ];
        const mine = assessmentResults.filter((r) => r.studentId === studentId);
        const weightOf = (id: string) =>
          prev.assessments.find((a) => a.id === id)?.weight ?? 0;
        const totalWeight = mine.reduce((s, r) => s + weightOf(r.assessmentId), 0);
        const avg =
          totalWeight > 0
            ? Math.round(
                mine.reduce((s, r) => s + r.mark * weightOf(r.assessmentId), 0) / totalWeight,
              )
            : Math.round(mine.reduce((s, r) => s + r.mark, 0) / (mine.length || 1));
        const students = prev.students.map((s) =>
          s.id === studentId ? { ...s, assessmentAverage: avg } : s,
        );
        const next: AppState = {
          ...prev,
          assessmentResults,
          students,
          audit: pushAudit(
            prev,
            `Assessment result updated for ${prev.students.find((s) => s.id === studentId)?.name}`,
            "ASSESSMENT_UPDATED",
          ),
        };
        return recalcInternal(next, studentId);
      }),
    setRules: (rules) =>
      setState((prev) => ({
        ...prev,
        rules,
        audit: pushAudit(prev, "Risk rules updated", "RISK_RULE_CHANGED"),
      })),
    resetRules: () =>
      setState((prev) => ({
        ...prev,
        rules: DEFAULT_RISK_RULES,
        audit: pushAudit(prev, "Risk rules reset to defaults", "RISK_RULE_CHANGED"),
      })),
    setPreferences: (preferences) => setState((prev) => ({ ...prev, preferences })),
    markRead: (id) =>
      setState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
      })),
    markAllRead: () =>
      setState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => ({ ...n, read: true })),
      })),
    addAudit: (activity, actionType) =>
      setState((prev) => ({ ...prev, audit: pushAudit(prev, activity, actionType) })),
    resetDemoData: () =>
      setState((prev) => ({ ...buildInitialState(), currentUserId: prev.currentUserId })),
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}

export const ROLE_LABEL: Record<Role, string> = {
  admin: "Administrator",
  lecturer: "Lecturer",
  student: "Student",
  management: "University Management",
};

export function notificationsFor(list: AppNotification[], role: Role | undefined, studentId?: string) {
  if (!role) return [];
  return list.filter(
    (n) =>
      n.audience.includes(role) && (role !== "student" || !n.studentId || n.studentId === studentId),
  );
}
