import api from "../../../api/axios";
// ⚠️ INTERNAL ENDPOINTS - NOT IMPORTED
// import {
//   CUSTOMER_DETAILS_URL,
//   CUSTOMER_BRIDGE_URL,
// } from "../../../constants/apiEndPoint";
import type {
  CustomerDetails,
  CustomerDetailsResponse,
  UpdateCustomerDetailsRequest,
  CreateCustomerBridgeRequest,
  ApiResponse,
} from "../../../types/customer.types";
import { getCustomers as getMockCustomers, getCustomerById as getMockCustomerById, updateCustomer as updateMockCustomer } from "./mockCustomers";

/**
 * ============================================================
 * ⚠️ INTERNAL-ONLY ENDPOINTS - DO NOT USE FROM UI
 * ============================================================
 * 
 * These endpoints are for INTERNAL/SERVICE-TO-SERVICE use only:
 * - GET /api/auth-service/public/internal/customers/{userId}/details
 * - PUT /api/auth-service/public/internal/customers/{userId}/details
 * - POST /api/auth-service/public/internal/customers/bridge
 * 
 * UI/Frontend should NOT call these directly.
 * Backend handles customer data management internally.
 * 
 * Instead, customer data should be loaded from:
 * - AuthContext (user info from login/session)
 * - BFF endpoints (if backend provides public APIs)
 */

/**
 * @deprecated ❌ INTERNAL ENDPOINT - Do not use
 * GET /api/auth-service/public/internal/customers/{userId}/details
 * 
 * This is an INTERNAL-ONLY endpoint for service-to-service communication.
 * Frontend should not call this directly.
 * 
 * @throws Error - Always throws to prevent usage
 */
export const getCurrentCustomerProfile = async (userId: string): Promise<CustomerDetailsResponse> => {
  throw new Error(
    "❌ DO NOT USE - getCurrentCustomerProfile() calls INTERNAL-ONLY endpoint\n" +
    "GET /api/auth-service/public/internal/customers/{userId}/details\n" +
    "This endpoint is for backend service-to-service communication only.\n" +
    "Customer data should be loaded from AuthContext or BFF endpoints."
  );
};

/**
 * @deprecated ❌ INTERNAL ENDPOINT - Do not use
 * PUT /api/auth-service/public/internal/customers/{userId}/details
 * 
 * This is an INTERNAL-ONLY endpoint for service-to-service communication.
 * Frontend should not call this directly.
 * 
 * @throws Error - Always throws to prevent usage
 */
export const updateCustomerDetails = async (
  userId: string,
  data: UpdateCustomerDetailsRequest
): Promise<ApiResponse> => {
  throw new Error(
    "❌ DO NOT USE - updateCustomerDetails() calls INTERNAL-ONLY endpoint\n" +
    "PUT /api/auth-service/public/internal/customers/{userId}/details\n" +
    "This endpoint is for backend service-to-service communication only.\n" +
    "Use BFF or public API endpoints for customer profile updates."
  );
};

/**
 * @deprecated ❌ INTERNAL ENDPOINT - Do not use
 * POST /api/auth-service/public/internal/customers/bridge
 * 
 * Bridge endpoint is for INTERNAL service-to-service orchestration only.
 * Frontend should not call this directly.
 * Use standard public registration/authentication endpoints instead.
 * 
 * @throws Error - Always throws to prevent usage
 */
export const createCustomerBridge = async (
  data: CreateCustomerBridgeRequest
): Promise<ApiResponse> => {
  throw new Error(
    "❌ DO NOT USE - createCustomerBridge() calls INTERNAL-ONLY endpoint\n" +
    "POST /api/auth-service/public/internal/customers/bridge\n" +
    "Bridge endpoint is for internal orchestration (service-to-service) only.\n" +
    "Use public /auth-service/register or /auth-service/login endpoints instead."
  );
};

/**
 * ============================================================
 * DEPRECATED/LEGACY FUNCTIONS - Keep for backward compatibility
 * ============================================================
 */

// CUS-03: Get All Customers (Legacy - still uses mock)
export const getCustomers = async (user: any, _page: any = 1, _limit: any = 10) => {
  try {
    // For the mock implementation we ignore pagination.
    return await getMockCustomers(user);
  } catch (error) {
    console.error("Error fetching customers:", error);
    throw error;
  }
};

// CUS-04: Get Customer Details (Legacy - still uses mock)
export const getCustomerById = async (customerId: any) => {
  try {
    return await getMockCustomerById(customerId);
  } catch (error) {
    console.error("Error fetching customer details:", error);
    throw error;
  }
};

