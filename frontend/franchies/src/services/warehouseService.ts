import { apiUtils } from "@/api/axios";

const BASE = "/api/warehouse-service";

/**
 * ==========================================
 * WAREHOUSE APIS
 * ==========================================
 */
export const getWarehouses = () => apiUtils.get(`${BASE}/warehouses/get-all`);

export const createWarehouse = (data: any) => {
  const body = {
    name: data.name,
    address: data.address,
    status: data.status || "ACTIVE",
    locationId: Number(data.locationId),
  };
  return apiUtils.post(`${BASE}/warehouses/add`, body);
};

export const updateWarehouse = (id: number, data: any) => {
  const body = {
    name: data.name,
    address: data.address,
    status: data.status,
    locationId: Number(data.locationId),
  };
  return apiUtils.put(`${BASE}/warehouses/${id}`, body);
};

/**
 * ==========================================
 * ITEM & CATEGORY APIS
 * ==========================================
 */
export const getItemsByWarehouse = (warehouseId: number) =>
  apiUtils.get(`${BASE}/items/get-all?warehouseId=${warehouseId}`);

export const createItem = (data: any) => apiUtils.post(`${BASE}/items/add`, data);

export const updateItem = (id: number, data: any) =>
  apiUtils.put(`${BASE}/items/update?id=${id}`, data);

export const deleteItem = (itemId: number) => apiUtils.delete(`${BASE}/items/${itemId}`);

