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

    // Call real API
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
  const endpoint = CHANGE_ROLE_URL(userId);
  const payload = { roleName };
  const token = localStorage.getItem('auth_token') || localStorage.getItem('token');
  
  try {
    console.log("[userManagementApi] ========== CHANGE ROLE REQUEST ==========");
    console.log(`[userManagementApi] Endpoint: PATCH ${endpoint}`);
    console.log(`[userManagementApi] User ID: ${userId}`);
    console.log(`[userManagementApi] New Role: ${roleName}`);
    console.log(`[userManagementApi] Request Body:`, payload);
    console.log(`[userManagementApi] Token exists: ${!!token}`);
    console.log(`[userManagementApi] Token prefix: ${token ? token.substring(0, 20) + '...' : 'N/A'}`);
    console.log("[userManagementApi] =========================================");

    // Call real API
    const response = await api.patch<ApiResponse<ChangeRoleResponse>>(
      endpoint,
      payload
    );
    
    console.log("[userManagementApi] ========== CHANGE ROLE RESPONSE ==========");
    console.log("[userManagementApi] Status Code:", response.status);
    console.log("[userManagementApi] Response Data:", {
      statusCode: response.data?.statusCode,
      success: response.data?.success,
      message: response.data?.message
    });
    console.log("[userManagementApi] =========================================");
    
    return response.data;
  } catch (error: any) {
    const errorResponse = error?.response?.data || {};
    console.error("[userManagementApi] ========== CHANGE ROLE ERROR ==========");
    console.error("[userManagementApi] HTTP Status:", error?.response?.status);
    console.error("[userManagementApi] Backend Message:", errorResponse?.message || "No message");
    console.error("[userManagementApi] Backend Error:", errorResponse?.error || "No error field");
    console.error("[userManagementApi] Complete Response:", JSON.stringify(errorResponse, null, 2));
    console.error("[userManagementApi] Request Details:", {
      endpoint: endpoint,
      httpMethod: "PATCH",
      userId: userId,
      requestBody: payload,
      url: error?.config?.url,
      axiosMethod: error?.config?.method,
    });
    console.error("[userManagementApi] Full AxiosError:", error);
    console.error("[userManagementApi] =========================================");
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
    const endpoint = DEACTIVATE_USER_URL(userId);
    console.log(`[userManagementApi] ===== DEACTIVATE START =====`);
    console.log(`[userManagementApi] Endpoint: ${endpoint}`);
    console.log(`[userManagementApi] Method: PATCH`);
    console.log(`[userManagementApi] User ID: ${userId}`);

    // Call real API
    const response = await api.patch<ApiResponse>(endpoint);
    console.log("[userManagementApi] Deactivate API response:", {
      statusCode: response.data?.statusCode,
      success: response.data?.success,
      message: response.data?.message,
      dataKeys: response.data?.data ? Object.keys(response.data.data) : 'no data',
      data: response.data?.data,
    });
    
    // Check if data contains a status field
    if (response.data?.data && typeof response.data.data === 'object' && 'status' in response.data.data) {
      console.warn("[userManagementApi] ⚠️  API returned customer data with status:", (response.data.data as any).status);
      console.warn("[userManagementApi] Frontend will IGNORE this and use INACTIVE instead");
    }
    
    console.log(`[userManagementApi] ===== DEACTIVATE END =====`);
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

    // Call real API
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
    console.log("[userManagementApi] Fetching current user profile from:", GET_CURRENT_USER_URL);

    // Call real API
    const response = await api.get<ApiResponse<CurrentUserProfile>>(
      GET_CURRENT_USER_URL
    );
    console.log("[userManagementApi] Current user response:", {
      statusCode: response.data?.statusCode,
      success: response.data?.success,
      userId: response.data?.data?.id,
      role: response.data?.data?.roleName,
      message: response.data?.message
    });
    return response.data;
  } catch (error) {
    console.error("[userManagementApi] Error fetching current user:", {
      status: error?.response?.status,
      statusCode: error?.response?.data?.statusCode,
      message: error?.response?.data?.message || error?.message,
      url: error?.config?.url,
      hasToken: !!localStorage.getItem('auth_token')
    });
    throw error;
  }
};
