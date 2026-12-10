import type { components } from "@/api/schema";

export type AccountStatus = components["schemas"]["AccountStatus"];
export type CodeType = components["schemas"]["CodeType"];
export type AccountType = components["schemas"]["AccountType"];
export type UserRole = "Admin" | "Employee" | "Customer";

export interface UserAccount {
  accountId: string;
  avatarUrl?: string | null;
  accountType: AccountType;
  status: AccountStatus;
  createdAt: string;
  updatedAt: string;
  customer: Customer | null;
  employee: Employee | null;
}

export interface Employee {
  employeeId: string;
  accountId?: string | null;
  fullName: string;
  phone: string;
  email: string;
  isAdmin: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  customerId: string;
  accountId: string | null;
  fullName: string;
  phone: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerListItem extends Customer {
  hasAccount: boolean;
  accountStatus: AccountStatus | null;
}

export interface CustomerSearchParams {
  keyword?: string;
  pageNumber?: number;
  pageSize?: number;
}

// ── Requests ──────────────────────────────────────────────────────────────────

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  phone: string;
  email: string;
  code: string;
  password: string;
  confirmPassword: string;
}

export interface IssueCodeRequest {
  email: string;
  type: CodeType;
}

export interface ResetPasswordRequest {
  email: string;
  code: string;
  password: string;
}

export interface SetPasswordRequest {
  email: string;
  token: string;
  password: string;
  confirmPassword: string;
}

export interface ResendSetupLinkRequest {
  email: string;
}

export interface CreateEmployeeRequest {
  fullName: string;
  phone: string;
  email: string;
  password: string;
  isAdmin: boolean;
}

export interface CreateCustomerRequest {
  fullName: string;
  phone: string;
  email: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

export interface UpdateProfileRequest {
  fullName: string;
  phone: string;
}
// ── Response ──────────────────────────────────────────────────────────────────

export interface RegisterResponse {
  accountId: string;
}

export type AvatarResponse = Required<components["schemas"]["AvatarDto"]>;
