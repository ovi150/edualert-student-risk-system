import type {
  Assessment,
  AssessmentResult,
  AttendanceRecord,
  AuditLog,
  Course,
  Enrolment,
  LearningActivity,
  Lecturer,
  AppNotification,
  Preferences,
  Student,
  User,
} from "./types";

export const DEMO_CREDENTIALS = [
  { email: "admin@edualert.demo", password: "Admin123", role: "Administrator" },
  { email: "lecturer@edualert.demo", password: "Lecturer123", role: "Lecturer" },
  { email: "student@edualert.demo", password: "Student123", role: "Student" },
  { email: "management@edualert.demo", password: "Management123", role: "Management" },
];

export const seedLecturers: Lecturer[] = [
  { id: "L1", name: "Dr. Priya Nair", email: "priya.nair@edualert.demo", department: "Information Technology" },
  { id: "L2", name: "Dr. Marcus Bell", email: "marcus.bell@edualert.demo", department: "Computer Science" },
  { id: "L3", name: "Ms. Hana Yusuf", email: "hana.yusuf@edualert.demo", department: "Data Analytics" },
  { id: "L4", name: "Mr. Owen Fraser", email: "owen.fraser@edualert.demo", department: "Networking" },
];

export const seedCourses: Course[] = [
  { id: "C1", code: "ICT503", name: "Applied Information Technology", lecturerId: "L1", year: 2026 },
  { id: "C2", code: "ICT210", name: "Database Systems", lecturerId: "L2", year: 2026 },
  { id: "C3", code: "ICT320", name: "Data Analytics Foundations", lecturerId: "L3", year: 2026 },
  { id: "C4", code: "ICT230", name: "Network Infrastructure", lecturerId: "L4", year: 2026 },
  { id: "C5", code: "ICT410", name: "Software Engineering Practice", lecturerId: "L2", year: 2026 },
];

type Seed = [string, string, string, number, number, number, number, number];

const rows: Seed[] = [
  // name, studentId, courseId, year, attendance, assessment, activity, participation
  ["Sarah Ahmed", "S1001", "C1", 2, 68, 54, 58, 62],
  ["Ali Hassan", "S1002", "C1", 2, 94, 85, 88, 90],
  ["Emma Wilson", "S1003", "C1", 2, 58, 47, 44, 40],
  ["Daniel Khan", "S1004", "C1", 1, 76, 71, 73, 70],
  ["Grace Miller", "S1005", "C2", 3, 91, 82, 84, 86],
  ["Noah Patel", "S1006", "C2", 2, 83, 66, 71, 68],
  ["Leila Osman", "S1007", "C2", 1, 64, 58, 55, 52],
  ["Tom Bradley", "S1008", "C2", 2, 97, 91, 93, 95],
  ["Yara Haddad", "S1009", "C3", 3, 72, 63, 66, 64],
  ["Ethan Clarke", "S1010", "C3", 2, 55, 42, 48, 45],
  ["Mia Fernandez", "S1011", "C3", 1, 88, 79, 81, 80],
  ["Jacob Reid", "S1012", "C3", 2, 79, 68, 62, 60],
  ["Aisha Rahman", "S1013", "C4", 3, 93, 88, 90, 92],
  ["Liam Novak", "S1014", "C4", 2, 67, 52, 57, 55],
  ["Sofia Costa", "S1015", "C4", 1, 85, 74, 77, 75],
  ["Ryan O'Neill", "S1016", "C4", 2, 61, 49, 51, 50],
  ["Chloe Baker", "S1017", "C5", 3, 96, 93, 95, 94],
  ["Omar Siddiqui", "S1018", "C5", 2, 74, 61, 64, 66],
  ["Hannah Lee", "S1019", "C5", 1, 82, 77, 70, 72],
  ["Isaac Turner", "S1020", "C5", 2, 59, 55, 49, 47],
];

export const seedStudents: Student[] = rows.map(
  ([name, studentId, courseId, year, attendance, assessmentAverage, activityLevel, participation], i) => ({
    id: `ST${i + 1}`,
    studentId,
    name,
    email: `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@student.edualert.demo`,
    courseId,
    year,
    attendance,
    assessmentAverage,
    activityLevel,
    participation,
  }),
);

