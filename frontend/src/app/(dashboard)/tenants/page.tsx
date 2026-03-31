"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Search, Users } from "lucide-react";
import toast from "react-hot-toast";
import { Header } from "@/components/layout/Header";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ExportDropdown } from "@/components/ui/ExportDropdown";
import { tenantsApi } from "@/lib/api";
import type { Tenant } from "@/types";

export default function TenantsPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Tenant | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState("");

  const [form, setForm] = useState({ fullName: "", phone: "", email: "", idNumber: "" });

  const fetchTenants = () => {
    setLoading(true);
    tenantsApi.getAll()
      .then((res) => setTenants(res.data.data))
      .catch(() => toast.error("Failed to load tenants"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchTenants(); }, []);

  const filtered = tenants.filter((t) => {
    const q = search.toLowerCase();
    return (
      t.fullName.toLowerCase().includes(q) ||
      t.phone?.toLowerCase().includes(q) ||
      t.email?.toLowerCase().includes(q) ||
      t.idNumber?.toLowerCase().includes(q)
    );
  });

  const exportHeaders = ["Tenant", "Phone", "Email", "ID Number"];
  const exportRows = filtered.map((t) => [t.fullName, t.phone ?? "", t.email ?? "", t.idNumber ?? ""]);

  const openCreate = () => {
    setEditingTenant(null);
    setForm({ fullName: "", phone: "", email: "", idNumber: "" });
    setIsModalOpen(true);
  };

  const openEdit = (t: Tenant) => {
    setEditingTenant(t);
    setForm({ fullName: t.fullName, phone: t.phone || "", email: t.email || "", idNumber: t.idNumber || "" });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingTenant) {
        await tenantsApi.update(editingTenant.id, form);
        toast.success("Tenant updated");
      } else {
        await tenantsApi.create(form);
        toast.success("Tenant created");
      }
      setIsModalOpen(false);
      fetchTenants();
    } catch {
      toast.error("Failed to save tenant");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirmed = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await tenantsApi.delete(deleteTarget.id);
      toast.success("Tenant deleted");
      setDeleteTarget(null);
      fetchTenants();
    } catch {
      toast.error("Failed to delete tenant");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <Header
        title="Tenants"
        subtitle="Manage your tenants"
        actions={
          <div className="flex items-center gap-2">
            <ExportDropdown title="Tenants" headers={exportHeaders} rows={exportRows} disabled={loading} />
            <button onClick={openCreate} className="btn-primary">
              <Plus size={16} />
              Add Tenant
            </button>
          </div>
        }
      />

      <div className="p-6">
        {/* Filters */}
        <div className="filter-bar">
          <div className="relative flex-1 max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "rgb(var(--text-muted))" }} />
            <input className="input pl-9" placeholder="Search by name, phone, email, or ID..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <span className="text-sm ml-auto" style={{ color: "rgb(var(--text-muted))" }}>
            {filtered.length} of {tenants.length} tenants
          </span>
        </div>

        {/* Table */}
        <div className="table-container">
          <table className="w-full">
            <thead>
              <tr>
                {["Tenant", "Phone", "Email", "ID Number", "Actions"].map((h) => (
                  <th key={h} className="table-header">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="table-cell text-center py-12">
                  <div className="flex justify-center">
                    <div className="w-6 h-6 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: "rgb(var(--accent))", borderTopColor: "transparent" }} />
                  </div>
                </td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={5} className="table-cell text-center py-12">
                  <div className="flex flex-col items-center gap-2">
                    <Users size={32} style={{ color: "rgb(var(--text-muted))" }} />
                    <p className="text-sm" style={{ color: "rgb(var(--text-muted))" }}>
                      {search ? "No tenants match your search" : "No tenants yet"}
                    </p>
                  </div>
                </td></tr>
              ) : (
                filtered.map((t) => (
                  <tr key={t.id} className="table-row">
                    <td className="table-cell">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-semibold shrink-0"
                          style={{ backgroundColor: "rgb(var(--accent))" }}
                        >
                          {t.fullName.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium">{t.fullName}</span>
                      </div>
                    </td>
                    <td className="table-cell" style={{ color: "rgb(var(--text-secondary))" }}>{t.phone || "—"}</td>
                    <td className="table-cell" style={{ color: "rgb(var(--text-secondary))" }}>{t.email || "—"}</td>
                    <td className="table-cell" style={{ color: "rgb(var(--text-secondary))" }}>{t.idNumber || "—"}</td>
                    <td className="table-cell">
                      <div className="flex items-center gap-1">
                        <button onClick={() => openEdit(t)} className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-blue-100 dark:hover:bg-blue-900/30 text-blue-500">
                          <Pencil size={15} />
                        </button>
                        <button onClick={() => setDeleteTarget(t)} className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-red-100 dark:hover:bg-red-900/30 text-red-500">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingTenant ? "Edit Tenant" : "Add Tenant"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Full Name</label>
            <input className="input" placeholder="e.g. John Doe" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
          </div>
          <div>
            <label className="label">Phone Number</label>
            <input className="input" placeholder="e.g. +263 77 123 4567" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div>
            <label className="label">Email Address</label>
            <input className="input" type="email" placeholder="e.g. john@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="label">ID Number</label>
            <input className="input" placeholder="National ID / Passport" value={form.idNumber} onChange={(e) => setForm({ ...form, idNumber: e.target.value })} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={submitting}>{submitting ? "Saving..." : editingTenant ? "Update" : "Create"}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirmed}
        title="Delete Tenant"
        message={`Are you sure you want to delete "${deleteTarget?.fullName}"?`}
        confirmLabel="Delete"
        loading={deleting}
      />
    </div>
  );
}
