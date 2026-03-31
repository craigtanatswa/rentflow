"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Plus, Search, Wrench, PlayCircle, CheckCircle } from "lucide-react";
import toast from "react-hot-toast";
import { format, parseISO } from "date-fns";
import { Header } from "@/components/layout/Header";
import { Modal } from "@/components/ui/Modal";
import { MaintenanceStatusBadge } from "@/components/ui/Badge";
import { ExportDropdown } from "@/components/ui/ExportDropdown";
import { maintenanceApi, propertiesApi, unitsApi, tenantsApi } from "@/lib/api";
import type { MaintenanceRequest, Property, Unit, Tenant } from "@/types";

function MaintenanceContent() {
  const searchParams = useSearchParams();
  const [requests, setRequests] = useState<MaintenanceRequest[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(searchParams.get("status") || "");
  const [propertyFilter, setPropertyFilter] = useState("");

  const [form, setForm] = useState({ propertyId: "", unitId: "", tenantId: "", issueDescription: "" });

  const fetchAll = () => {
    setLoading(true);
    Promise.all([maintenanceApi.getAll(), propertiesApi.getAll(), unitsApi.getAll(), tenantsApi.getAll()])
      .then(([m, p, u, t]) => {
        setRequests(m.data.data);
        setProperties(p.data.data);
        setUnits(u.data.data);
        setTenants(t.data.data);
      })
      .catch(() => toast.error("Failed to load data"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchAll(); }, []);
  useEffect(() => { setStatusFilter(searchParams.get("status") || ""); }, [searchParams]);

  const filteredUnits = form.propertyId ? units.filter((u) => String(u.propertyId) === form.propertyId) : units;

  const filtered = requests.filter((r) => {
    const q = search.toLowerCase();
    if (search && !r.propertyName?.toLowerCase().includes(q) && !r.issueDescription.toLowerCase().includes(q) && !r.tenantName?.toLowerCase().includes(q)) return false;
    if (statusFilter && r.status !== statusFilter) return false;
    if (propertyFilter && String(r.propertyId) !== propertyFilter) return false;
    return true;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await maintenanceApi.create({
        propertyId: Number(form.propertyId),
        unitId: form.unitId ? Number(form.unitId) : undefined,
        tenantId: form.tenantId ? Number(form.tenantId) : undefined,
        issueDescription: form.issueDescription,
      });
      toast.success("Maintenance request submitted");
      setIsModalOpen(false);
      setForm({ propertyId: "", unitId: "", tenantId: "", issueDescription: "" });
      fetchAll();
    } catch {
      toast.error("Failed to submit request");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusUpdate = async (id: number, status: "IN_PROGRESS" | "RESOLVED") => {
    setUpdatingId(id);
    try {
      await maintenanceApi.updateStatus(id, status);
      toast.success(`Status updated to ${status === "IN_PROGRESS" ? "In Progress" : "Resolved"}`);
      fetchAll();
    } catch {
      toast.error("Failed to update status");
    } finally {
      setUpdatingId(null);
    }
  };

  const clearFilters = () => { setSearch(""); setStatusFilter(""); setPropertyFilter(""); };
  const hasFilters = search || statusFilter || propertyFilter;

  const fmtDate = (d: string) => { try { return format(parseISO(d), "MMM d, yyyy"); } catch { return d; } };

  const exportHeaders = ["Property", "Unit", "Tenant", "Issue", "Status", "Submitted"];
  const exportRows = filtered.map((r) => [r.propertyName ?? "", r.unitNumber ? `Unit ${r.unitNumber}` : "—", r.tenantName ?? "—", r.issueDescription, r.status, fmtDate(r.createdAt)]);

  return (
    <div>
      <Header
        title="Maintenance"
        subtitle="Track and manage maintenance requests"
        actions={
          <div className="flex items-center gap-2">
            <ExportDropdown title="Maintenance" headers={exportHeaders} rows={exportRows} disabled={loading} />
            <button onClick={() => setIsModalOpen(true)} className="btn-primary">
              <Plus size={16} />
              New Request
            </button>
          </div>
        }
      />

      <div className="p-6">
        {/* Filters */}
        <div className="filter-bar">
          <div className="relative flex-1 max-w-xs">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "rgb(var(--text-muted))" }} />
            <input className="input pl-9" placeholder="Search requests..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="select w-40" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
          </select>
          <select className="select w-44" value={propertyFilter} onChange={(e) => setPropertyFilter(e.target.value)}>
            <option value="">All Properties</option>
            {properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          {hasFilters && (
            <button className="btn-ghost text-xs" onClick={clearFilters}>Clear filters</button>
          )}
          <span className="text-sm ml-auto" style={{ color: "rgb(var(--text-muted))" }}>
            {filtered.length} of {requests.length} requests
          </span>
        </div>

        {/* Table */}
        <div className="table-container">
          <table className="w-full">
            <thead>
              <tr>
                {["Property", "Unit / Tenant", "Issue", "Status", "Submitted", "Actions"].map((h) => (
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
                    <Wrench size={32} style={{ color: "rgb(var(--text-muted))" }} />
                    <p className="text-sm" style={{ color: "rgb(var(--text-muted))" }}>No maintenance requests found</p>
                  </div>
                </td></tr>
              ) : (
                filtered.map((r) => (
                  <tr key={r.id} className="table-row">
                    <td className="table-cell font-medium">{r.propertyName}</td>
                    <td className="table-cell">
                      {r.unitNumber && <p className="text-sm font-medium">Unit {r.unitNumber}</p>}
                      {r.tenantName && <p className="text-xs" style={{ color: "rgb(var(--text-muted))" }}>{r.tenantName}</p>}
                      {!r.unitNumber && !r.tenantName && <span style={{ color: "rgb(var(--text-muted))" }}>—</span>}
                    </td>
                    <td className="table-cell max-w-xs">
                      <p className="text-sm truncate" title={r.issueDescription}>{r.issueDescription}</p>
                    </td>
                    <td className="table-cell"><MaintenanceStatusBadge status={r.status} /></td>
                    <td className="table-cell text-sm" style={{ color: "rgb(var(--text-secondary))" }}>{fmtDate(r.createdAt)}</td>
                    <td className="table-cell">
                      <div className="flex items-center gap-1">
                        {r.status === "OPEN" && (
                          <button
                            onClick={() => handleStatusUpdate(r.id, "IN_PROGRESS")}
                            disabled={updatingId === r.id}
                            className="flex items-center gap-1 text-xs font-medium text-blue-500 hover:text-blue-600 transition-colors disabled:opacity-50"
                          >
                            <PlayCircle size={14} />
                            Start
                          </button>
                        )}
                        {r.status === "IN_PROGRESS" && (
                          <button
                            onClick={() => handleStatusUpdate(r.id, "RESOLVED")}
                            disabled={updatingId === r.id}
                            className="flex items-center gap-1 text-xs font-medium text-emerald-600 hover:text-emerald-700 transition-colors disabled:opacity-50"
                          >
                            <CheckCircle size={14} />
                            Resolve
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="New Maintenance Request">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Property</label>
            <select className="select" value={form.propertyId} onChange={(e) => setForm({ ...form, propertyId: e.target.value, unitId: "" })} required>
              <option value="">Select property...</option>
              {properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Unit (optional)</label>
            <select className="select" value={form.unitId} onChange={(e) => setForm({ ...form, unitId: e.target.value })}>
              <option value="">Select unit...</option>
              {filteredUnits.map((u) => <option key={u.id} value={u.id}>{u.unitNumber}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Tenant (optional)</label>
            <select className="select" value={form.tenantId} onChange={(e) => setForm({ ...form, tenantId: e.target.value })}>
              <option value="">Select tenant...</option>
              {tenants.map((t) => <option key={t.id} value={t.id}>{t.fullName}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Issue Description</label>
            <textarea className="input resize-y min-h-[100px]" placeholder="Describe the maintenance issue..." value={form.issueDescription} onChange={(e) => setForm({ ...form, issueDescription: e.target.value })} required />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={submitting}>{submitting ? "Submitting..." : "Submit Request"}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default function MaintenancePage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: "rgb(var(--accent))", borderTopColor: "transparent" }} />
      </div>
    }>
      <MaintenanceContent />
    </Suspense>
  );
}
