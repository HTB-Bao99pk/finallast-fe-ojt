  // features/notification/api/notificationApi.ts

  import axiosInstance from "@/api/axios";
  import {
      NOTIFICATION_TEMPLATES_URL,
      NOTIFICATION_TEMPLATE_BY_ID_URL,
      NOTIFICATION_LOGS_URL,
      NOTIFICATION_LOGS_STATS_URL,
      NOTIFICATION_LOGS_BY_STATUS_URL,
  } from "@/constants/apiEndPoint";

  // ── Types ────────────────────────────────────────────────────
  export type NotificationStatus = "SENT" | "FAILED" | "PENDING";

  export interface NotificationTemplate {
      id: number;
      code: string;
      channel: string;
      subject: string;
      body: string;
      createdAt: string;
      updatedAt: string;
  }

  export interface NotificationLog {
      id: number;
      eventId: string;
      recipient: string;
      type: string;
      status: NotificationStatus;
      errorMessage: string | null;
      retryCount: number;
      sentAt: string | null;
      createdAt: string;
  }

  export interface NotificationStats {
      total: number;
      sent: number;
      failed: number;
  }

  // ── Template APIs ────────────────────────────────────────────
  export const getTemplates = async (): Promise<NotificationTemplate[]> => {
      const res = await axiosInstance.get(NOTIFICATION_TEMPLATES_URL);
      return res.data.data ?? [];
  };

  export const createTemplate = async (
      data: Omit<NotificationTemplate, "id" | "createdAt" | "updatedAt">
  ): Promise<NotificationTemplate> => {
      const res = await axiosInstance.post(NOTIFICATION_TEMPLATES_URL, data);
      return res.data.data;
  };

  export const updateTemplate = async (
      id: number,
      data: Partial<NotificationTemplate>
  ): Promise<NotificationTemplate> => {
      const res = await axiosInstance.put(NOTIFICATION_TEMPLATE_BY_ID_URL(id), data);
      return res.data.data;
  };

  export const deleteTemplate = async (id: number): Promise<void> => {
      await axiosInstance.delete(NOTIFICATION_TEMPLATE_BY_ID_URL(id));
  };

  // ── Log APIs ─────────────────────────────────────────────────
  export const getLogs = async (): Promise<NotificationLog[]> => {
      const res = await axiosInstance.get(NOTIFICATION_LOGS_URL);
      return res.data.data ?? [];
  };

  export const getStats = async (): Promise<NotificationStats> => {
      const res = await axiosInstance.get(NOTIFICATION_LOGS_STATS_URL);
      return res.data.data ?? { total: 0, sent: 0, failed: 0 };
  };

  export const getLogsByStatus = async (
      status: string
  ): Promise<NotificationLog[]> => {
      const res = await axiosInstance.get(NOTIFICATION_LOGS_BY_STATUS_URL, {
          params: { status },
      });
      return res.data.data ?? [];
  };