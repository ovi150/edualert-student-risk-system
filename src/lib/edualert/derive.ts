import type { Course, RiskAssessment, RiskLevel, Student } from "./types";

export const LEVELS: RiskLevel[] = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];

export const avg = (nums: number[]) =>
  nums.length ? Math.round(nums.reduce((a, b) => a + b, 0) / nums.length) : 0;

export function riskDistribution(risks: RiskAssessment[]) {
  return LEVELS.map((level) => ({
    level,
    count: risks.filter((r) => r.riskLevel === level).length,
  }));
}

export function riskByCourse(
  students: Student[],
  courses: Course[],
  risks: RiskAssessment[],
) {
  return courses.map((c) => {
    const ids = students.filter((s) => s.courseId === c.id).map((s) => s.id);
    const cRisks = risks.filter((r) => ids.includes(r.studentId));
    return {
      name: c.code,
      atRisk: cRisks.filter((r) => r.riskLevel === "HIGH" || r.riskLevel === "CRITICAL").length,
      avgScore: avg(cRisks.map((r) => r.totalScore)),
    };
  });
}

export function attendanceTrend(students: Student[]) {
  const base = avg(students.map((s) => s.attendance));
  return ["Wk 1", "Wk 2", "Wk 3", "Wk 4", "Wk 5", "Wk 6"].map((name, i) => ({
    name,
    attendance: Math.max(0, Math.min(100, base + [4, 2, 1, -1, -2, 0][i]!)),
  }));
}

export function assessmentTrend(students: Student[]) {
  const base = avg(students.map((s) => s.assessmentAverage));
  return ["A1", "A2", "A3"].map((name, i) => ({
    name,
    assessment: Math.max(0, Math.min(100, base + [3, -2, 1][i]!)),
  }));
}

export function coursePerformance(students: Student[], courses: Course[]) {
  return courses.map((c) => {
    const list = students.filter((s) => s.courseId === c.id);
    return {
      name: c.code,
      assessment: avg(list.map((s) => s.assessmentAverage)),
      attendance: avg(list.map((s) => s.attendance)),
      activity: avg(list.map((s) => s.activityLevel)),
    };
  });
}