// CUS-01: View Customer Information (Legacy)
export const viewCustomerInfo = async (customerId: any) => {
  try {
    return await getCustomerById(customerId);
  } catch (error) {
    console.error("Error viewing customer information:", error);
    throw error;
  }
};

// CUS-02: Update Customer Information (Legacy - wrapper for backward compat)
export const updateCustomerInfo = async (customerId: any, data: any) => {
  try {
    // Use new API if we have userId, otherwise mock
    if (customerId && customerId !== "current") {
      const updateData: UpdateCustomerDetailsRequest = {
        name: data.name || "",
        phone: data.phone || "",
        address: data.address || "",
        marketingOptin: data.marketingOptin ?? true,
        franchiseId: data.franchiseId || "00000000-0000-0000-0000-000000000001",
        status: data.status || "ACTIVE",
      };
      return await updateCustomerDetails(customerId, updateData);
    }

    // Fallback to mock
    return await updateMockCustomer(customerId, data);
  } catch (error) {
    console.error("Error updating customer information:", error);
    throw error;
  }
};

// CUS-06: Change Customer Status
export const changeCustomerStatus = async (_customerId: any, status: any) => {
  try {
    // TODO: Replace with actual API call
    // return await axiosClient.patch(`/customers/${customerId}/status`, { status });
    return { data: { success: true, message: `Customer status changed to ${status}` } };
  } catch (error) {
    console.error("Error changing customer status:", error);
    throw error;
  }
};

// CUS-07: Lock Customer Account
export const lockCustomerAccount = async (_customerId: any, _reason: any = "") => {
  try {
    // TODO: Replace with actual API call
    // return await axiosClient.post(`/customers/${customerId}/lock`, { reason });
    return { data: { success: true, message: "Customer account locked" } };
  } catch (error) {
    console.error("Error locking customer account:", error);
    throw error;
  }
};

// CUS-08: Customer Information Bridge Service
export const getCustomerBridgeInfo = async (customerId: any) => {
  try {
    // TODO: Replace with actual API call
    // return await axiosClient.get(`/customers/${customerId}/bridge-info`);
    return {
      data: {
        customerId,
        relatedServices: [],
        linkedOrders: [],
        linkedSuppliers: [],
      },
    };
  } catch (error) {
    console.error("Error fetching customer bridge information:", error);
    throw error;
  }
};

// CUS-09: Customer Update Bridge Service
export const updateCustomerBridgeInfo = async (_customerId: any, _data: any) => {
  try {
    // TODO: Replace with actual API call
    // return await axiosClient.put(`/customers/${customerId}/bridge-info`, data);
    return { data: { success: true, message: "Customer bridge information updated" } };
  } catch (error) {
    console.error("Error updating customer bridge information:", error);
    throw error;
  }
};

// CUS-10: Create Customer on Registration
export const createCustomer = async (_data: any) => {
  try {
    // TODO: Replace with actual API call
    // return await axiosClient.post("/customers", data);
    return { data: { success: true, message: "Customer created", customerId: "" } };
  } catch (error) {
    console.error("Error creating customer:", error);
    throw error;
  }
};

// CUS-11: Search Customers
export const searchCustomers = async (_query: any, page: any = 1, _limit: any = 10) => {
  try {
    // TODO: Replace with actual API call
    // return await axiosClient.get("/customers/search", { params: { query, page, limit } });
    return {
      data: {
        customers: [],
        totalPages: 0,
        currentPage: page,
        totalItems: 0,
      },
    };
  } catch (error) {
    console.error("Error searching customers:", error);
    throw error;
  }
};

// CUS-12: Pagination
export const getCustomersWithPagination = async (page: any = 1, limit: any = 10, _sort: any = "createdAt", _order: any = "desc") => {
  try {
    // TODO: Replace with actual API call
    // return await axiosClient.get("/customers", { params: { page, limit, sort, order } });
    return {
      data: {
        customers: [],
        totalPages: 0,
        currentPage: page,
        totalItems: 0,
        pageSize: limit,
      },
    };
  } catch (error) {
    console.error("Error fetching customers with pagination:", error);
    throw error;
  }
};

// CUS-13: Deactivate Customer
export const deactivateCustomer = async (_customerId: any, _reason: any = "") => {
  try {
    // TODO: Replace with actual API call
    // return await axiosClient.post(`/customers/${customerId}/deactivate`, { reason });
    return { data: { success: true, message: "Customer deactivated" } };
  } catch (error) {
    console.error("Error deactivating customer:", error);
    throw error;
  }
};

