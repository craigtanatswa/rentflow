"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Search, Building2 } from "lucide-react";
import toast from "react-hot-toast";
import { Header } from "@/components/layout/Header";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ExportDropdown } from "@/components/ui/ExportDropdown";
import { propertiesApi } from "@/lib/api";
import type { Property } from "@/types";
import { useAuth } from "@/context/AuthContext";

export default function PropertiesPage() {
  const { user } = useAuth();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Property | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ name: "", address: "" });

  const fetchProperties = () => {
    setLoading(true);
    propertiesApi
      .getAll()
      .then((res) => setProperties(res.data.data))
      .catch(() => toast.error("Failed to load properties"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchProperties(); }, []);

  const filtered = properties.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.address.toLowerCase().includes(search.toLowerCase()) ||
    p.ownerName?.toLowerCase().includes(search.toLowerCase())
  );

  const exportHeaders = ["Property", "Address", "Owner", "Total Units", "Occupied", "Vacant"];
  const exportRows = filtered.map((p) => [p.name, p.address, p.ownerName ?? "", p.totalUnits, p.occupiedUnits, p.vacantUnits]);

  const openCreate = () => {
    setEditingProperty(null);
    setForm({ name: "", address: "" });
    setIsModalOpen(true);
  };

  const openEdit = (p: Property) => {
    setEditingProperty(p);
    setForm({ name: p.name, address: p.address });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);
    try {
      if (editingProperty) {
        await propertiesApi.update(editingProperty.id, { ...form, ownerId: editingProperty.ownerId });
        toast.success("Property updated");
      } else {
        await propertiesApi.create({ ...form, ownerId: user.userId });
        toast.success("Property created");
      }
      setIsModalOpen(false);
      fetchProperties();
    } catch {
      toast.error("Failed to save property");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirmed = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await propertiesApi.delete(deleteTarget.id);
      toast.success("Property deleted");
      setDeleteTarget(null);
      fetchProperties();
    } catch {
      toast.error("Failed to delete property");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <Header
        title="Properties"
        subtitle="Manage your rental properties"
        actions={
          <div className="flex items-center gap-2">
            <ExportDropdown title="Properties" headers={exportHeaders} rows={exportRows} disabled={loading} />
            <button onClick={openCreate} className="btn-primary">
              <Plus size={16} />
              Add Property
            </button>
          </div>
        }
      />

      <div className="p-6">
        {/* Filters */}
        <div className="filter-bar">
          <div className="relative flex-1 max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "rgb(var(--text-muted))" }} />
            <input
              className="input pl-9"
              placeholder="Search by name, address, or owner..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <span className="text-sm ml-auto" style={{ color: "rgb(var(--text-muted))" }}>
            {filtered.length} of {properties.length} properties
          </span>
        </div>

        {/* Table */}
        <div className="table-container">
          <table className="w-full">
            <thead>
              <tr>
                {["Property", "Address", "Owner", "Units", "Actions"].map((h) => (
                  <th key={h} className="table-header">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="table-cell text-center py-12">
                    <div className="flex justify-center">
                      <div className="w-6 h-6 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: "rgb(var(--accent))", borderTopColor: "transparent" }} />
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="table-cell text-center py-12">
                    <div className="flex flex-col items-center gap-2">
                      <Building2 size={32} style={{ color: "rgb(var(--text-muted))" }} />
                      <p className="text-sm" style={{ color: "rgb(var(--text-muted))" }}>
                        {search ? "No properties match your search" : "No properties yet. Add your first property."}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id} className="table-row">
                    <td className="table-cell font-medium">{p.name}</td>
                    <td className="table-cell" style={{ color: "rgb(var(--text-secondary))" }}>{p.address}</td>
                    <td className="table-cell" style={{ color: "rgb(var(--text-secondary))" }}>{p.ownerName}</td>
                    <td className="table-cell">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="badge-gray">{p.totalUnits} total</span>
                        <span className="badge-success">{p.occupiedUnits} occupied</span>
                        <span className="badge-warning">{p.vacantUnits} vacant</span>
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => openEdit(p)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-blue-100 dark:hover:bg-blue-900/30 text-blue-500"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(p)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-red-100 dark:hover:bg-red-900/30 text-red-500"
                        >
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

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingProperty ? "Edit Property" : "Add Property"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Property Name</label>
            <input className="input" placeholder="e.g. Greenview Apartments" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label className="label">Address</label>
            <input className="input" placeholder="e.g. 123 Main St, Harare" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={submitting}>{submitting ? "Saving..." : editingProperty ? "Update" : "Create"}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirmed}
        title="Delete Property"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This will also remove all associated units.`}
        confirmLabel="Delete"
        loading={deleting}
      />
    </div>
  );
}
