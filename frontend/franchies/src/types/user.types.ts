/**
 * User/Admin Account Types
 * Cho APIs: create-account, role change, deactivate
 */

// ============================================================
// API Request Types
// ============================================================

/**
 * POST /api/auth-service/users/create-account
 * Request body để tạo customer account mới
 */
export interface CreateAccountRequest {
  email: string;           // string
  name: string;            // string
  address: string;         // string
  phone: string;           // string
  franchiseId: string;     // uuid
  roleName: string;        // string (e.g., "CUSTOMER", "STAFF", "MANAGER")
}

/**
 * Response từ create-account
 * {statusCode: 0, success: true, message: "...", data: CreateAccountResponse}
 */
export interface CreateAccountResponse {
  id: string;              // uuid
  email: string;
  name: string;
  phone: string;
  address: string;
  franchiseId: string;
  roleName: string;
  status: string;          // "ACTIVE" | "INACTIVE"
  createdAt: string;       // ISO date
}

/**
 * PATCH /api/auth-service/users/{id}/role
 * Request body để đổi role
 */
export interface ChangeRoleRequest {
  roleName: string;        // e.g., "ADMIN", "MANAGER", "STAFF"
}

/**
 * Response từ change role
 */
export interface ChangeRoleResponse {
  id: string;
  roleName: string;
  updatedAt: string;
}

// ============================================================
// API Response Types (Generic)
// ============================================================

/**
 * Current user profile từ GET /users/me
 */
export interface CurrentUserProfile {
  id: string;              // uuid
  email: string;
  name: string;
  phone: string;
  address: string;
  franchiseId: string;
  roleName: string;
  status: "ACTIVE" | "INACTIVE" | "LOCKED" | "DELETED";
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
}

/**
 * Generic API Response wrapper
 */
export interface ApiResponse<T = any> {
  statusCode: number;
  success: boolean;
  message: string;
  data?: T;
}

// ============================================================
// UI Model Types
// ============================================================

/**
 * Role options
 */
export enum UserRole {
  ADMIN = "ADMIN",
  MANAGER = "MANAGER",
  STAFF = "STAFF",
  CUSTOMER = "CUSTOMER",
  SUPPLIER = "SUPPLIER",
  FRANCHISE_OWNER = "FRANCHISE_OWNER",
}

/**
 * User status enum
 */
export enum UserStatus {
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE",
  LOCKED = "LOCKED",
  DELETED = "DELETED",
}
