"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Plus, Search, FileText, XCircle } from "lucide-react";
import toast from "react-hot-toast";
import { format, parseISO } from "date-fns";
import { Header } from "@/components/layout/Header";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { LeaseStatusBadge } from "@/components/ui/Badge";
import { ExportDropdown } from "@/components/ui/ExportDropdown";
import { leasesApi, tenantsApi, unitsApi, propertiesApi } from "@/lib/api";
import type { Lease, Tenant, Unit, Property } from "@/types";

type LeaseScope = "single" | "multi" | "whole";

function LeasesContent() {
  const searchParams = useSearchParams();
  const [leases, setLeases] = useState<Lease[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [allUnits, setAllUnits] = useState<Unit[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [endTarget, setEndTarget] = useState<Lease | null>(null);
  const [ending, setEnding] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(searchParams.get("status") ?? "ACTIVE");
  const [minRent, setMinRent] = useState("");
  const [tenantFilter, setTenantFilter] = useState("");

  const [scope, setScope] = useState<LeaseScope>("single");
  const [form, setForm] = useState({
    tenantId: "",
    monthlyRent: "",
    startDate: "",
    endDate: "",
    rentDueDay: "1",
  });
  const [singleUnitId, setSingleUnitId] = useState("");
  const [multiPropertyId, setMultiPropertyId] = useState("");
  const [multiUnitIds, setMultiUnitIds] = useState<number[]>([]);
  const [wholePropertyId, setWholePropertyId] = useState("");

  const vacantUnits = useMemo(
    () => allUnits.filter((u) => u.status === "VACANT"),
    [allUnits]
  );

  const multiEligibleProperties = useMemo(() => {
    const ids = new Set<number>();
    for (const u of vacantUnits) {
      ids.add(u.propertyId);
    }
    return properties.filter((p) => vacantUnits.filter((u) => u.propertyId === p.id).length >= 2);
  }, [properties, vacantUnits]);

  const wholeEligibleProperties = useMemo(() => {
    return properties.filter((p) => {
      const onProp = allUnits.filter((u) => u.propertyId === p.id);
      return onProp.length > 0 && onProp.every((u) => u.status === "VACANT");
    });
  }, [properties, allUnits]);

  const fetchAll = () => {
    setLoading(true);
    Promise.all([leasesApi.getAll(), tenantsApi.getAll(), unitsApi.getAll(), propertiesApi.getAll()])
      .then(([l, t, u, pr]) => {
        setLeases(l.data.data);
        setTenants(t.data.data);
        setAllUnits(u.data.data);
        setProperties(pr.data.data);
      })
      .catch(() => toast.error("Failed to load data"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAll();
  }, []);
  useEffect(() => {
    setStatusFilter(searchParams.get("status") ?? "ACTIVE");
  }, [searchParams]);

  useEffect(() => {
    if (scope !== "multi" || multiUnitIds.length === 0) return;
    const sum = multiUnitIds.reduce(
      (s, id) => s + (allUnits.find((u) => u.id === id)?.rentAmount ?? 0),
      0
    );
    setForm((f) => ({ ...f, monthlyRent: String(sum) }));
  }, [scope, multiUnitIds, allUnits]);

  useEffect(() => {
    if (scope !== "whole" || !wholePropertyId) return;
    const sum = allUnits
      .filter((u) => u.propertyId === Number(wholePropertyId))
      .reduce((s, u) => s + u.rentAmount, 0);
    setForm((f) => ({ ...f, monthlyRent: String(sum) }));
  }, [scope, wholePropertyId, allUnits]);

  const filtered = leases.filter((l) => {
    const q = search.toLowerCase();
    if (
      search &&
      !l.tenantName.toLowerCase().includes(q) &&
      !l.unitNumber?.toLowerCase().includes(q) &&
      !l.propertyName?.toLowerCase().includes(q)
    )
      return false;
    if (statusFilter && l.status !== statusFilter) return false;
    if (minRent && l.monthlyRent < Number(minRent)) return false;
    if (tenantFilter && String(l.tenantId) !== tenantFilter) return false;
    return true;
  });

  const handleSingleUnitChange = (unitId: string) => {
    const unit = vacantUnits.find((u) => String(u.id) === unitId);
    setSingleUnitId(unitId);
    setForm((f) => ({
      ...f,
      monthlyRent: unit ? String(unit.rentAmount) : f.monthlyRent,
    }));
  };

  const toggleMultiUnit = (unitId: number) => {
    setMultiUnitIds((prev) =>
      prev.includes(unitId) ? prev.filter((id) => id !== unitId) : [...prev, unitId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const base = {
      tenantId: Number(form.tenantId),
      monthlyRent: Number(form.monthlyRent),
      startDate: form.startDate,
      endDate: form.endDate || undefined,
      rentDueDay: Number(form.rentDueDay),
    };

    if (scope === "single") {
      if (!singleUnitId) {
        toast.error("Select a unit");
        return;
      }
    } else if (scope === "multi") {
      if (!multiPropertyId) {
        toast.error("Select a property for the multi-unit lease");
        return;
      }
      if (multiUnitIds.length < 2) {
        toast.error("Select at least two units for a multi-unit lease");
        return;
      }
    } else {
      if (!wholePropertyId) {
        toast.error("Select a property");
        return;
      }
    }

    setSubmitting(true);
    try {
      if (scope === "single") {
        await leasesApi.create({ ...base, unitId: Number(singleUnitId) });
      } else if (scope === "multi") {
        await leasesApi.create({ ...base, unitIds: multiUnitIds });
      } else {
        await leasesApi.create({ ...base, entirePropertyId: Number(wholePropertyId) });
      }
      toast.success("Lease created");
      setIsModalOpen(false);
      resetForm();
      fetchAll();
    } catch {
      toast.error("Failed to create lease");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEndLease = async () => {
    if (!endTarget) return;
    setEnding(true);
    try {
      await leasesApi.end(endTarget.id);
      toast.success("Lease ended");
      setEndTarget(null);
      fetchAll();
    } catch {
      toast.error("Failed to end lease");
    } finally {
      setEnding(false);
    }
  };

  const resetForm = () => {
    setScope("single");
    setForm({ tenantId: "", monthlyRent: "", startDate: "", endDate: "", rentDueDay: "1" });
    setSingleUnitId("");
    setMultiPropertyId("");
    setMultiUnitIds([]);
    setWholePropertyId("");
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("");
    setMinRent("");
    setTenantFilter("");
  };
  const hasFilters = search || statusFilter || minRent || tenantFilter;

  const fmtDate = (d: string | null) => (d ? format(parseISO(d), "MMM d, yyyy") : "—");

  const exportHeaders = ["Tenant", "Unit(s)", "Property", "Monthly Rent", "Start Date", "End Date", "Status"];
  const exportRows = filtered.map((l) => [
    l.tenantName,
    l.unitNumber,
    l.propertyName ?? "",
    l.monthlyRent,
    fmtDate(l.startDate),
    fmtDate(l.endDate),
    l.status,
  ]);

  const vacantUnitsForMulti = multiPropertyId
    ? vacantUnits.filter((u) => u.propertyId === Number(multiPropertyId))
    : [];

  return (
    <div>
      <Header
        title="Leases"
        subtitle="Manage tenant lease agreements"
        actions={
          <div className="flex items-center gap-2">
            <ExportDropdown title="Leases" headers={exportHeaders} rows={exportRows} disabled={loading} />
            <button
              onClick={() => {
                resetForm();
                setIsModalOpen(true);
              }}
              className="btn-primary"
            >
              <Plus size={16} />
              New Lease
            </button>
          </div>
        }
      />

      <div className="p-6">
        <div className="filter-bar">
          <div className="relative flex-1 max-w-xs">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2"
              style={{ color: "rgb(var(--text-muted))" }}
            />
            <input
              className="input pl-9"
              placeholder="Search leases..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="select w-40"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="ENDED">Ended</option>
          </select>
          <select
            className="select w-44"
            value={tenantFilter}
            onChange={(e) => setTenantFilter(e.target.value)}
          >
            <option value="">All Tenants</option>
            {tenants.map((t) => (
              <option key={t.id} value={t.id}>
                {t.fullName}
              </option>
            ))}
          </select>
          <div className="flex items-center gap-2">
            <input
              className="input w-36"
              placeholder="Min monthly rent"
              type="number"
              value={minRent}
              onChange={(e) => setMinRent(e.target.value)}
            />
          </div>
          {hasFilters && (
            <button className="btn-ghost text-xs" onClick={clearFilters}>
              Clear filters
            </button>
          )}
          <span className="text-sm ml-auto" style={{ color: "rgb(var(--text-muted))" }}>
            {filtered.length} of {leases.length} leases
          </span>
        </div>

        <div className="table-container">
          <table className="w-full">
            <thead>
              <tr>
                {["Tenant", "Unit(s)", "Property", "Monthly Rent", "Period", "Status", "Actions"].map((h) => (
                  <th key={h} className="table-header">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="table-cell text-center py-12">
                    <div className="flex justify-center">
                      <div
                        className="w-6 h-6 rounded-full border-2 border-t-transparent animate-spin"
                        style={{
                          borderColor: "rgb(var(--accent))",
                          borderTopColor: "transparent",
                        }}
                      />
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="table-cell text-center py-12">
                    <div className="flex flex-col items-center gap-2">
                      <FileText size={32} style={{ color: "rgb(var(--text-muted))" }} />
                      <p className="text-sm" style={{ color: "rgb(var(--text-muted))" }}>
                        No leases found
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((l) => (
                  <tr key={l.id} className="table-row">
                    <td className="table-cell">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-semibold shrink-0"
                          style={{ backgroundColor: "rgb(var(--accent))" }}
                        >
                          {l.tenantName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-sm">{l.tenantName}</p>
                          <p className="text-xs" style={{ color: "rgb(var(--text-muted))" }}>
                            {l.tenantPhone}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="table-cell font-medium max-w-[220px]">{l.unitNumber}</td>
                    <td className="table-cell" style={{ color: "rgb(var(--text-secondary))" }}>
                      {l.propertyName}
                    </td>
                    <td className="table-cell font-semibold" style={{ color: "rgb(var(--accent))" }}>
                      ${l.monthlyRent.toLocaleString()}
                    </td>
                    <td className="table-cell text-sm" style={{ color: "rgb(var(--text-secondary))" }}>
                      {fmtDate(l.startDate)} — {fmtDate(l.endDate)}
                    </td>
                    <td className="table-cell">
                      <LeaseStatusBadge status={l.status} />
                    </td>
                    <td className="table-cell">
                      {l.status === "ACTIVE" && (
                        <button
                          onClick={() => setEndTarget(l)}
                          className="flex items-center gap-1.5 text-xs font-medium text-red-500 hover:text-red-600 transition-colors"
                        >
                          <XCircle size={14} />
                          End Lease
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create Lease">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Lease covers</label>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["single", "One unit"],
                  ["multi", "Multiple units"],
                  ["whole", "Entire property"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => {
                    setScope(value);
                    setSingleUnitId("");
                    setMultiPropertyId("");
                    setMultiUnitIds([]);
                    setWholePropertyId("");
                    setForm((f) => ({ ...f, monthlyRent: "" }));
                  }}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    scope === value
                      ? "text-white"
                      : "btn-secondary !shadow-none"
                  }`}
                  style={
                    scope === value ? { backgroundColor: "rgb(var(--accent))" } : undefined
                  }
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="text-xs mt-1.5" style={{ color: "rgb(var(--text-muted))" }}>
              {scope === "whole" &&
                "Every unit on the property must be vacant. One rent amount applies to the whole building."}
              {scope === "multi" &&
                "Choose units on the same property. One combined rent for all selected units."}
              {scope === "single" && "Standard lease for a single vacant unit."}
            </p>
          </div>

          <div>
            <label className="label">Tenant</label>
            <select
              className="select"
              value={form.tenantId}
              onChange={(e) => setForm({ ...form, tenantId: e.target.value })}
              required
            >
              <option value="">Select tenant...</option>
              {tenants.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.fullName}
                </option>
              ))}
            </select>
          </div>

          {scope === "single" && (
            <div>
              <label className="label">Unit (vacant only)</label>
              <select
                className="select"
                value={singleUnitId}
                onChange={(e) => handleSingleUnitChange(e.target.value)}
                required
              >
                <option value="">Select unit...</option>
                {vacantUnits.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.unitNumber} — {u.propertyName} (${u.rentAmount}/mo)
                  </option>
                ))}
              </select>
            </div>
          )}

          {scope === "multi" && (
            <>
              <div>
                <label className="label">Property</label>
                <select
                  className="select"
                  value={multiPropertyId}
                  onChange={(e) => {
                    setMultiPropertyId(e.target.value);
                    setMultiUnitIds([]);
                  }}
                  required
                >
                  <option value="">Select property...</option>
                  {multiEligibleProperties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
                {multiEligibleProperties.length === 0 && (
                  <p className="text-xs mt-1 text-amber-600">
                    No properties have two or more vacant units right now.
                  </p>
                )}
              </div>
              {multiPropertyId && (
                <div>
                  <label className="label">Units (select at least two)</label>
                  <div className="max-h-40 overflow-y-auto rounded-lg border border-[rgb(var(--border))] p-2 space-y-2">
                    {vacantUnitsForMulti.map((u) => (
                      <label key={u.id} className="flex items-center gap-2 text-sm cursor-pointer">
                        <input
                          type="checkbox"
                          checked={multiUnitIds.includes(u.id)}
                          onChange={() => toggleMultiUnit(u.id)}
                        />
                        <span>
                          {u.unitNumber} (${u.rentAmount}/mo)
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {scope === "whole" && (
            <div>
              <label className="label">Property (all units must be vacant)</label>
              <select
                className="select"
                value={wholePropertyId}
                onChange={(e) => setWholePropertyId(e.target.value)}
                required
              >
                <option value="">Select property...</option>
                {wholeEligibleProperties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              {wholeEligibleProperties.length === 0 && (
                <p className="text-xs mt-1 text-amber-600">
                  No properties are fully vacant. End other leases or add units first.
                </p>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Monthly Rent ($)</label>
              <input
                className="input"
                type="number"
                value={form.monthlyRent}
                onChange={(e) => setForm({ ...form, monthlyRent: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">Rent Due Day (1–28)</label>
              <input
                className="input"
                type="number"
                min={1}
                max={28}
                value={form.rentDueDay}
                onChange={(e) => setForm({ ...form, rentDueDay: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Start Date</label>
              <input
                className="input"
                type="date"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">End Date (optional)</label>
              <input
                className="input"
                type="date"
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? "Creating..." : "Create Lease"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!endTarget}
        onClose={() => setEndTarget(null)}
        onConfirm={handleEndLease}
        title="End Lease"
        message={`End the lease for ${endTarget?.tenantName}? Units: ${endTarget?.unitNumber} at ${endTarget?.propertyName}. All units on this lease will become vacant.`}
        confirmLabel="End Lease"
        loading={ending}
      />
    </div>
  );
}

export default function LeasesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-24">
          <div
            className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
            style={{ borderColor: "rgb(var(--accent))", borderTopColor: "transparent" }}
          />
        </div>
      }
    >
      <LeasesContent />
    </Suspense>
  );
}
