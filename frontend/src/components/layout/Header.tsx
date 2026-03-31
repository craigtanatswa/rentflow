"use client";

import { Bell } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

interface HeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export function Header({ title, subtitle, actions }: HeaderProps) {
  const { user } = useAuth();

  return (
    <div
      className="flex items-center justify-between px-6 h-20 min-h-20 sticky top-0 z-10"
      style={{
        backgroundColor: "rgb(var(--bg-secondary))",
        borderBottom: "1px solid rgb(var(--border))",
        boxShadow: "0 1px 0 rgb(var(--border))",
      }}
    >
      <div>
        <h1 className="page-title">{title}</h1>
        {subtitle && <p className="page-subtitle mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        {actions}
        <button
          className="relative w-9 h-9 rounded-lg flex items-center justify-center transition-colors"
          style={{ backgroundColor: "rgb(var(--bg-tertiary))" }}
        >
          <Bell size={18} style={{ color: "rgb(var(--text-secondary))" }} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-600" />
        </button>
        {user && (
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center text-white text-sm font-semibold"
            style={{ backgroundColor: "rgb(var(--accent))" }}
          >
            {user.name?.charAt(0).toUpperCase()}
          </div>
        )}
      </div>
    </div>
  );
}
