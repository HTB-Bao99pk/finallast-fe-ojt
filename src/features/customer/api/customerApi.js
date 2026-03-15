import { http } from "../../../utils/axiosClient";

// CUS-03: Get All Customers
export const getCustomers = async (page = 1, limit = 10) => {
  try {
    // TODO: Replace with actual API call
    // return await axiosClient.get("/customers", { params: { page, limit } });
    return {
      data: {
        customers: [],
        totalPages: 0,
        currentPage: page,
        totalItems: 0,
      },
    };
  } catch (error) {
    console.error("Error fetching customers:", error);
    throw error;
  }
};

// CUS-04: Get Customer Details
export const getCustomerById = async (customerId) => {
  try {
    // TODO: Replace with actual API call
    // return await axiosClient.get(`/customers/${customerId}`);
    return {
      data: {
        id: customerId,
        name: "",
        email: "",
        phone: "",
        address: "",
        status: "",
        createdAt: "",
      },
    };
  } catch (error) {
    console.error("Error fetching customer details:", error);
    throw error;
  }
};

// CUS-01: View Customer Information
export const viewCustomerInfo = async (customerId) => {
  try {
    // TODO: Replace with actual API call
    // return await axiosClient.get(`/customers/${customerId}/info`);
    return await getCustomerById(customerId);
  } catch (error) {
    console.error("Error viewing customer information:", error);
    throw error;
  }
};

// CUS-02: Update Customer Information
export const updateCustomerInfo = async (customerId, data) => {
  try {
    // TODO: Replace with actual API call
    // return await axiosClient.put(`/customers/${customerId}/info`, data);
    return { data: { success: true, message: "Customer information updated" } };
  } catch (error) {
    console.error("Error updating customer information:", error);
    throw error;
  }
};

// CUS-05: Update Customer Details
export const updateCustomerDetails = async (customerId, data) => {
  try {
    // TODO: Replace with actual API call
    // return await axiosClient.put(`/customers/${customerId}/details`, data);
    return { data: { success: true, message: "Customer details updated" } };
  } catch (error) {
    console.error("Error updating customer details:", error);
    throw error;
  }
};

// CUS-06: Change Customer Status
export const changeCustomerStatus = async (customerId, status) => {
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
export const lockCustomerAccount = async (customerId, reason = "") => {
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
export const getCustomerBridgeInfo = async (customerId) => {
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
export const updateCustomerBridgeInfo = async (customerId, data) => {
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
export const createCustomer = async (data) => {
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
export const searchCustomers = async (query, page = 1, limit = 10) => {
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
export const getCustomersWithPagination = async (page = 1, limit = 10, sort = "createdAt", order = "desc") => {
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
export const deactivateCustomer = async (customerId, reason = "") => {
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
export const viewCustomerActivity = async (customerId, page = 1, limit = 20) => {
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
export const publishCustomerEvents = async (customerId, event, data) => {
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
export const validateCustomerData = async (data) => {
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
export const getCustomerProfileSummary = async (customerId) => {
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
export const getCustomerAuditLogs = async (customerId, page = 1, limit = 20) => {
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
export const getCustomerAddresses = async (customerId) => {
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
export const getCustomerRecentOrders = async (customerId, limit = 5) => {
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

// Get customer profile info (current logged-in user)
export const getCurrentCustomerProfile = async () => {
  try {
    // TODO: Replace with actual API call
    // return await axiosClient.get("/customers/me/profile");
    return {
      data: {
        id: "CUST-001",
        name: "Nguyễn Văn A",
        email: "customer@example.com",
        phone: "+84912345678",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=user",
        loyaltyPoints: 2430,
        status: "Active",
        memberSince: "2024-01-15",
        totalOrders: 28,
        totalSpent: 3250000,
        lastOrderDate: "2026-03-15",
        membershipTier: "Gold",
      },
    };
  } catch (error) {
    console.error("Error fetching current customer profile:", error);
    throw error;
  }
};

export const addCustomerAddress = async (customerId, addressData) => {
  try {
    // TODO: Replace with actual API call
    // return await axiosClient.post(`/customers/${customerId}/addresses`, addressData);
    return { data: { success: true, message: "Address added", addressId: "" } };
  } catch (error) {
    console.error("Error adding customer address:", error);
    throw error;
  }
};

export const updateCustomerAddress = async (customerId, addressId, addressData) => {
  try {
    // TODO: Replace with actual API call
    // return await axiosClient.put(`/customers/${customerId}/addresses/${addressId}`, addressData);
    return { data: { success: true, message: "Address updated" } };
  } catch (error) {
    console.error("Error updating customer address:", error);
    throw error;
  }
};

export const deleteCustomerAddress = async (customerId, addressId) => {
  try {
    // TODO: Replace with actual API call
    // return await axiosClient.delete(`/customers/${customerId}/addresses/${addressId}`);
    return { data: { success: true, message: "Address deleted" } };
  } catch (error) {
    console.error("Error deleting customer address:", error);
    throw error;
  }
};

// CUS-20: Customer Preferences
export const getCustomerPreferences = async (customerId) => {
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

export const updateCustomerPreferences = async (customerId, preferences) => {
  try {
    // TODO: Replace with actual API call
    // return await axiosClient.put(`/customers/${customerId}/preferences`, preferences);
    return { data: { success: true, message: "Preferences updated" } };
  } catch (error) {
    console.error("Error updating customer preferences:", error);
    throw error;
  }
};
