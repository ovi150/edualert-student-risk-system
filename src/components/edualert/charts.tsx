import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { RISK_COLORS } from "./RiskBadge";
import type { RiskLevel } from "@/lib/edualert/types";

const axis = { fontSize: 12, fill: "var(--color-muted-foreground)" };

export function RiskDistributionChart({
  data,
}: {
  data: { level: RiskLevel; count: number }[];
}) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie data={data} dataKey="count" nameKey="level" innerRadius={60} outerRadius={95} paddingAngle={2}>
          {data.map((d) => (
            <Cell key={d.level} fill={RISK_COLORS[d.level]} />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function TrendChart({
  data,
  dataKey,
  label,
}: {
  data: { name: string; [k: string]: string | number }[];
  dataKey: string;
  label: string;
}) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ left: -20, right: 8, top: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
        <XAxis dataKey="name" tick={axis} />
        <YAxis domain={[0, 100]} tick={axis} />
        <Tooltip />
        <Line
          type="monotone"
          dataKey={dataKey}
          name={label}
          stroke="var(--color-secondary)"
          strokeWidth={2}
          dot={{ r: 3 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function BarsChart({
  data,
  dataKey,
  label,
  color = "var(--color-primary)",
}: {
  data: { name: string; [k: string]: string | number }[];
  dataKey: string;
  label: string;
  color?: string;
}) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ left: -20, right: 8, top: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
        <XAxis dataKey="name" tick={axis} />
        <YAxis tick={axis} />
        <Tooltip />
        <Bar dataKey={dataKey} name={label} fill={color} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
