import type { Band, RiskAssessment, RiskLevel, RiskRules, Student } from "./types";

export const DEFAULT_RISK_RULES: RiskRules = {
  attendance: [
    { min: 90, points: 0 },
    { min: 80, points: 10 },
    { min: 70, points: 20 },
    { min: 60, points: 30 },
    { min: 0, points: 40 },
  ],
  assessment: [
    { min: 80, points: 0 },
    { min: 70, points: 10 },
    { min: 60, points: 20 },
    { min: 50, points: 30 },
    { min: 0, points: 40 },
  ],
  activity: [
    { min: 80, points: 0 },
    { min: 70, points: 5 },
    { min: 60, points: 10 },
    { min: 50, points: 15 },
    { min: 0, points: 20 },
  ],
  boundaries: { low: 24, medium: 49, high: 74 },
};

function pointsFor(value: number, bands: Band[]): number {
  const sorted = [...bands].sort((a, b) => b.min - a.min);
  for (const band of sorted) {
    if (value >= band.min) return band.points;
  }
  return sorted[sorted.length - 1]?.points ?? 0;
}

export const calculateAttendancePoints = (v: number, rules: RiskRules) =>
  pointsFor(v, rules.attendance);
export const calculateAssessmentPoints = (v: number, rules: RiskRules) =>
  pointsFor(v, rules.assessment);
export const calculateActivityPoints = (v: number, rules: RiskRules) =>
  pointsFor(v, rules.activity);

export function calculateTotalScore(
  attendancePoints: number,
  assessmentPoints: number,
  activityPoints: number,
): number {
  return Math.min(100, attendancePoints + assessmentPoints + activityPoints);
}

export function determineRiskLevel(score: number, rules: RiskRules): RiskLevel {
  const { low, medium, high } = rules.boundaries;
  if (score <= low) return "LOW";
  if (score <= medium) return "MEDIUM";
  if (score <= high) return "HIGH";
  return "CRITICAL";
}

export function generateRiskReasons(
  student: Pick<Student, "attendance" | "assessmentAverage" | "activityLevel">,
  points: { attendancePoints: number; assessmentPoints: number; activityPoints: number },
): string[] {
  const reasons: string[] = [];
  if (points.attendancePoints > 0)
    reasons.push(
      `Attendance is below the recommended level (${student.attendance}% → +${points.attendancePoints} points).`,
    );
  if (points.assessmentPoints > 0)
    reasons.push(
      `Assessment performance requires attention (${student.assessmentAverage}% → +${points.assessmentPoints} points).`,
    );
  if (points.activityPoints > 0)
    reasons.push(
      `Learning activity is below the recommended level (${student.activityLevel}% → +${points.activityPoints} points).`,
    );
  if (reasons.length === 0)
    reasons.push("All monitored academic indicators are within recommended levels.");
  return reasons;
}

export function generateRecommendations(
  student: Pick<Student, "attendance" | "assessmentAverage" | "activityLevel">,
  riskLevel: RiskLevel,
): string[] {
  const recs: string[] = [];
  if (student.attendance < 75) recs.push("Improve attendance to reduce academic risk.");
  else recs.push("Maintain your regular attendance — it is supporting your progress.");
  if (student.assessmentAverage < 60)
    recs.push("Focus on upcoming assessments and seek academic support.");
  else recs.push("Continue completing upcoming assessments on time.");
  if (student.activityLevel < 60)
    recs.push("Increase weekly learning activity and participation.");
  else recs.push("Keep up your weekly learning activity and participation.");
  if (riskLevel === "HIGH" || riskLevel === "CRITICAL")
    recs.push("Consider contacting your lecturer or academic advisor for support.");
  return recs;
}

export function calculateAcademicRisk(
  student: Pick<
    Student,
    "id" | "attendance" | "assessmentAverage" | "activityLevel"
  >,
  rules: RiskRules = DEFAULT_RISK_RULES,
): RiskAssessment {
  const attendancePoints = calculateAttendancePoints(student.attendance, rules);
  const assessmentPoints = calculateAssessmentPoints(student.assessmentAverage, rules);
  const activityPoints = calculateActivityPoints(student.activityLevel, rules);
  const totalScore = calculateTotalScore(attendancePoints, assessmentPoints, activityPoints);
  const riskLevel = determineRiskLevel(totalScore, rules);

  return {
    id: `risk-${student.id}-${totalScore}`,
    studentId: student.id,
    attendancePoints,
    assessmentPoints,
    activityPoints,
    totalScore,
    riskLevel,
    reasons: generateRiskReasons(student, {
      attendancePoints,
      assessmentPoints,
      activityPoints,
    }),
    evaluatedAt: new Date().toISOString(),
  };
}
