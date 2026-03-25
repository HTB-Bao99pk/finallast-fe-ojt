import { apiUtils } from "../api/axios";
import {
  NOTIFICATION_BASE_URL,
  NOTIFICATION_LOGS_URL,
  NOTIFICATION_LOGS_STATS_URL,
  NOTIFICATION_LOGS_BY_STATUS_URL,
  NOTIFICATION_LOGS_BY_TYPE_URL,
  NOTIFICATION_LOGS_BY_EMAIL_URL,
} from "../constants/apiEndPoints";

/**
 * Email Log Interface - Từ Notification Service
 */
export interface EmailLog {
  id: number;
  email: string;
  name: string;
  type: string;
  status: "SUCCESS" | "FAIL";
  errorMessage?: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * Paginated Response Interface
 */
export interface PaginatedEmailLogs {
  content: EmailLog[];
  totalPages: number;
  totalElements: number;
  first: boolean;
  last: boolean;
  size: number;
  number: number;
  numberOfElements: number;
  empty: boolean;
  sort?: {
    empty: boolean;
    sorted: boolean;
    unsorted: boolean;
  };
  pageable?: {
    offset: number;
    sort: any;
    pageNumber: number;
    pageSize: number;
    paged: boolean;
    unpaged: boolean;
  };
}

/**
 * Email Statistics Interface
 */
export interface EmailStats {
  totalEmails: number;
  successEmails: number;
  failedEmails: number;
  successRate: number;
}

/**
 * Query Parameters Interface
 */
export interface EmailLogsParams {
  page?: number;
  size?: number;
  sortBy?: string;
  direction?: "ASC" | "DESC";
  type?: string;
  status?: "SUCCESS" | "FAIL";
  email?: string;
}

/**
 * Notification Service - Email Logs API
 * Quản lý lịch sử gửi email notifications
 */
const notificationService = {
  /**
   * Lấy danh sách tất cả email logs
   * @param params - Query parameters: page, size, sortBy, direction
   * @returns Promise với response chứa danh sách email logs phân trang
   */
  async getNotifications(params?: EmailLogsParams): Promise<PaginatedEmailLogs> {
    const queryParams = new URLSearchParams();
    
    if (params?.page !== undefined) queryParams.append("page", params.page.toString());
    if (params?.size !== undefined) queryParams.append("size", params.size.toString());
    if (params?.sortBy) queryParams.append("sortBy", params.sortBy);
    if (params?.direction) queryParams.append("direction", params.direction);

    const queryString = queryParams.toString();
    const url = queryString
      ? `${NOTIFICATION_LOGS_URL}?${queryString}`
      : NOTIFICATION_LOGS_URL;

    const response = await apiUtils.get<PaginatedEmailLogs>(url);
    return response?.data ?? response;
  },

  /**
   * Lấy thống kê email
   * @returns Promise với response chứa thống kê (total, success, failed, successRate)
   */
  async getStats(): Promise<EmailStats> {
    const response = await apiUtils.get<EmailStats>(NOTIFICATION_LOGS_STATS_URL);
    return response?.data ?? response;
  },

  /**
   * Lấy email logs theo loại
   * @param type - Loại email (REGISTER_SUCCESS, PAYMENT_SUCCESS, ...)
   * @param params - Query parameters: page, size
   * @returns Promise với danh sách email logs theo loại
   */
  async getLogsByType(
    type: string,
    params?: { page?: number; size?: number }
  ): Promise<PaginatedEmailLogs> {
    const queryParams = new URLSearchParams();
    queryParams.append("type", type);
    
    if (params?.page !== undefined) queryParams.append("page", params.page.toString());
    if (params?.size !== undefined) queryParams.append("size", params.size.toString());

    const url = `${NOTIFICATION_LOGS_BY_TYPE_URL}?${queryParams.toString()}`;
    const response = await apiUtils.get<PaginatedEmailLogs>(url);
    return response?.data ?? response;
  },

  /**
   * Lấy email logs theo trạng thái
   * @param status - Trạng thái (SUCCESS, FAIL)
   * @param params - Query parameters: page, size
   * @returns Promise với danh sách email logs theo trạng thái
   */
  async getLogsByStatus(
    status: "SUCCESS" | "FAIL",
    params?: { page?: number; size?: number }
  ): Promise<PaginatedEmailLogs> {
    const queryParams = new URLSearchParams();
    queryParams.append("status", status);
    
    if (params?.page !== undefined) queryParams.append("page", params.page.toString());
    if (params?.size !== undefined) queryParams.append("size", params.size.toString());

    const url = `${NOTIFICATION_LOGS_BY_STATUS_URL}?${queryParams.toString()}`;
    const response = await apiUtils.get<PaginatedEmailLogs>(url);
    return response?.data ?? response;
  },

  /**
   * Lấy email logs theo email address
   * @param email - Email address
   * @param params - Query parameters: page, size
   * @returns Promise với danh sách email logs của một email cụ thể
   */
  async getLogsByEmail(
    email: string,
    params?: { page?: number; size?: number }
  ): Promise<PaginatedEmailLogs> {
    const queryParams = new URLSearchParams();
    queryParams.append("email", email);
    
    if (params?.page !== undefined) queryParams.append("page", params.page.toString());
    if (params?.size !== undefined) queryParams.append("size", params.size.toString());

    const url = `${NOTIFICATION_LOGS_BY_EMAIL_URL}?${queryParams.toString()}`;
    const response = await apiUtils.get<PaginatedEmailLogs>(url);
    return response?.data ?? response;
  },

  /**
   * Dummy methods để giữ backward compatibility với Notification.tsx page
   * (nếu page này vẫn sử dụng old APIs)
   */
  async markAsRead(id: number): Promise<any> {
    console.warn("markAsRead: Not available in Email Logs API");
    return { success: false };
  },

  async markAllAsRead(): Promise<any> {
    console.warn("markAllAsRead: Not available in Email Logs API");
    return { success: false };
  },
};

export default notificationService;
