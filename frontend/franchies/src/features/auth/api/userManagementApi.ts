import api from "../../../api/axios";
import {
  CREATE_ACCOUNT_URL,
  CHANGE_ROLE_URL,
  DEACTIVATE_USER_URL,
  DELETE_USER_URL,
  GET_CURRENT_USER_URL,
} from "../../../constants/apiEndPoint";
import type {
  CreateAccountRequest,
  CreateAccountResponse,
  ChangeRoleRequest,
  ChangeRoleResponse,
  CurrentUserProfile,
  ApiResponse,
} from "../../../types/user.types";

/**
 * ============================================================
 * USER MANAGEMENT APIs - ADMIN PANEL
 * ============================================================
 */

/**
 * API 1: Create new customer/user account
 * POST /api/auth-service/users/create-account
 * 
 * @param payload - CreateAccountRequest (email, name, address, phone, franchiseId, roleName)
 * @returns Promise<ApiResponse<CreateAccountResponse>>
 */
export const createAccount = async (
  payload: CreateAccountRequest
): Promise<ApiResponse<CreateAccountResponse>> => {
  try {
    console.log("[userManagementApi] Creating account with payload:", payload);

    // Mock data trong DEV mode
    if (import.meta.env.DEV) {
      console.log("[userManagementApi][MOCK] Simulating account creation...");
      // Simulate network delay
      await new Promise((resolve) => setTimeout(resolve, 800));
      
      const mockResponse: ApiResponse<CreateAccountResponse> = {
        statusCode: 0,
        success: true,
        message: "Account created successfully (mock)",
        data: {
          id: `${Date.now()}`,
          email: payload.email,
          name: payload.name,
          phone: payload.phone,
          address: payload.address,
          franchiseId: payload.franchiseId,
          roleName: payload.roleName,
          status: "ACTIVE",
          createdAt: new Date().toISOString(),
        },
      };
      console.log("[userManagementApi] Create account response (mock):", mockResponse);
      return mockResponse;
    }

    // Production: call real API
    const response = await api.post<ApiResponse<CreateAccountResponse>>(
      CREATE_ACCOUNT_URL,
      {
        email: payload.email,
        name: payload.name,
        address: payload.address,
        phone: payload.phone,
        franchiseId: payload.franchiseId,
        roleName: payload.roleName,
      }
    );
    console.log("[userManagementApi] Create account response:", response.data);
    return response.data;
  } catch (error) {
    console.error("[userManagementApi] Error creating account:", error);
    throw error;
  }
};

/**
 * API 2: Change user role
 * PATCH /api/auth-service/users/{id}/role
 * 
 * @param userId - User ID (uuid)
 * @param roleName - New role name (e.g., "ADMIN", "MANAGER", "STAFF")
 * @returns Promise<ApiResponse<ChangeRoleResponse>>
 */
export const changeUserRole = async (
  userId: string,
  roleName: string
): Promise<ApiResponse<ChangeRoleResponse>> => {
  try {
    console.log(`[userManagementApi] Changing role for user ${userId} to ${roleName}`);

    // Mock data dalam DEV mode
    if (import.meta.env.DEV) {
      console.log("[userManagementApi][MOCK] Simulating role change...");
      await new Promise((resolve) => setTimeout(resolve, 600));
      
      const mockResponse: ApiResponse<ChangeRoleResponse> = {
        statusCode: 0,
        success: true,
        message: `Role changed to ${roleName} (mock)`,
        data: {
          id: userId,
          roleName: roleName,
          updatedAt: new Date().toISOString(),
        },
      };
      console.log("[userManagementApi] Change role response (mock):", mockResponse);
      return mockResponse;
    }

    // Production: call real API
    const response = await api.patch<ApiResponse<ChangeRoleResponse>>(
      CHANGE_ROLE_URL(userId),
      { roleName }
    );
    console.log("[userManagementApi] Change role response:", response.data);
    return response.data;
  } catch (error) {
    console.error("[userManagementApi] Error changing user role:", error);
    throw error;
  }
};

