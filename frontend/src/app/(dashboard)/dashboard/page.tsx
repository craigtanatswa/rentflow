"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { dashboardApi } from "@/lib/api";
import type { DashboardStats } from "@/types";
import {
  Building2,
  DoorOpen,
  Users,
  FileText,
  CreditCard,
  AlertCircle,
  Wrench,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
} from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  iconBg: string;
  trend?: { value: string; positive: boolean };
  onClick?: () => void;
  href?: string;
}

function StatCard({ title, value, subtitle, icon, iconBg, trend, onClick }: StatCardProps) {
  return (
    <div className="stat-card group cursor-pointer" onClick={onClick}>
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${iconBg}`}>
          {icon}
        </div>
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
          style={{ backgroundColor: "rgb(var(--accent))" }}
        >
          <ArrowUpRight size={14} className="text-white" strokeWidth={2.5} />
        </div>
      </div>
      <div>
        <p className="text-2xl font-bold mb-0.5" style={{ color: "rgb(var(--text-primary))" }}>
          {value}
        </p>
        <p className="text-sm font-medium" style={{ color: "rgb(var(--text-secondary))" }}>
          {title}
        </p>
        {subtitle && (
          <p className="text-xs mt-1" style={{ color: "rgb(var(--text-muted))" }}>
            {subtitle}
          </p>
        )}
        {trend && (
          <div className={`flex items-center gap-1 mt-2 text-xs font-medium ${trend.positive ? "text-emerald-600" : "text-red-500"}`}>
            {trend.positive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {trend.value}
          </div>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    dashboardApi.getStats()
      .then(res => setStats(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const occupancyRate = stats
    ? Math.round((stats.occupiedUnits / Math.max(stats.totalUnits, 1)) * 100)
    : 0;

  return (
    <div>
      <Header title="Dashboard" subtitle="Overview of your property portfolio" />

      <div className="p-6">
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <div
              className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
              style={{ borderColor: "rgb(var(--accent))", borderTopColor: "transparent" }}
            />
          </div>
        ) : (
          <div className="space-y-6">
            {/* Primary stats */}
            <div>
              <h2 className="section-heading mb-3">
                Portfolio Overview
              </h2>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                  title="Total Properties"
                  value={stats?.totalProperties ?? 0}
                  icon={<Building2 size={20} className="text-emerald-700 dark:text-emerald-600" />}
                  iconBg="bg-emerald-100 dark:bg-emerald-900/40"
                  onClick={() => router.push("/properties")}
                />
                <StatCard
                  title="Total Units"
                  value={stats?.totalUnits ?? 0}
                  subtitle={`${occupancyRate}% occupied`}
                  icon={<DoorOpen size={20} className="text-emerald-700 dark:text-emerald-600" />}
                  iconBg="bg-emerald-100 dark:bg-emerald-900/40"
                  onClick={() => router.push("/units")}
                />
                <StatCard
                  title="Occupied Units"
                  value={stats?.occupiedUnits ?? 0}
                  icon={<DoorOpen size={20} className="text-emerald-700 dark:text-emerald-600" />}
                  iconBg="bg-emerald-100 dark:bg-emerald-900/40"
                  onClick={() => router.push("/units?status=OCCUPIED")}
                />
                <StatCard
                  title="Vacant Units"
                  value={stats?.vacantUnits ?? 0}
                  icon={<DoorOpen size={20} className="text-emerald-700 dark:text-emerald-600" />}
                  iconBg="bg-emerald-100 dark:bg-emerald-900/40"
                  onClick={() => router.push("/units?status=VACANT")}
                />
              </div>
            </div>

            {/* Financial stats */}
            <div>
              <h2 className="section-heading mb-3">
                Financial & Tenancy
              </h2>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                  title="Active Leases"
                  value={stats?.activeLeasesCount ?? 0}
                  icon={<FileText size={20} className="text-emerald-700 dark:text-emerald-600" />}
                  iconBg="bg-emerald-100 dark:bg-emerald-900/40"
                  onClick={() => router.push("/leases?status=ACTIVE")}
                />
                <StatCard
                  title="Active Tenants"
                  value={stats?.activeLeasesCount ?? 0}
                  icon={<Users size={20} className="text-emerald-700 dark:text-emerald-600" />}
                  iconBg="bg-emerald-100 dark:bg-emerald-900/40"
                  onClick={() => router.push("/tenants")}
                />
                <StatCard
                  title="Rent Collected"
                  value={`$${(stats?.rentCollectedThisMonth ?? 0).toLocaleString()}`}
                  subtitle="This month"
                  icon={<CreditCard size={20} className="text-emerald-700 dark:text-emerald-600" />}
                  iconBg="bg-emerald-100 dark:bg-emerald-900/40"
                  trend={{ value: "This month", positive: true }}
                  onClick={() => router.push("/payments?status=PAID")}
                />
                <StatCard
                  title="Overdue Rent"
                  value={`$${(stats?.overdueRentAmount ?? 0).toLocaleString()}`}
                  subtitle="Click to view overdue"
                  icon={<AlertCircle size={20} className="text-red-500 dark:text-red-400" />}
                  iconBg="bg-red-100 dark:bg-red-900/30"
                  trend={stats?.overdueRentAmount ? { value: "Needs attention", positive: false } : undefined}
                  onClick={() => router.push("/payments?status=PENDING")}
                />
              </div>
            </div>

            {/* Occupancy Rate – after Financial & Tenancy, before Maintenance */}
            <div>
              <h2 className="section-heading mb-3">
                Occupancy Rate
              </h2>
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="section-title">Occupancy</h3>
                  <span
                    className="text-2xl font-bold"
                    style={{ color: "rgb(var(--accent))" }}
                  >
                    {occupancyRate}%
                  </span>
                </div>
                <div className="h-3 rounded-full overflow-hidden" style={{ backgroundColor: "rgb(var(--bg-tertiary))" }}>
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${occupancyRate}%`,
                      background: "linear-gradient(90deg, rgb(10 95 24) 0%, rgb(13 118 30) 100%)",
                    }}
                  />
                </div>
                <div className="flex justify-between mt-3 text-xs" style={{ color: "rgb(var(--text-muted))" }}>
                  <span>{(stats?.totalUnits ?? 0) - (stats?.vacantUnits ?? 0)} occupied</span>
                  <span>{stats?.vacantUnits ?? 0} vacant</span>
                </div>
              </div>
            </div>

            {/* Maintenance */}
            <div>
              <h2 className="section-heading mb-3">
                Maintenance
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <StatCard
                  title="Open Maintenance"
                  value={stats?.openMaintenanceRequests ?? 0}
                  icon={<Wrench size={20} className="text-emerald-700 dark:text-emerald-600" />}
                  iconBg="bg-emerald-100 dark:bg-emerald-900/40"
                  onClick={() => router.push("/maintenance?status=OPEN")}
                />
                <StatCard
                  title="In Progress"
                  value="—"
                  icon={<Wrench size={20} className="text-emerald-700 dark:text-emerald-600" />}
                  iconBg="bg-emerald-100 dark:bg-emerald-900/40"
                  onClick={() => router.push("/maintenance?status=IN_PROGRESS")}
                />
                <StatCard
                  title="Resolved"
                  value="—"
                  icon={<Wrench size={20} className="text-emerald-700 dark:text-emerald-600" />}
                  iconBg="bg-emerald-100 dark:bg-emerald-900/40"
                  onClick={() => router.push("/maintenance?status=RESOLVED")}
                />
              </div>
            </div>

            {/* Quick Actions */}
            <div>
              <h2 className="section-heading mb-3">Quick Actions</h2>
              <div className="card">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: "Add Property", href: "/properties", icon: Building2, color: "text-emerald-700 dark:text-emerald-600", bg: "bg-emerald-100 dark:bg-emerald-900/30" },
                  { label: "Add Tenant", href: "/tenants", icon: Users, color: "text-emerald-700 dark:text-emerald-600", bg: "bg-emerald-100 dark:bg-emerald-900/30" },
                  { label: "New Lease", href: "/leases", icon: FileText, color: "text-emerald-700 dark:text-emerald-600", bg: "bg-emerald-100 dark:bg-emerald-900/30" },
                  { label: "Record Payment", href: "/payments", icon: CreditCard, color: "text-emerald-700 dark:text-emerald-600", bg: "bg-emerald-100 dark:bg-emerald-900/30" },
                ].map(({ label, href, icon: Icon, color, bg }) => (
                  <button
                    key={href}
                    onClick={() => router.push(href)}
                    className="flex flex-col items-center gap-2 p-4 rounded-xl transition-all hover:scale-105"
                    style={{ backgroundColor: "rgb(var(--bg-tertiary))" }}
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${bg}`}>
                      <Icon size={20} className={color} />
                    </div>
                    <span className="text-xs font-medium text-center" style={{ color: "rgb(var(--text-secondary))" }}>
                      {label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
