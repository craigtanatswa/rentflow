export type UserRole = "ADMIN" | "LANDLORD" | "MANAGER";
export type UnitStatus = "VACANT" | "OCCUPIED";
export type LeaseStatus = "ACTIVE" | "ENDED";
export type PaymentMethod = "CASH" | "ECOCASH" | "BANK";
export type PaymentStatus = "PAID" | "PENDING";
export type MaintenanceStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED";

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  userId: number;
  name: string;
  email: string;
  role: UserRole;
  companyName?: string;
}

export interface Property {
  id: number;
  name: string;
  address: string;
  ownerId: number;
  ownerName: string;
  totalUnits: number;
  occupiedUnits: number;
  vacantUnits: number;
  createdAt: string;
}

export interface Unit {
  id: number;
  propertyId: number;
  propertyName: string;
  unitNumber: string;
  rentAmount: number;
  status: UnitStatus;
}

export interface Tenant {
  id: number;
  fullName: string;
  phone: string;
  email: string;
  idNumber: string;
  createdAt: string;
}

export interface Lease {
  id: number;
  tenantId: number;
  tenantName: string;
  tenantPhone: string;
  unitId: number;
  unitIds?: number[];
  unitNumber: string;
  unitNumbers?: string[];
  propertyName: string;
  startDate: string;
  endDate: string | null;
  monthlyRent: number;
  rentDueDay: number;
  status: LeaseStatus;
  createdAt: string;
}

export interface Payment {
  id: number;
  leaseId: number;
  tenantName: string;
  unitNumber: string;
  propertyName: string;
  amount: number;
  paymentDate: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  notes: string | null;
  createdAt: string;
}

export interface MaintenanceRequest {
  id: number;
  propertyId: number;
  propertyName: string;
  unitId: number | null;
  unitNumber: string | null;
  tenantId: number | null;
  tenantName: string | null;
  issueDescription: string;
  status: MaintenanceStatus;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalProperties: number;
  totalUnits: number;
  occupiedUnits: number;
  vacantUnits: number;
  activeLeasesCount: number;
  rentCollectedThisMonth: number;
  overdueRentAmount: number;
  openMaintenanceRequests: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