/**
 * API 3: Deactivate user account
 * PATCH /api/auth-service/users/{id}/deactivate
 * 
 * @param userId - User ID (uuid)
 * @returns Promise<ApiResponse<any>>
 */
export const deactivateUser = async (
  userId: string
): Promise<ApiResponse> => {
  try {
    console.log(`[userManagementApi] Deactivating user ${userId}`);

    // Mock data dalam DEV mode
    if (import.meta.env.DEV) {
      console.log("[userManagementApi][MOCK] Simulating user deactivation...");
      await new Promise((resolve) => setTimeout(resolve, 600));
      
      const mockResponse: ApiResponse = {
        statusCode: 0,
        success: true,
        message: "User deactivated successfully (mock)",
        data: { id: userId, status: "INACTIVE" },
      };
      console.log("[userManagementApi] Deactivate response (mock):", mockResponse);
      return mockResponse;
    }

    // Production: call real API
    const response = await api.patch<ApiResponse>(
      DEACTIVATE_USER_URL(userId)
    );
    console.log("[userManagementApi] Deactivate response:", response.data);
    return response.data;
  } catch (error) {
    console.error("[userManagementApi] Error deactivating user:", error);
    throw error;
  }
};

/**
 * API 4: Delete user account (soft delete)
 * DELETE /api/auth-service/users/{id}
 * 
 * @param userId - User ID (uuid)
 * @returns Promise<ApiResponse<any>>
 */
export const deleteUser = async (userId: string): Promise<ApiResponse> => {
  try {
    console.log(`[userManagementApi] Deleting user ${userId}`);

    // Mock data dalam DEV mode
    if (import.meta.env.DEV) {
      console.log("[userManagementApi][MOCK] Simulating user deletion...");
      await new Promise((resolve) => setTimeout(resolve, 600));
      
      const mockResponse: ApiResponse = {
        statusCode: 0,
        success: true,
        message: "User deleted successfully (mock)",
        data: { id: userId, status: "DELETED" },
      };
      console.log("[userManagementApi] Delete response (mock):", mockResponse);
      return mockResponse;
    }

    // Production: call real API
    const response = await api.delete<ApiResponse>(
      DELETE_USER_URL(userId)
    );
    console.log("[userManagementApi] Delete response:", response.data);
    return response.data;
  } catch (error) {
    console.error("[userManagementApi] Error deleting user:", error);
    throw error;
  }
};

/**
 * API 5: Get current logged-in user profile
 * GET /api/auth-service/users/me
 * 
 * @returns Promise<ApiResponse<CurrentUserProfile>>
 */
export const getCurrentUser = async (): Promise<ApiResponse<CurrentUserProfile>> => {
  try {
    console.log("[userManagementApi] Fetching current user profile");

    // Mock data dalam DEV mode
    if (import.meta.env.DEV) {
      console.log("[userManagementApi][MOCK] Simulating current user fetch...");
      await new Promise((resolve) => setTimeout(resolve, 500));
      
      const mockResponse: ApiResponse<CurrentUserProfile> = {
        statusCode: 0,
        success: true,
        message: "Current user profile (mock)",
        data: {
          id: "admin-001",
          email: "admin@capitalcoffee.com",
          name: "John Anderson",
          phone: "+1 (555) 123-4567",
          address: "New York, NY",
          franchiseId: "HQ-001",
          roleName: "ADMIN",
          status: "ACTIVE",
          createdAt: "2024-01-15T10:30:00Z",
          updatedAt: "2026-03-21T10:30:00Z",
          lastLoginAt: new Date().toISOString(),
        },
      };
      console.log("[userManagementApi] Current user response (mock):", mockResponse);
      return mockResponse;
    }

    // Production: call real API
    const response = await api.get<ApiResponse<CurrentUserProfile>>(
      GET_CURRENT_USER_URL
    );
    console.log("[userManagementApi] Current user response:", response.data);
    return response.data;
  } catch (error) {
    console.error("[userManagementApi] Error fetching current user:", error);
    throw error;
  }
};
