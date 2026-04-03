import axiosInstance from "./axios";
import type {
  ApiResponse,
  AuthResponse,
  DashboardStats,
  Lease,
  MaintenanceRequest,
  MaintenanceStatus,
  Payment,
  Property,
  Tenant,
  Unit,
} from "@/types";

// Auth
export const authApi = {
  login: (email: string, password: string) =>
    axiosInstance.post<AuthResponse>("/auth/login", { email, password }),

  register: (data: { name: string; email: string; password: string; role: string; companyName?: string }) =>
    axiosInstance.post<AuthResponse>("/auth/register", data),
};

// Dashboard
export const dashboardApi = {
  getStats: () =>
    axiosInstance.get<ApiResponse<DashboardStats>>("/dashboard/stats"),
};

// Properties
export const propertiesApi = {
  getAll: () => axiosInstance.get<ApiResponse<Property[]>>("/properties"),
  getById: (id: number) => axiosInstance.get<ApiResponse<Property>>(`/properties/${id}`),
  create: (data: { name: string; address: string; ownerId: number }) =>
    axiosInstance.post<ApiResponse<Property>>("/properties", data),
  update: (id: number, data: { name: string; address: string; ownerId: number }) =>
    axiosInstance.put<ApiResponse<Property>>(`/properties/${id}`, data),
  delete: (id: number) => axiosInstance.delete<ApiResponse<void>>(`/properties/${id}`),
};

// Units
export const unitsApi = {
  getAll: () => axiosInstance.get<ApiResponse<Unit[]>>("/units"),
  getById: (id: number) => axiosInstance.get<ApiResponse<Unit>>(`/units/${id}`),
  getByProperty: (propertyId: number) =>
    axiosInstance.get<ApiResponse<Unit[]>>(`/units/property/${propertyId}`),
  create: (data: { propertyId: number; unitNumber: string; rentAmount: number }) =>
    axiosInstance.post<ApiResponse<Unit>>("/units", data),
  update: (id: number, data: { propertyId: number; unitNumber: string; rentAmount: number }) =>
    axiosInstance.put<ApiResponse<Unit>>(`/units/${id}`, data),
  delete: (id: number) => axiosInstance.delete<ApiResponse<void>>(`/units/${id}`),
};

// Tenants
export const tenantsApi = {
  getAll: () => axiosInstance.get<ApiResponse<Tenant[]>>("/tenants"),
  getById: (id: number) => axiosInstance.get<ApiResponse<Tenant>>(`/tenants/${id}`),
  create: (data: { fullName: string; phone: string; email?: string; idNumber?: string }) =>
    axiosInstance.post<ApiResponse<Tenant>>("/tenants", data),
  update: (
    id: number,
    data: { fullName: string; phone: string; email?: string; idNumber?: string }
  ) => axiosInstance.put<ApiResponse<Tenant>>(`/tenants/${id}`, data),
  delete: (id: number) => axiosInstance.delete<ApiResponse<void>>(`/tenants/${id}`),
};

// Leases
export const leasesApi = {
  getAll: () => axiosInstance.get<ApiResponse<Lease[]>>("/leases"),
  getById: (id: number) => axiosInstance.get<ApiResponse<Lease>>(`/leases/${id}`),
  create: (data: {
    tenantId: number;
    /** Single unit (legacy). */
    unitId?: number;
    /** Multiple units on the same property. */
    unitIds?: number[];
    /** All units on the property; every unit must be vacant. */
    entirePropertyId?: number;
    startDate: string;
    endDate?: string;
    monthlyRent: number;
    rentDueDay?: number;
  }) => axiosInstance.post<ApiResponse<Lease>>("/leases", data),
  end: (id: number) => axiosInstance.patch<ApiResponse<Lease>>(`/leases/${id}/end`),
};

// Payments
export const paymentsApi = {
  getAll: () => axiosInstance.get<ApiResponse<Payment[]>>("/payments"),
  getById: (id: number) => axiosInstance.get<ApiResponse<Payment>>(`/payments/${id}`),
  getByLease: (leaseId: number) =>
    axiosInstance.get<ApiResponse<Payment[]>>(`/payments/lease/${leaseId}`),
  create: (data: {
    leaseId: number;
    amount: number;
    paymentDate: string;
    paymentMethod: string;
    notes?: string;
  }) => axiosInstance.post<ApiResponse<Payment>>("/payments", data),
};

// Maintenance
export const maintenanceApi = {
  getAll: () => axiosInstance.get<ApiResponse<MaintenanceRequest[]>>("/maintenance"),
  getById: (id: number) =>
    axiosInstance.get<ApiResponse<MaintenanceRequest>>(`/maintenance/${id}`),
  create: (data: {
    propertyId: number;
    unitId?: number;
    tenantId?: number;
    issueDescription: string;
  }) => axiosInstance.post<ApiResponse<MaintenanceRequest>>("/maintenance", data),
  updateStatus: (id: number, status: MaintenanceStatus) =>
    axiosInstance.patch<ApiResponse<MaintenanceRequest>>(
      `/maintenance/${id}/status?status=${status}`
    ),
};
