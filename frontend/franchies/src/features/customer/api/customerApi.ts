import api from "../../../api/axios";
// ✅ ADMIN ENDPOINTS - NOW IMPORTED FOR USE
import {
  ADMIN_CUSTOMER_ALL_PROFILE_URL,
  ADMIN_CUSTOMER_PROFILE_URL,
  ADMIN_CUSTOMER_SEARCH_URL,
  ADMIN_CUSTOMER_ACTIVITY_URL,
  ADMIN_CUSTOMER_AUDIT_URL,
  ADMIN_CUSTOMER_LOCK_URL,
  ADMIN_CUSTOMER_UNLOCK_URL,
  ADMIN_CUSTOMER_STATUS_URL,
} from "../../../constants/apiEndPoint";
import type {
  Customer,
  CustomerSearchRequest,
  CustomerSearchResponse,
  CustomerActivityResponse,
  CustomerAuditResponse,
  AuditLogEntry,
  ApiResponse,
} from "../../../types/customer.types";

/**
 * ============================================================
 * ADMIN CUSTOMER MANAGEMENT APIs (NEW)
 * ============================================================
 * Real API calls for admin panel customer management
 */

/**
 * API 1: Search/Filter/Paginate customers (POST)
 * 
 * POST /api/auth-service/admin/customers/search
 * Ưu tiên dùng cho list page vì có search/filter/pagination
 */