export const seedUsers: User[] = [
  {
    id: "U1",
    name: "Amelia Foster",
    email: "admin@edualert.demo",
    role: "admin",
    status: "Active",
    password: "Admin123",
  },
  {
    id: "U2",
    name: "Dr. Priya Nair",
    email: "lecturer@edualert.demo",
    role: "lecturer",
    status: "Active",
    password: "Lecturer123",
    linkedLecturerId: "L1",
  },
  {
    id: "U3",
    name: "Sarah Ahmed",
    email: "student@edualert.demo",
    role: "student",
    status: "Active",
    password: "Student123",
    linkedStudentId: "ST1",
  },
  {
    id: "U4",
    name: "Robert Ellison",
    email: "management@edualert.demo",
    role: "management",
    status: "Active",
    password: "Management123",
  },
  ...seedLecturers.slice(1).map((l, i) => ({
    id: `U${5 + i}`,
    name: l.name,
    email: l.email,
    role: "lecturer" as const,
    status: "Active" as const,
    linkedLecturerId: l.id,
  })),
  ...seedStudents.slice(1, 6).map((s, i) => ({
    id: `U${8 + i}`,
    name: s.name,
    email: s.email,
    role: "student" as const,
    status: "Active" as const,
    linkedStudentId: s.id,
  })),
];

export const seedEnrolments: Enrolment[] = seedStudents.map((s, i) => ({
  id: `E${i + 1}`,
  studentId: s.id,
  courseId: s.courseId,
  status: "Enrolled",
  enrolledAt: "2026-02-16T09:00:00.000Z",
}));

export const seedAssessments: Assessment[] = seedCourses.flatMap((c, i) => [
  { id: `A${i * 3 + 1}`, courseId: c.id, name: "Assessment 01 — Design Report", date: "2026-03-20", weight: 30 },
  { id: `A${i * 3 + 2}`, courseId: c.id, name: "Assessment 02 — Prototype", date: "2026-04-24", weight: 40 },
  { id: `A${i * 3 + 3}`, courseId: c.id, name: "Assessment 03 — Final Submission", date: "2026-05-29", weight: 30 },
]);

export const seedAssessmentResults: AssessmentResult[] = seedStudents.flatMap((s) => {
  const courseAssessments = seedAssessments.filter((a) => a.courseId === s.courseId);
  return courseAssessments.map((a, idx) => ({
    id: `R-${s.id}-${a.id}`,
    assessmentId: a.id,
    studentId: s.id,
    mark: Math.max(0, Math.min(100, s.assessmentAverage + (idx === 0 ? 4 : idx === 1 ? -3 : -1))),
  }));
});

const dates = ["2026-08-03", "2026-08-10", "2026-08-17", "2026-08-24"];

export const seedAttendance: AttendanceRecord[] = seedStudents.flatMap((s) =>
  dates.map((d, i) => ({
    id: `AT-${s.id}-${i}`,
    studentId: s.id,
    courseId: s.courseId,
    date: d,
    status:
      s.attendance >= 90
        ? "Present"
        : s.attendance >= 75
          ? i === 3
            ? "Late"
            : "Present"
          : i % 2 === 0
            ? "Present"
            : i === 3
              ? "Late"
              : ("Absent" as AttendanceRecord["status"]),
  })),
) as AttendanceRecord[];

export const seedLearningActivity: LearningActivity[] = seedStudents.flatMap((s) =>
  [1, 2, 3, 4, 5, 6].map((week) => ({
    id: `LA-${s.id}-${week}`,
    studentId: s.id,
    week,
    activityPercent: Math.max(
      0,
      Math.min(100, s.activityLevel + ((week % 3) - 1) * 5),
    ),
    logins: Math.round(s.activityLevel / 12) + (week % 2),
    participation: s.participation,
  })),
);

export const seedNotifications: AppNotification[] = [
  {
    id: "N1",
    title: "Critical academic risk identified",
    message:
      "Sarah Ahmed has been classified as Critical Risk due to attendance, assessment performance and learning activity.",
    type: "risk",
    studentId: "ST1",
    audience: ["admin", "lecturer", "management", "student"],
    read: false,
    createdAt: "2026-08-24T08:15:00.000Z",
  },
  {
    id: "N2",
    title: "Attendance warning",
    message: "Sarah Ahmed's attendance has fallen below the recommended threshold.",
    type: "attendance",
    studentId: "ST1",
    audience: ["admin", "lecturer", "student"],
    read: false,
    createdAt: "2026-08-23T10:05:00.000Z",
  },
  {
    id: "N3",
    title: "Assessment warning",
    message: "Emma Wilson's assessment performance requires attention.",
    type: "assessment",
    studentId: "ST3",
    audience: ["admin", "lecturer"],
    read: true,
    createdAt: "2026-08-22T14:40:00.000Z",
  },
];

export const seedAudit: AuditLog[] = [
  {
    id: "AU1",
    activity: "Prototype demo data initialised",
    user: "System",
    role: "system",
    actionType: "SYSTEM",
    timestamp: "2026-08-24T07:00:00.000Z",
  },
];

export const defaultPreferences: Preferences = {
  highRiskAlerts: true,
  attendanceWarnings: true,
  assessmentWarnings: true,
  compactMode: false,
  theme: "light",
};
