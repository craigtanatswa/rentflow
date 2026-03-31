"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Plus, Search, CreditCard } from "lucide-react";
import toast from "react-hot-toast";
import { format, parseISO } from "date-fns";
import { Header } from "@/components/layout/Header";
import { Modal } from "@/components/ui/Modal";
import { PaymentStatusBadge } from "@/components/ui/Badge";
import { ExportDropdown } from "@/components/ui/ExportDropdown";
import { paymentsApi, leasesApi } from "@/lib/api";
import type { Payment, Lease } from "@/types";

function PaymentsContent() {
  const searchParams = useSearchParams();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [leases, setLeases] = useState<Lease[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(searchParams.get("status") || "");
  const [methodFilter, setMethodFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [form, setForm] = useState({ leaseId: "", amount: "", paymentDate: format(new Date(), "yyyy-MM-dd"), paymentMethod: "CASH", notes: "" });

  const fetchAll = () => {
    setLoading(true);
    Promise.all([paymentsApi.getAll(), leasesApi.getAll()])
      .then(([p, l]) => {
        setPayments(p.data.data);
        setLeases(l.data.data.filter((lease: Lease) => lease.status === "ACTIVE"));
      })
      .catch(() => toast.error("Failed to load data"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchAll(); }, []);
  useEffect(() => { setStatusFilter(searchParams.get("status") || ""); }, [searchParams]);

  const filtered = payments.filter((p) => {
    const q = search.toLowerCase();
    if (search && !p.tenantName.toLowerCase().includes(q) && !p.unitNumber?.toLowerCase().includes(q) && !p.propertyName?.toLowerCase().includes(q)) return false;
    if (statusFilter && p.paymentStatus !== statusFilter) return false;
    if (methodFilter && p.paymentMethod !== methodFilter) return false;
    if (dateFrom && p.paymentDate < dateFrom) return false;
    if (dateTo && p.paymentDate > dateTo) return false;
    return true;
  });

  const handleLeaseChange = (leaseId: string) => {
    const lease = leases.find((l) => String(l.id) === leaseId);
    setForm({ ...form, leaseId, amount: lease ? String(lease.monthlyRent) : form.amount });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await paymentsApi.create({
        leaseId: Number(form.leaseId),
        amount: Number(form.amount),
        paymentDate: form.paymentDate,
        paymentMethod: form.paymentMethod as "CASH" | "ECOCASH" | "BANK",
        notes: form.notes || undefined,
      });
      toast.success("Payment recorded");
      setIsModalOpen(false);
      fetchAll();
    } catch {
      toast.error("Failed to record payment");
    } finally {
      setSubmitting(false);
    }
  };

  const clearFilters = () => { setSearch(""); setStatusFilter(""); setMethodFilter(""); setDateFrom(""); setDateTo(""); };
  const hasFilters = search || statusFilter || methodFilter || dateFrom || dateTo;

  const fmtDate = (d: string) => { try { return format(parseISO(d), "MMM d, yyyy"); } catch { return d; } };

  const methodLabel: Record<string, string> = { CASH: "Cash", ECOCASH: "EcoCash", BANK: "Bank" };

  const exportHeaders = ["Tenant", "Unit", "Property", "Amount", "Date", "Method", "Status"];
  const exportRows = filtered.map((p) => [p.tenantName, p.unitNumber, p.propertyName ?? "", p.amount, fmtDate(p.paymentDate), methodLabel[p.paymentMethod] ?? p.paymentMethod, p.paymentStatus]);

  return (
    <div>
      <Header
        title="Payments"
        subtitle="Track rent payments and receipts"
        actions={
          <div className="flex items-center gap-2">
            <ExportDropdown title="Payments" headers={exportHeaders} rows={exportRows} disabled={loading} />
            <button onClick={() => setIsModalOpen(true)} className="btn-primary">
              <Plus size={16} />
              Record Payment
            </button>
          </div>
        }
      />

      <div className="p-6">
        {/* Filters */}
        <div className="filter-bar flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "rgb(var(--text-muted))" }} />
            <input className="input pl-9" placeholder="Search payments..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="select w-40" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="PAID">Paid</option>
            <option value="PENDING">Pending</option>
          </select>
          <select className="select w-36" value={methodFilter} onChange={(e) => setMethodFilter(e.target.value)}>
            <option value="">All Methods</option>
            <option value="CASH">Cash</option>
            <option value="ECOCASH">EcoCash</option>
            <option value="BANK">Bank</option>
          </select>
          <div className="flex items-center gap-2">
            <input className="input w-36" type="date" placeholder="From" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
            <span style={{ color: "rgb(var(--text-muted))" }}>–</span>
            <input className="input w-36" type="date" placeholder="To" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
          </div>
          {hasFilters && (
            <button className="btn-ghost text-xs" onClick={clearFilters}>Clear filters</button>
          )}
          <span className="text-sm ml-auto" style={{ color: "rgb(var(--text-muted))" }}>
            {filtered.length} of {payments.length} payments
          </span>
        </div>

        {/* Table */}
        <div className="table-container">
          <table className="w-full">
            <thead>
              <tr>
                {["Tenant", "Unit / Property", "Amount", "Date", "Method", "Status"].map((h) => (
                  <th key={h} className="table-header">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="table-cell text-center py-12">
                  <div className="flex justify-center">
                    <div className="w-6 h-6 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: "rgb(var(--accent))", borderTopColor: "transparent" }} />
                  </div>
                </td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} className="table-cell text-center py-12">
                  <div className="flex flex-col items-center gap-2">
                    <CreditCard size={32} style={{ color: "rgb(var(--text-muted))" }} />
                    <p className="text-sm" style={{ color: "rgb(var(--text-muted))" }}>No payments found</p>
                  </div>
                </td></tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id} className="table-row">
                    <td className="table-cell">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-semibold shrink-0" style={{ backgroundColor: "rgb(var(--accent))" }}>
                          {p.tenantName.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium text-sm">{p.tenantName}</span>
                      </div>
                    </td>
                    <td className="table-cell">
                      <p className="text-sm font-medium">{p.unitNumber}</p>
                      <p className="text-xs" style={{ color: "rgb(var(--text-muted))" }}>{p.propertyName}</p>
                    </td>
                    <td className="table-cell font-semibold" style={{ color: "rgb(var(--accent))" }}>${p.amount.toLocaleString()}</td>
                    <td className="table-cell text-sm" style={{ color: "rgb(var(--text-secondary))" }}>{fmtDate(p.paymentDate)}</td>
                    <td className="table-cell">
                      <span className="badge-gray text-xs">{methodLabel[p.paymentMethod] || p.paymentMethod}</span>
                    </td>
                    <td className="table-cell"><PaymentStatusBadge status={p.paymentStatus} /></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Record Payment">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Active Lease</label>
            <select className="select" value={form.leaseId} onChange={(e) => handleLeaseChange(e.target.value)} required>
              <option value="">Select lease...</option>
              {leases.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.tenantName} — Unit {l.unitNumber}, {l.propertyName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Amount ($)</label>
            <input className="input" type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
          </div>
          <div>
            <label className="label">Payment Date</label>
            <input className="input" type="date" value={form.paymentDate} onChange={(e) => setForm({ ...form, paymentDate: e.target.value })} required />
          </div>
          <div>
            <label className="label">Payment Method</label>
            <select className="select" value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}>
              <option value="CASH">Cash</option>
              <option value="ECOCASH">EcoCash</option>
              <option value="BANK">Bank Transfer</option>
            </select>
          </div>
          <div>
            <label className="label">Notes (optional)</label>
            <textarea className="input resize-y min-h-[70px]" placeholder="Any notes..." value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={submitting}>{submitting ? "Recording..." : "Record Payment"}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default function PaymentsPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: "rgb(var(--accent))", borderTopColor: "transparent" }} />
      </div>
    }>
      <PaymentsContent />
    </Suspense>
  );
}
