"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Plus, Pencil, Trash2, Search, DoorOpen } from "lucide-react";
import toast from "react-hot-toast";
import { Header } from "@/components/layout/Header";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { UnitStatusBadge } from "@/components/ui/Badge";
import { ExportDropdown } from "@/components/ui/ExportDropdown";
import { unitsApi, propertiesApi } from "@/lib/api";
import type { Unit, Property } from "@/types";

function UnitsContent() {
  const searchParams = useSearchParams();
  const [units, setUnits] = useState<Unit[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUnit, setEditingUnit] = useState<Unit | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Unit | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(searchParams.get("status") || "");
  const [propertyFilter, setPropertyFilter] = useState("");
  const [minRent, setMinRent] = useState("");
  const [maxRent, setMaxRent] = useState("");

  const [form, setForm] = useState({ propertyId: "", unitNumber: "", rentAmount: "" });

  const fetchAll = () => {
    setLoading(true);
    Promise.all([unitsApi.getAll(), propertiesApi.getAll()])
      .then(([u, p]) => {
        setUnits(u.data.data);
        setProperties(p.data.data);
      })
      .catch(() => toast.error("Failed to load data"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchAll(); }, []);
  useEffect(() => { setStatusFilter(searchParams.get("status") || ""); }, [searchParams]);

  const filtered = units.filter((u) => {
    if (search && !u.unitNumber.toLowerCase().includes(search.toLowerCase()) && !u.propertyName?.toLowerCase().includes(search.toLowerCase())) return false;
    if (statusFilter && u.status !== statusFilter) return false;
    if (propertyFilter && String(u.propertyId) !== propertyFilter) return false;
    if (minRent && u.rentAmount < Number(minRent)) return false;
    if (maxRent && u.rentAmount > Number(maxRent)) return false;
    return true;
  });

  const openCreate = () => {
    setEditingUnit(null);
    setForm({ propertyId: "", unitNumber: "", rentAmount: "" });
    setIsModalOpen(true);
  };

  const openEdit = (u: Unit) => {
    setEditingUnit(u);
    setForm({ propertyId: String(u.propertyId), unitNumber: u.unitNumber, rentAmount: String(u.rentAmount) });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = { propertyId: Number(form.propertyId), unitNumber: form.unitNumber, rentAmount: Number(form.rentAmount) };
      if (editingUnit) {
        await unitsApi.update(editingUnit.id, payload);
        toast.success("Unit updated");
      } else {
        await unitsApi.create(payload);
        toast.success("Unit created");
      }
      setIsModalOpen(false);
      fetchAll();
    } catch {
      toast.error("Failed to save unit");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirmed = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await unitsApi.delete(deleteTarget.id);
      toast.success("Unit deleted");
      setDeleteTarget(null);
      fetchAll();
    } catch {
      toast.error("Failed to delete unit");
    } finally {
      setDeleting(false);
    }
  };

  const clearFilters = () => { setSearch(""); setStatusFilter(""); setPropertyFilter(""); setMinRent(""); setMaxRent(""); };
  const hasFilters = search || statusFilter || propertyFilter || minRent || maxRent;

  const exportHeaders = ["Unit #", "Property", "Monthly Rent", "Status"];
  const exportRows = filtered.map((u) => [u.unitNumber, u.propertyName ?? "", u.rentAmount, u.status]);

  return (
    <div>
      <Header
        title="Units"
        subtitle="Manage individual rental units"
        actions={
          <div className="flex items-center gap-2">
            <ExportDropdown title="Units" headers={exportHeaders} rows={exportRows} disabled={loading} />
            <button onClick={openCreate} className="btn-primary">
              <Plus size={16} />
              Add Unit
            </button>
          </div>
        }
      />

      <div className="p-6">
        <div className="filter-bar flex-wrap">
          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "rgb(var(--text-muted))" }} />
            <input className="input pl-9" placeholder="Search units..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="select w-40" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="OCCUPIED">Occupied</option>
            <option value="VACANT">Vacant</option>
          </select>
          <select className="select w-44" value={propertyFilter} onChange={(e) => setPropertyFilter(e.target.value)}>
            <option value="">All Properties</option>
            {properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <div className="flex items-center gap-2">
            <input className="input w-28" placeholder="Min rent" type="number" value={minRent} onChange={(e) => setMinRent(e.target.value)} />
            <span style={{ color: "rgb(var(--text-muted))" }}>–</span>
            <input className="input w-28" placeholder="Max rent" type="number" value={maxRent} onChange={(e) => setMaxRent(e.target.value)} />
          </div>
          {hasFilters && <button className="btn-ghost text-xs" onClick={clearFilters}>Clear filters</button>}
          <span className="text-sm ml-auto" style={{ color: "rgb(var(--text-muted))" }}>{filtered.length} of {units.length} units</span>
        </div>

        <div className="table-container">
          <table className="w-full">
            <thead>
              <tr>
                {["Unit #", "Property", "Monthly Rent", "Status", "Actions"].map((h) => (
                  <th key={h} className="table-header">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="table-cell text-center py-12">
                  <div className="flex justify-center"><div className="w-6 h-6 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: "rgb(var(--accent))", borderTopColor: "transparent" }} /></div>
                </td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={5} className="table-cell text-center py-12">
                  <div className="flex flex-col items-center gap-2">
                    <DoorOpen size={32} style={{ color: "rgb(var(--text-muted))" }} />
                    <p className="text-sm" style={{ color: "rgb(var(--text-muted))" }}>No units found</p>
                  </div>
                </td></tr>
              ) : (
                filtered.map((u) => (
                  <tr key={u.id} className="table-row">
                    <td className="table-cell font-medium">{u.unitNumber}</td>
                    <td className="table-cell" style={{ color: "rgb(var(--text-secondary))" }}>{u.propertyName}</td>
                    <td className="table-cell font-medium" style={{ color: "rgb(var(--accent))" }}>${u.rentAmount.toLocaleString()}</td>
                    <td className="table-cell"><UnitStatusBadge status={u.status} /></td>
                    <td className="table-cell">
                      <div className="flex items-center gap-1">
                        <button onClick={() => openEdit(u)} className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-blue-100 dark:hover:bg-blue-900/30 text-blue-500"><Pencil size={15} /></button>
                        <button onClick={() => setDeleteTarget(u)} className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-red-100 dark:hover:bg-red-900/30 text-red-500"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingUnit ? "Edit Unit" : "Add Unit"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Property</label>
            <select className="select" value={form.propertyId} onChange={(e) => setForm({ ...form, propertyId: e.target.value })} required>
              <option value="">Select property...</option>
              {properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Unit Number</label>
            <input className="input" placeholder="e.g. A-101" value={form.unitNumber} onChange={(e) => setForm({ ...form, unitNumber: e.target.value })} required />
          </div>
          <div>
            <label className="label">Monthly Rent ($)</label>
            <input className="input" type="number" placeholder="e.g. 500" value={form.rentAmount} onChange={(e) => setForm({ ...form, rentAmount: e.target.value })} required />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={submitting}>{submitting ? "Saving..." : editingUnit ? "Update" : "Create"}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDeleteConfirmed} title="Delete Unit" message={`Are you sure you want to delete unit "${deleteTarget?.unitNumber}"?`} confirmLabel="Delete" loading={deleting} />
    </div>
  );
}

export default function UnitsPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: "rgb(var(--accent))", borderTopColor: "transparent" }} />
      </div>
    }>
      <UnitsContent />
    </Suspense>
  );
}
