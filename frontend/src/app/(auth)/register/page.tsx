"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { authApi } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "LANDLORD", companyName: "" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authApi.register({ name: form.name, email: form.email, password: form.password, role: form.role, companyName: form.companyName || undefined });
      login({ ...res.data, companyName: form.companyName || undefined });
      toast.success("Account created!");
      router.push("/dashboard");
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Failed to create account";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="flex min-h-screen items-center justify-center p-8"
      style={{ backgroundColor: "rgb(var(--bg-primary))" }}
    >
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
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

        <h2 className="text-2xl font-bold mb-1" style={{ color: "rgb(var(--text-primary))" }}>Create account</h2>
        <p className="text-sm mb-8" style={{ color: "rgb(var(--text-secondary))" }}>
          Get started with Rentflow today
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Full Name</label>
            <input className="input" placeholder="John Doe" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label className="label">Email address</label>
            <input type="email" className="input" placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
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
              <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2" onClick={() => setShowPassword(!showPassword)} style={{ color: "rgb(var(--text-muted))" }}>
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <div>
            <label className="label">Company / Agency / Alias name</label>
            <input
              className="input"
              placeholder="e.g. Acme Property Management"
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Role</label>
            <select className="select" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="LANDLORD">Landlord</option>
              <option value="MANAGER">Property Manager</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>

          <button type="submit" className="btn-primary w-full justify-center py-2.5" disabled={loading}>
            {loading && <Loader2 size={16} className="animate-spin" />}
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm" style={{ color: "rgb(var(--text-muted))" }}>
          Already have an account?{" "}
          <Link href="/login" className="font-medium" style={{ color: "rgb(var(--accent))" }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
