"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { authApi } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ email: "", password: "" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authApi.login(form.email, form.password);
      login(res.data);
      toast.success("Welcome back!");
      router.push("/dashboard");
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Invalid email or password";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="flex min-h-screen"
      style={{ backgroundColor: "rgb(var(--bg-primary))" }}
    >
      {/* Left branding panel – logo without background, larger and prominent */}
      <div
        className="hidden lg:flex lg:w-1/2 flex-col items-center justify-center p-12"
        style={{ backgroundColor: "rgb(var(--bg-sidebar))", borderRight: "1px solid rgb(var(--border))" }}
      >
        <div className="max-w-md text-center">
          <div className="flex justify-center mb-6 min-h-[180px] items-center">
            <Image
              src="/logo-icon.png"
              alt="Rentflow"
              width={180}
              height={180}
              className="object-contain"
              priority
              unoptimized
            />
          </div>
          <h1 className="text-3xl font-bold mb-2" style={{ color: "rgb(var(--text-primary))" }}>
            Rent<span style={{ color: "rgb(var(--accent))" }}>flow</span>
          </h1>
          <p className="text-lg mb-8" style={{ color: "rgb(var(--text-secondary))" }}>
            Property Rental Management
          </p>
          <div className="grid grid-cols-2 gap-4 text-left">
            {[
              { title: "Manage Properties", desc: "Organize all your rental properties in one place" },
              { title: "Track Payments", desc: "Monitor rent collection and overdue amounts" },
              { title: "Tenant Management", desc: "Keep track of all your tenants and leases" },
              { title: "Maintenance Tracking", desc: "Handle maintenance requests efficiently" },
            ].map(({ title, desc }) => (
              <div key={title} className="rounded-xl p-4" style={{ backgroundColor: "rgb(var(--bg-tertiary))" }}>
                <div className="w-2 h-2 rounded-full mb-2" style={{ backgroundColor: "rgb(var(--accent))" }} />
                <p className="text-sm font-medium mb-1" style={{ color: "rgb(var(--text-primary))" }}>{title}</p>
                <p className="text-xs" style={{ color: "rgb(var(--text-muted))" }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right login form */}
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <div className="w-full max-w-sm">
          {/* Mobile logo – transparent icon, clear */}
          <div className="lg:hidden flex flex-col items-center mb-8">
            <Image
              src="/logo-icon.png"
              alt="Rentflow"
              width={100}
              height={100}
              className="object-contain mb-3"
              priority
              unoptimized
            />
            <h1 className="text-2xl font-bold" style={{ color: "rgb(var(--text-primary))" }}>
              Rent<span style={{ color: "rgb(var(--accent))" }}>flow</span>
            </h1>
          </div>

          <h2 className="text-2xl font-bold mb-1" style={{ color: "rgb(var(--text-primary))" }}>Sign in</h2>
          <p className="text-sm mb-8" style={{ color: "rgb(var(--text-secondary))" }}>
            Enter your credentials to access your account
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Email address</label>
              <input
                type="email"
                className="input"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  className="input pr-10"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ color: "rgb(var(--text-muted))" }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn-primary w-full justify-center py-2.5"
              disabled={loading}
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm" style={{ color: "rgb(var(--text-muted))" }}>
            Don&apos;t have an account?{" "}
            <Link href="/register" className="font-medium" style={{ color: "rgb(var(--accent))" }}>
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
