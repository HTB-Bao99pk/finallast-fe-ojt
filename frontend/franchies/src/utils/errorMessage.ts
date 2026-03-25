import axios from "axios";

export type NormalizedError = {
  message: string;
  status?: number;
  code?: string;
  raw?: unknown;
};

export type AppError = Error & {
  status?: number;
  code?: string;
  raw?: unknown;
};

const getServerMessage = (data: unknown): string => {
  if (!data) return "";
  if (typeof data === "string") return data;
  if (typeof data !== "object") return "";

  const obj = data as Record<string, unknown>;
  const message =
    obj.message ||
    (obj.error && typeof obj.error === "object"
      ? (obj.error as Record<string, unknown>).message
      : undefined);

  return typeof message === "string" ? message : "";
};

const mapStatusToMessage = (status?: number): string => {
  switch (status) {
    case 400:
      return "Du lieu gui len khong hop le.";
    case 401:
      return "Ban chua dang nhap hoac phien dang nhap da het han.";
    case 403:
      return "Ban khong co quyen thuc hien chuc nang nay.";
    case 404:
      return "Khong tim thay du lieu.";
    case 500:
      return "He thong dang gap loi. Vui long thu lai sau.";
    case 503:
      return "Dich vu tam thoi khong kha dung. Vui long thu lai sau.";
    default:
      return "Da xay ra loi khong xac dinh.";
  }
};

export const getNormalizedError = (error: unknown): NormalizedError => {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const serverMessage = getServerMessage(error.response?.data);

    if (!error.response) {
      return {
        message: "Khong the ket noi den may chu. Vui long thu lai.",
        raw: error,
      };
    }

    if (serverMessage.includes("ByteBuddyInterceptor")) {
      return {
        message: "He thong dang loi du lieu. Vui long thu lai sau.",
        status,
        raw: error,
      };
    }

    return {
      message: serverMessage || mapStatusToMessage(status),
      status,
      raw: error,
    };
  }

  if (error instanceof Error) {
    const fetchLike =
      error.message.includes("Failed to fetch") ||
      error.message.includes("NetworkError") ||
      error.message.includes("Load failed");

    if (fetchLike) {
      return {
        message: "Khong the ket noi den may chu. Vui long thu lai.",
        raw: error,
      };
    }

    return { message: error.message, raw: error };
  }

  if (error && typeof error === "object") {
    const obj = error as Record<string, unknown>;
    const status = typeof obj.status === "number" ? obj.status : undefined;
    const message =
      (typeof obj.message === "string" && obj.message) ||
      (typeof obj.error === "string" && obj.error) ||
      "";

    return {
      message: message || mapStatusToMessage(status),
      status,
      raw: error,
    };
  }

  return { message: "Da xay ra loi khong xac dinh.", raw: error };
};

export const getErrorMessage = (error: unknown): string => getNormalizedError(error).message;

export const toAppError = (error: unknown): AppError => {
  const normalized = getNormalizedError(error);
  const appError = new Error(normalized.message) as AppError;
  appError.status = normalized.status;
  appError.code = normalized.code;
  appError.raw = normalized.raw ?? error;
  return appError;
};