export const searchCustomers = async (
  searchParams: CustomerSearchRequest
): Promise<CustomerSearchResponse> => {
  try {
    // Mock data trong DEV mode
    if (import.meta.env.DEV) {
      console.log("[searchCustomers][MOCK] Simulating customer search...");
      await new Promise((resolve) => setTimeout(resolve, 500));
      
      const mockCustomers: Customer[] = [
        {
          id: "001",
          name: "Nguyễn Văn A",
          email: "nguyenvana@email.com",
          phone: "+84901234567",
          address: "123 Đường Nguyễn Huệ, Q1, TP.HCM",
          status: "ACTIVE",
          memberSince: "2024-01-15T10:00:00Z",
          lastOrderDate: "2026-03-20T14:30:00Z",
          loyaltyPoints: 3500,
          membershipTier: "Gold",
          totalOrders: 15,
          totalSpent: 2500000,
        },
        {
          id: "002",
          name: "Trần Thị B",
          email: "tranthib@email.com",
          phone: "+84909876543",
          address: "456 Đường Lê Lợi, Q10, TP.HCM",
          status: "ACTIVE",
          memberSince: "2024-02-20T09:00:00Z",
          lastOrderDate: "2026-03-15T16:45:00Z",
          loyaltyPoints: 2100,
          membershipTier: "Silver",
          totalOrders: 8,
          totalSpent: 1200000,
        },
        {
          id: "003",
          name: "Phạm Công C",
          email: "phamcongc@email.com",
          phone: "+84905555555",
          address: "789 Đường Võ Văn Kiệt, Q5, TP.HCM",
          status: "INACTIVE",
          memberSince: "2024-03-10T11:00:00Z",
          lastOrderDate: "2026-02-28T10:15:00Z",
          loyaltyPoints: 1500,
          membershipTier: "Bronze",
          totalOrders: 5,
          totalSpent: 850000,
        },
        {
          id: "004",
          name: "Hoàng Lan D",
          email: "hoangland@email.com",
          phone: "+84912345678",
          address: "321 Đường Trần Hưng Đạo, Q1, TP.HCM",
          status: "LOCKED",
          memberSince: "2024-01-05T15:30:00Z",
          lastOrderDate: "2026-03-10T12:00:00Z",
          loyaltyPoints: 2800,
          membershipTier: "Gold",
          totalOrders: 12,
          totalSpent: 2000000,
        },
      ];

      // Filter based on search params
      let filtered = mockCustomers;
      
      if (searchParams.name) {
        filtered = filtered.filter(c => 
          c.name.toLowerCase().includes(searchParams.name!.toLowerCase())
        );
      }
      if (searchParams.status && searchParams.status !== "") {
        filtered = filtered.filter(c => c.status === searchParams.status);
      }

      // Pagination
      const page = (searchParams.page || 1) - 1;
      const size = searchParams.size || 10;
      const startIdx = page * size;
      const paginatedCustomers = filtered.slice(startIdx, startIdx + size);

      const mockResponse: CustomerSearchResponse = {
        statusCode: 0,
        success: true,
        message: "Customers retrieved (mock)",
        data: {
          content: paginatedCustomers,
          totalElements: filtered.length,
          totalPages: Math.ceil(filtered.length / size),
          currentPage: page,
          pageSize: size,
        },
      };
      console.log("[searchCustomers] Mock response:", mockResponse);
      return mockResponse;
    }

    // Production: call real API
    const response = await api.post<CustomerSearchResponse>(
      ADMIN_CUSTOMER_SEARCH_URL,
      {
        name: searchParams.name || "",
        email: searchParams.email || "",
        phone: searchParams.phone || "",
        status: searchParams.status || "",
        page: (searchParams.page || 1) - 1, // Backend 0-indexed, frontend 1-indexed
        size: searchParams.size || 10,
        sortBy: searchParams.sortBy || "createdAt",
        sortDir: searchParams.sortDir || "DESC",
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error searching customers:", error);
    throw error;
  }
};

/**
 * API 2: Get all customer profiles (GET)
 * GET /api/auth-service/admin/customers/all-profile
 */
export const getAllCustomerProfiles = async (): Promise<{
  statusCode: number;
  success: boolean;
  message: string;
  data: Customer[];
}> => {
  try {
    const response = await api.get(ADMIN_CUSTOMER_ALL_PROFILE_URL);
    return response.data;
  } catch (error) {
    console.error("Error fetching all customer profiles:", error);
    throw error;
  }
};

/**
 * API 3: Get customer by ID (GET)
 * GET /api/auth-service/admin/customers/{userId}/profile
 * Dùng cho detail/edit profile page
 */
export const getCustomerByIdAPI = async (
  customerId: string
): Promise<{ statusCode: number; success: boolean; message: string; data: Customer }> => {
  try {
    const response = await api.get(ADMIN_CUSTOMER_PROFILE_URL(customerId));
    return response.data;
  } catch (error) {
    console.error("Error fetching customer details:", error);
    throw error;
  }
};

/**
 * API 4: Update customer profile (PUT)
 * PUT /api/auth-service/admin/customers/{userId}/profile
 */
export const updateCustomerProfile = async (
  customerId: string,
  data: {
    name: string;
    phone: string;
    address: string;
    email?: string;
    marketingOptin?: boolean;
    franchiseId?: string;
  }
): Promise<ApiResponse<Customer>> => {
  try {
    const response = await api.put(
      ADMIN_CUSTOMER_PROFILE_URL(customerId),
      {
        name: data.name,
        phone: data.phone,
        address: data.address,
        email: data.email,
        marketingOptin: data.marketingOptin ?? true,
        franchiseId: data.franchiseId || "",
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error updating customer profile:", error);
    throw error;
  }
};

/**
 * API 5: Get customer activity (GET)
 * GET /api/auth-service/admin/customers/{userId}/activity
 * Dùng cho Activity tab
 */
export const getCustomerActivity = async (
  customerId: string
): Promise<CustomerActivityResponse> => {
  try {
    const response = await api.get<CustomerActivityResponse>(
      ADMIN_CUSTOMER_ACTIVITY_URL(customerId)
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching customer activity:", error);
    throw error;
  }
};

/**
 * API 6: Get customer audit logs (GET)
 * GET /api/auth-service/admin/customers/{userId}/audit
 * Dùng cho Audit tab
 */
export const getCustomerAuditLogsAPI = async (
  customerId: string
): Promise<CustomerAuditResponse> => {
  try {
    const response = await api.get<CustomerAuditResponse>(
      ADMIN_CUSTOMER_AUDIT_URL(customerId)
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching customer audit logs:", error);
    throw error;
  }
};

/**
 * API 7: Lock customer account (PATCH)
 * PATCH /api/auth-service/admin/customers/{userId}/profile/lock
 */
export const lockCustomerAccount = async (
  customerId: string,
  reason?: string
): Promise<ApiResponse> => {
  try {
    const response = await api.patch(
      ADMIN_CUSTOMER_LOCK_URL(customerId),
      { reason: reason || "" }
    );
    return response.data;
  } catch (error) {
    console.error("Error locking customer account:", error);
    throw error;
  }
};

/**
 * API 8: Unlock customer account (PATCH)
 * PATCH /api/auth-service/admin/customers/{userId}/profile/unlock
 */
export const unlockCustomerAccount = async (
  customerId: string,
  reason?: string
): Promise<ApiResponse> => {
  try {
    const response = await api.patch(
      ADMIN_CUSTOMER_UNLOCK_URL(customerId),
      { reason: reason || "" }
    );
    return response.data;
  } catch (error) {
    console.error("Error unlocking customer account:", error);
    throw error;
  }
};

/**
 * API 9: Change customer status (PATCH)
 * PATCH /api/auth-service/admin/customers/{userId}/profile/status
 */
export const changeCustomerStatus = async (
  customerId: string,
  status: string
): Promise<ApiResponse> => {
  try {
    const response = await api.patch(
      ADMIN_CUSTOMER_STATUS_URL(customerId),
      { status }
    );
    return response.data;
  } catch (error) {
    console.error("Error changing customer status:", error);
    throw error;
  }
};

/**
 * ============================================================
 * BACKWARD COMPATIBLE FUNCTIONS (deprecated - use new functions above)
 * ============================================================
 */

/**
 * @deprecated Use searchCustomers() instead
 */
export const getCustomers = async (
  user: any,
  page: number = 1,
  limit: number = 10
) => {
  try {
    const response = await searchCustomers({ page, size: limit });
    return {
      data: {
        customers: response.data?.content || [],
        totalItems: response.data?.totalElements || 0,
      },
    };
  } catch (error) {
    console.error("Error fetching customers:", error);
    throw error;
  }
};

/**
 * @deprecated Use getCustomerByIdAPI() instead
 */
export const getCustomerById = async (customerId: string) => {
  try {
    return await getCustomerByIdAPI(customerId);
  } catch (error) {
    console.error("Error fetching customer details:", error);
    throw error;
  }
};

/**
 * @deprecated Use getCustomerByIdAPI() instead
 */
export const viewCustomerInfo = async (customerId: string) => {
  try {
    return await getCustomerById(customerId);
  } catch (error) {
    console.error("Error viewing customer information:", error);
    throw error;
  }
};

/**
 * @deprecated Use updateCustomerProfile() instead
 */
export const updateCustomerInfo = async (customerId: string, data: any) => {
  try {
    return await updateCustomerProfile(customerId, {
      name: data.name || "",
      phone: data.phone || "",
      address: data.address || "",
      status: data.status || "ACTIVE",
    });
  } catch (error) {
    console.error("Error updating customer information:", error);
    throw error;
  }
};

/**
 * @deprecated Use getCustomerActivity() instead
 */
export const viewCustomerActivity = async (customerId: string) => {
  try {
    const response = await getCustomerActivity(customerId);
    return {
      data: {
        activities: response.data?.orders?.map((order) => ({
          id: order.id,
          action: `Order ${order.orderId}`,
          description: `Order placed - ${order.status}`,
          timestamp: order.createdAt,
        })) || [],
      },
    };
  } catch (error) {
    console.error("Error fetching customer activity:", error);
    throw error;
  }
};

/**
 * @deprecated Use getCustomerAuditLogsAPI() instead
 */
export const getCustomerAuditLogs = async (customerId: string) => {
  try {
    const response = await getCustomerAuditLogsAPI(customerId);
    return {
      data: {
        logs: response.data?.map((log) => ({
          id: log.id,
          action: log.action,
          user: log.actorEmail || "System",
          date: log.createdAt,
          detail: log.detail,
        })) || [],
      },
    };
  } catch (error) {
    console.error("Error fetching customer audit logs:", error);
    throw error;
  }
};

/**
 * ============================================================
 * LEGACY / NOT IMPLEMENTED FUNCTIONS
 * ============================================================
 */

export const getCurrentCustomerProfile = async (userId: string) => {
  throw new Error("DO NOT USE - INTERNAL ENDPOINT");
};

export const updateCustomerDetails = async (userId: string, data: any) => {
  throw new Error("DO NOT USE - INTERNAL ENDPOINT");
};

export const createCustomerBridge = async (data: any) => {
  throw new Error("DO NOT USE - INTERNAL ENDPOINT");
};

export const getCustomerBridgeInfo = async (customerId: any) => {
  return {
    data: {
      customerId,
      relatedServices: [],
      linkedOrders: [],
      linkedSuppliers: [],
    },
  };
};

export const updateCustomerBridgeInfo = async (_customerId: any, _data: any) => {
  return { data: { success: true, message: "Customer bridge information updated" } };
};

export const createCustomer = async (_data: any) => {
  return { data: { success: true, message: "Customer created", customerId: "" } };
};

export const searchCustomersLegacy = async (_query: any, page: any = 1, _limit: any = 10) => {
  return {
    data: {
      customers: [],
      totalPages: 0,
      currentPage: page,
      totalItems: 0,
    },
  };
};

export const getCustomersWithPagination = async (page: any = 1, limit: any = 10, _sort: any = "createdAt", _order: any = "desc") => {
  return {
    data: {
      customers: [],
      totalPages: 0,
      currentPage: page,
      totalItems: 0,
      pageSize: limit,
    },
  };
};

export const deactivateCustomer = async (_customerId: any, _reason: any = "") => {
  return { data: { success: true, message: "Customer deactivated" } };
};

export const publishCustomerEvents = async (_customerId: any, _event: any, _data: any) => {
  return { data: { success: true, message: "Customer event published" } };
};

export const validateCustomerData = async (_data: any) => {
  return { data: { isValid: true, errors: [] } };
};

export const getCustomerProfileSummary = async (customerId: any) => {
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
};

export const getCustomerAddresses = async (_customerId: any) => {
  return { data: { addresses: [] } };
};

export const getCustomerRecentOrders = async (_customerId: any, _limit: any = 5) => {
  return { data: { orders: [] } };
};

export const getCustomerPreferences = async (customerId: any) => {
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
};

export const updateCustomerPreferences = async (_customerId: any, _preferences: any) => {
  return { data: { success: true, message: "Preferences updated" } };
};
