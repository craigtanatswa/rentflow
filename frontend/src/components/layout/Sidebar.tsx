"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useAuth } from "@/context/AuthContext";
import {
  LayoutDashboard,
  Building2,
  DoorOpen,
  Users,
  FileText,
  CreditCard,
  Wrench,
  BarChart3,
  LogOut,
  Sun,
  Moon,
  ChevronRight,
} from "lucide-react";
import { clsx } from "clsx";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/properties", label: "Properties", icon: Building2 },
  { href: "/units", label: "Units", icon: DoorOpen },
  { href: "/tenants", label: "Tenants", icon: Users },
  { href: "/leases", label: "Leases", icon: FileText },
  { href: "/payments", label: "Payments", icon: CreditCard },
  { href: "/maintenance", label: "Maintenance", icon: Wrench },
];

export function Sidebar() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const { user, logout } = useAuth();

  return (
    <aside
      className="flex flex-col w-64 shrink-0 h-screen sticky top-0 border-r"
      style={{ borderColor: "rgb(var(--border))", backgroundColor: "rgb(var(--bg-sidebar))" }}
    >
      {/* Logo row – same height as header for alignment */}
      <div
        className="flex items-center gap-4 px-5 h-20 min-h-20"
        style={{ borderBottom: "1px solid rgb(var(--border))" }}
      >
        <div className="relative w-20 h-20 shrink-0 flex items-center justify-center min-w-[80px] min-h-[80px]">
          <Image
            src="/logo-icon.png"
            alt="Rentflow"
            width={80}
            height={80}
            className="object-contain w-full h-full"
            priority
            unoptimized
          />
        </div>
        <span className="text-xl font-bold tracking-tight" style={{ color: "rgb(var(--text-primary))" }}>
          Rent<span style={{ color: "rgb(var(--accent))" }}>flow</span>
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        <p className="px-3 mb-2 text-xs font-medium uppercase tracking-widest" style={{ color: "rgb(var(--text-muted))" }}>
          Menu
        </p>
        <ul className="space-y-0.5">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href || pathname.startsWith(href + "/");
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={clsx("sidebar-link group", isActive && "active")}
                >
                  <Icon size={18} className="shrink-0" />
                  <span className="flex-1">{label}</span>
                  {isActive && (
                    <ChevronRight size={14} className="opacity-90 text-white" />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Bottom section */}
      <div className="px-3 pb-4 space-y-1" style={{ borderTop: "1px solid rgb(var(--border))", paddingTop: "12px" }}>
        {/* Theme toggle */}
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="sidebar-link w-full"
        >
          {theme === "dark" ? (
            <>
              <Sun size={18} className="shrink-0" />
              <span>Light Mode</span>
            </>
          ) : (
            <>
              <Moon size={18} className="shrink-0" />
              <span>Dark Mode</span>
            </>
          )}
        </button>

        {/* User info + logout */}
        {user && (
          <div className="mt-2 pt-2" style={{ borderTop: "1px solid rgb(var(--border))" }}>
            <div className="flex items-center gap-3 px-3 py-2 rounded-lg mb-1">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-semibold shrink-0"
                style={{ backgroundColor: "rgb(var(--accent))" }}
              >
                {user.name?.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate" style={{ color: "rgb(var(--text-primary))" }}>
                  {user.name}
                </p>
                <p className="text-xs truncate" style={{ color: "rgb(var(--text-muted))" }}>
                  {user.role}
                </p>
              </div>
            </div>
            <button onClick={logout} className="sidebar-link w-full text-red-500 hover:text-red-500">
              <LogOut size={18} className="shrink-0" />
              <span>Sign Out</span>
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
