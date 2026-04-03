"use client";

import { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend,
} from "recharts";
import { Header } from "@/components/layout/Header";
import { dashboardApi, paymentsApi, maintenanceApi, leasesApi } from "@/lib/api";
import type { DashboardStats, Payment, MaintenanceRequest } from "@/types";
import { format, parseISO, subMonths, startOfYear, endOfDay, isWithinInterval } from "date-fns";

function isInCalendarYearToDate(isoDate: string): boolean {
  try {
    return isWithinInterval(parseISO(isoDate), {
      start: startOfYear(new Date()),
      end: endOfDay(new Date()),
    });
  } catch {
    return false;
  }
}

const COLORS = ["#0d761e", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"];

function ChartCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="card">
      <div className="mb-5">
        <h3 className="section-title">{title}</h3>
        {subtitle && <p className="text-sm mt-0.5" style={{ color: "rgb(var(--text-muted))" }}>{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { value: number; name: string; color: string }[]; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg p-3 shadow-xl text-sm" style={{ backgroundColor: "rgb(var(--bg-secondary))", border: "1px solid rgb(var(--border))" }}>
        <p className="font-medium mb-1" style={{ color: "rgb(var(--text-primary))" }}>{label}</p>
        {payload.map((entry, i) => (
          <p key={i} style={{ color: entry.color }}>
            {entry.name}: {typeof entry.value === "number" && entry.name?.includes("$") ? `$${entry.value.toLocaleString()}` : entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function AnalyticsPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [maintenance, setMaintenance] = useState<MaintenanceRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      dashboardApi.getStats(),
      paymentsApi.getAll(),
      maintenanceApi.getAll(),
    ])
      .then(([s, p, m]) => {
        setStats(s.data.data);
        setPayments(p.data.data || []);
        setMaintenance(m.data.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const paymentsYtd = payments.filter((p) => isInCalendarYearToDate(p.paymentDate));
  const maintenanceYtd = maintenance.filter((m) => isInCalendarYearToDate(m.createdAt));

  // Monthly revenue data (last 6 months)
  const monthlyRevenue = Array.from({ length: 6 }, (_, i) => {
    const month = subMonths(new Date(), 5 - i);
    const key = format(month, "yyyy-MM");
    const monthPayments = payments.filter((p) => {
      try { return format(parseISO(p.paymentDate), "yyyy-MM") === key && p.paymentStatus === "PAID"; } catch { return false; }
    });
    return {
      month: format(month, "MMM"),
      "Revenue ($)": monthPayments.reduce((sum, p) => sum + p.amount, 0),
      Payments: monthPayments.length,
    };
  });

  // Occupancy data
  const occupancyData = stats ? [
    { name: "Occupied", value: stats.occupiedUnits },
    { name: "Vacant", value: stats.vacantUnits },
  ] : [];

  // Maintenance status breakdown
  const maintenanceData = [
    { status: "Open", count: maintenance.filter((m) => m.status === "OPEN").length },
    { status: "In Progress", count: maintenance.filter((m) => m.status === "IN_PROGRESS").length },
    { status: "Resolved", count: maintenance.filter((m) => m.status === "RESOLVED").length },
  ];

  // Payment method breakdown
  const paymentMethodData = ["CASH", "ECOCASH", "BANK"].map((method) => ({
    method: method === "ECOCASH" ? "EcoCash" : method.charAt(0) + method.slice(1).toLowerCase(),
    count: payments.filter((p) => p.paymentMethod === method).length,
    amount: payments.filter((p) => p.paymentMethod === method).reduce((s, p) => s + p.amount, 0),
  }));

  if (loading) {
    return (
      <div>
        <Header title="Analytics" subtitle="Insights about your property portfolio" />
        <div className="flex items-center justify-center py-24">
          <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: "rgb(var(--accent))", borderTopColor: "transparent" }} />
        </div>
      </div>
    );
  }

  return (
    <div>
      <Header title="Analytics" subtitle="Insights about your property portfolio" />

      <div className="p-6 space-y-6">
        {/* Summary row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: "Total Revenue (YTD)",
              value: `$${paymentsYtd.filter((p) => p.paymentStatus === "PAID").reduce((s, p) => s + p.amount, 0).toLocaleString()}`,
              color: "text-emerald-600",
            },
            {
              label: "Pending Amount (YTD)",
              value: `$${paymentsYtd.filter((p) => p.paymentStatus === "PENDING").reduce((s, p) => s + p.amount, 0).toLocaleString()}`,
              color: "text-yellow-500",
            },
            { label: "Total Payments (YTD)", value: paymentsYtd.length, color: "text-blue-500" },
            { label: "Maintenance Requests (YTD)", value: maintenanceYtd.length, color: "text-purple-500" },
          ].map(({ label, value, color }) => (
            <div key={label} className="card-sm">
              <p className="text-xs font-medium mb-1 uppercase tracking-wider" style={{ color: "rgb(var(--text-muted))" }}>{label}</p>
              <p className={`text-2xl font-bold ${color}`}>{value}</p>
            </div>
          ))}
        </div>

        {/* Revenue chart */}
        <ChartCard title="Monthly Revenue" subtitle="Rent collected over the last 6 months">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={monthlyRevenue} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--border))" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: "rgb(var(--text-muted))", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "rgb(var(--text-muted))", fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="Revenue ($)" fill="rgb(var(--accent))" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Two-column charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Occupancy pie */}
          <ChartCard title="Unit Occupancy" subtitle="Current occupancy breakdown">
            <div className="flex items-center gap-6">
              <ResponsiveContainer width="50%" height={200}>
                <PieChart>
                  <Pie data={occupancyData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                    {occupancyData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-3">
                {occupancyData.map((entry, i) => (
                  <div key={entry.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                      <span className="text-sm" style={{ color: "rgb(var(--text-secondary))" }}>{entry.name}</span>
                    </div>
                    <span className="text-sm font-semibold" style={{ color: "rgb(var(--text-primary))" }}>{entry.value}</span>
                  </div>
                ))}
                {stats && (
                  <div className="pt-2 mt-2" style={{ borderTop: "1px solid rgb(var(--border))" }}>
                    <p className="text-xs" style={{ color: "rgb(var(--text-muted))" }}>
                      Occupancy Rate:{" "}
                      <span className="font-semibold text-emerald-500">
                        {Math.round((stats.occupiedUnits / Math.max(stats.totalUnits, 1)) * 100)}%
                      </span>
                    </p>
                  </div>
                )}
              </div>
            </div>
          </ChartCard>

          {/* Maintenance chart */}
          <ChartCard title="Maintenance Requests" subtitle="Breakdown by status">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={maintenanceData} layout="vertical" margin={{ top: 0, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--border))" horizontal={false} />
                <XAxis type="number" tick={{ fill: "rgb(var(--text-muted))", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="status" tick={{ fill: "rgb(var(--text-muted))", fontSize: 12 }} axisLine={false} tickLine={false} width={80} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                  {maintenanceData.map((_, i) => (
                    <Cell key={i} fill={["#ef4444", "#f59e0b", "#0d761e"][i]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* Payment methods + Line chart */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Payment methods */}
          <ChartCard title="Payment Methods" subtitle="Breakdown of how payments are made">
            <div className="space-y-3">
              {paymentMethodData.map((item, i) => {
                const maxAmount = Math.max(...paymentMethodData.map((d) => d.amount), 1);
                return (
                  <div key={item.method}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span style={{ color: "rgb(var(--text-secondary))" }}>{item.method}</span>
                      <span className="font-medium" style={{ color: "rgb(var(--text-primary))" }}>
                        {item.count} payments · ${item.amount.toLocaleString()}
                      </span>
                    </div>
                    <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: "rgb(var(--bg-tertiary))" }}>
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${(item.amount / maxAmount) * 100}%`, backgroundColor: COLORS[i] }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </ChartCard>

          {/* Payment count trend */}
          <ChartCard title="Payment Volume" subtitle="Number of payments per month">
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={monthlyRevenue} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--border))" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: "rgb(var(--text-muted))", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "rgb(var(--text-muted))", fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="Payments" stroke="rgb(var(--accent))" strokeWidth={2.5} dot={{ fill: "rgb(var(--accent))", r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      </div>
    </div>
  );
}