// CUS-14: View Customer Activity
export const viewCustomerActivity = async (_customerId: any, page: any = 1, _limit: any = 20) => {
  try {
    // TODO: Replace with actual API call
    // return await axiosClient.get(`/customers/${customerId}/activity`, { params: { page, limit } });
    return {
      data: {
        activities: [],
        totalPages: 0,
        currentPage: page,
      },
    };
  } catch (error) {
    console.error("Error fetching customer activity:", error);
    throw error;
  }
};

// CUS-15: Publish Customer Events
export const publishCustomerEvents = async (_customerId: any, _event: any, _data: any) => {
  try {
    // TODO: Replace with actual API call
    // return await axiosClient.post(`/customers/${customerId}/events/publish`, { event, data });
    return { data: { success: true, message: "Customer event published" } };
  } catch (error) {
    console.error("Error publishing customer event:", error);
    throw error;
  }
};

// CUS-16: Validate Customer Data
export const validateCustomerData = async (_data: any) => {
  try {
    // TODO: Replace with actual API call
    // return await axiosClient.post("/customers/validate", data);
    return { data: { isValid: true, errors: [] } };
  } catch (error) {
    console.error("Error validating customer data:", error);
    throw error;
  }
};

// CUS-17: Customer Profile Summary
export const getCustomerProfileSummary = async (customerId: any) => {
  try {
    // TODO: Replace with actual API call
    // return await axiosClient.get(`/customers/${customerId}/profile-summary`);
    return {
      data: {
        customerId,
        name: "",
        email: "",
        phone: "",
        totalOrders: 0,
        totalSpent: 0,
        lastOrderDate: "",
        status: "",
        memberSince: "",
      },
    };
  } catch (error) {
    console.error("Error fetching customer profile summary:", error);
    throw error;
  }
};

// CUS-18: Customer Audit Logs
export const getCustomerAuditLogs = async (_customerId: any, page: any = 1, _limit: any = 20) => {
  try {
    // TODO: Replace with actual API call
    // return await axiosClient.get(`/customers/${customerId}/audit-logs`, { params: { page, limit } });
    return {
      data: {
        logs: [],
        totalPages: 0,
        currentPage: page,
      },
    };
  } catch (error) {
    console.error("Error fetching customer audit logs:", error);
    throw error;
  }
};

// CUS-19: Customer Address Management
export const getCustomerAddresses = async (_customerId: any) => {
  try {
    // TODO: Replace with actual API call
    // return await axiosClient.get(`/customers/${customerId}/addresses`);
    return {
      data: {
        addresses: [],
      },
    };
  } catch (error) {
    console.error("Error fetching customer addresses:", error);
    throw error;
  }
};

// Get recent orders for customer
export const getCustomerRecentOrders = async (_customerId: any, _limit: any = 5) => {
  try {
    // TODO: Replace with actual API call
    // return await axiosClient.get(`/customers/${customerId}/orders/recent`, { params: { limit } });
    return {
      data: {
        orders: [
          { id: "OD-24061", store: "Capital Coffee - District 1", status: "Preparing", total: "89,000đ", time: "Today • 15:25" },
          { id: "OD-24012", store: "Capital Coffee - Thu Duc", status: "Delivered", total: "129,000đ", time: "Yesterday • 19:10" },
          { id: "OD-23974", store: "Capital Coffee - Binh Thanh", status: "Cancelled", total: "59,000đ", time: "02/03 • 08:40" },
        ],
      },
    };
  } catch (error) {
    console.error("Error fetching recent orders:", error);
    throw error;
  }
};

// CUS-20: Customer Preferences (Legacy - mock)
export const getCustomerPreferences = async (customerId: any) => {
  try {
    // TODO: Replace with actual API call
    // return await axiosClient.get(`/customers/${customerId}/preferences`);
    return {
      data: {
        customerId,
        emailNotifications: true,
        smsNotifications: false,
        newsletter: true,
        language: "en",
        theme: "light",
      },
    };
  } catch (error) {
    console.error("Error fetching customer preferences:", error);
    throw error;
  }
};

export const updateCustomerPreferences = async (_customerId: any, _preferences: any) => {
  try {
    // TODO: Replace with actual API call
    // return await axiosClient.put(`/customers/${customerId}/preferences`, preferences);
    return { data: { success: true, message: "Preferences updated" } };
  } catch (error) {
    console.error("Error updating customer preferences:", error);
    throw error;
  }
};
