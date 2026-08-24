export type Role = "admin" | "lecturer" | "student" | "management";

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: "Active" | "Disabled";
  password?: string;
  linkedStudentId?: string;
  linkedLecturerId?: string;
}

export interface Lecturer {
  id: string;
  name: string;
  email: string;
  department: string;
}

export interface Course {
  id: string;
  code: string;
  name: string;
  lecturerId: string;
  year: number;
}

export interface Enrolment {
  id: string;
  studentId: string;
  courseId: string;
  status: "Enrolled" | "Withdrawn";
  enrolledAt: string;
}

export interface Student {
  id: string;
  studentId: string;
  name: string;
  email: string;
  courseId: string;
  year: number;
  attendance: number;
  assessmentAverage: number;
  activityLevel: number;
  participation: number;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  courseId: string;
  date: string;
  status: "Present" | "Absent" | "Late";
}

export interface Assessment {
  id: string;
  courseId: string;
  name: string;
  date: string;
  weight: number;
}

export interface AssessmentResult {
  id: string;
  assessmentId: string;
  studentId: string;
  mark: number;
}

export interface LearningActivity {
  id: string;
  studentId: string;
  week: number;
  activityPercent: number;
  logins: number;
  participation: number;
}

export interface RiskAssessment {
  id: string;
  studentId: string;
  attendancePoints: number;
  assessmentPoints: number;
  activityPoints: number;
  totalScore: number;
  riskLevel: RiskLevel;
  reasons: string[];
  evaluatedAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: "risk" | "attendance" | "assessment" | "system";
  studentId?: string;
  audience: Role[];
  read: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  activity: string;
  user: string;
  role: Role | "system";
  actionType: string;
  timestamp: string;
}

export interface Band {
  min: number;
  points: number;
}

export interface RiskRules {
  attendance: Band[];
  assessment: Band[];
  activity: Band[];
  boundaries: { low: number; medium: number; high: number };
}

export interface Preferences {
  highRiskAlerts: boolean;
  attendanceWarnings: boolean;
  assessmentWarnings: boolean;
  compactMode: boolean;
  theme: "light" | "dark";
}