export const uploadItemImages = (itemId: number, files: File[]) => {
  const formData = new FormData();
  files.forEach((file) => formData.append("files", file));

  return apiUtils.post(`${BASE}/items/${itemId}/images`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const deleteItemImageByUrl = (imageUrl: string) =>
  apiUtils.delete(`${BASE}/items/images`, { params: { imageUrl } });

/**
 * FIX: Khop voi @GetMapping("/warehouse/{warehouseId}")
 */
export const getCategories = (warehouseId?: number) => {
  if (warehouseId) {
    return apiUtils.get(`${BASE}/categories/warehouse/${warehouseId}`);
  }
  return apiUtils.get(`${BASE}/categories`);
};

export const createCategory = (data: any) => apiUtils.post(`${BASE}/categories`, data);

/**
 * UPDATE: Khop voi CategoryUpdateRequestDto
 */
export const updateCategory = (id: number, data: any) => {
  return apiUtils.put(`${BASE}/categories/${id}`, data);
};

export const deleteCategory = (id: number) => apiUtils.delete(`${BASE}/categories/${id}`);

/**
 * ==========================================
 * LOCATION & REQUEST APIS
 * ==========================================
 */
export const getLocations = () => apiUtils.get(`${BASE}/locations/get-all`);

export const createLocation = (data: any) => apiUtils.post(`${BASE}/locations`, data);

export const updateLocation = (id: number, data: any) =>
  apiUtils.put(`${BASE}/locations/update/${id}`, data);

export const deleteLocation = (id: number) => apiUtils.delete(`${BASE}/locations/${id}`);

// export const getRequests = (query: {
//   type?: string;
//   status?: string;
//   fromDate?: string;
//   toDate?: string;
//   page?: number;
//   size?: number;
//   warehouseId?: number | string;
// } = {}) => {
//   return apiUtils.get(`${BASE}/requests`, {
//     type: query.type || undefined,
//     status: query.status || undefined,
//     fromDate: query.fromDate || undefined,
//     toDate: query.toDate || undefined,
//     page: query.page ?? 1,
//     size: query.size ?? 10,
//     warehouseId: query.warehouseId !== undefined ? Number(query.warehouseId) : undefined,
//   });
// };
export const getRequests = (query: {
  page?: number;
  size?: number;
  type?: string;
  status?: string;
  fromDate?: string;
  toDate?: string;
  warehouseId?: number | string;
  supplierId?: number | string;
} = {}) => {
  return apiUtils.get(`${BASE}/requests`, {
    page: query.page ?? 1,
    size: query.size ?? 10,
    type: query.type || undefined,
    status: query.status || undefined,
    fromDate: query.fromDate || undefined,
    toDate: query.toDate || undefined,
    warehouseId: query.warehouseId !== undefined ? Number(query.warehouseId) : undefined,
    supplierId: query.supplierId ?? undefined,
  });
};

const buildWarehouseRequestBody = (data: any, warehouseId: number) => {
  const now = new Date().toISOString();
  return {
    id: Number(data?.id ?? 0),
    warehouseId,
    requestType: String(data?.requestType || ""),
    status: String(data?.status || "PENDING"),
    rejectReason: data?.rejectReason ?? "",
    handledBy: Number(data?.handledBy ?? 0),
    createdDate: String(data?.createdDate || now),
    updatedDate: String(data?.updatedDate || now),
    franchiseId: data?.franchiseId ?? null,
    supplierId:
      data?.supplierId === undefined || data?.supplierId === null || data?.supplierId === ""
        ? 0
        : Number(data?.supplierId),
    quantity: Number(data?.quantity ?? 0),
    itemName: String(data?.itemName || ""),
    totalPrice: Number(data?.totalPrice ?? 0),
  };
};

export const createRequest = (data: any) => {
  const warehouseId = Number(data?.warehouseId);
  if (!Number.isFinite(warehouseId) || warehouseId <= 0) {
    throw new Error("warehouseId is required to create request.");
  }

  const body = buildWarehouseRequestBody(data, warehouseId);
  return apiUtils.post(`${BASE}/requests/${warehouseId}`, body);
};

export const updateRequestStatus = (
  id: string | number,
  status: string,
  reason: string = ""
) => {
  const finalReason = reason.trim();
  const normalizedStatus = String(status || "").trim().toUpperCase();
  const encodedId = encodeURIComponent(String(id));

  return apiUtils.post(`${BASE}/requests/${encodedId}/status/${normalizedStatus}`, null, {
    params: finalReason ? { reason: finalReason } : undefined,
  });
};

export const getRequestHistory = (params?: any) => apiUtils.get(`${BASE}/history`, params || {});

export const getWarehouseRequestHistoryByWarehouse = (warehouseId: number | string) =>
  apiUtils.get(`${BASE}/history/warehouse/${warehouseId}/all`);

export const getRequestsByWarehouseId = (query: {
  warehouseId: number | string;
  page?: number;
  size?: number;
}) =>
  apiUtils.get(`${BASE}/requests/get-by-warehouseId`, {
    warehouseId: Number(query.warehouseId),
    page: query.page ?? 1,
    size: query.size ?? 10,
  });

export const getSuppliers = (query?: { page?: number; size?: number }) =>
  apiUtils.get("/api/suppliers", {
    page: query?.page ?? 0,
    size: query?.size ?? 10,
  });

export const getSupplierProducts = (
  supplierId: string | number,
  query?: { page?: number; size?: number },
) =>
  apiUtils.get(`/api/suppliers/${encodeURIComponent(String(supplierId))}/products`, {
    page: query?.page ?? 0,
    size: query?.size ?? 10,
  });

export const createWarehouseServiceRequest = (data: {
  id?: number;
  warehouseId: string | number;
  requestType: string;
  status?: string;
  rejectReason?: string;
  handledBy?: number;
  createdDate?: string;
  updatedDate?: string;
  franchiseId?: string | number | null;
  supplierId?: string | number | null;
  quantity: number;
  itemName: string;
  totalPrice: number;
}) => {
  const body = {
    ...buildWarehouseRequestBody(data, Number(data.warehouseId)),
    franchiseId: data.franchiseId ?? null,
    supplierId:
      data.supplierId === undefined || data.supplierId === null || data.supplierId === ""
        ? 0
        : Number(data.supplierId),
  };
  const warehouseId = Number(data.warehouseId);
  if (!Number.isFinite(warehouseId) || warehouseId <= 0) {
    throw new Error("warehouseId is required to create request.");
  }
  return apiUtils.post(`${BASE}/requests/${warehouseId}`, body);
};
