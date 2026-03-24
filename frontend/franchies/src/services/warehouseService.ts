import { apiUtils } from "@/api/axios";

const BASE = "/api/warehouse-service";

/**
 * ==========================================
 * WAREHOUSE APIS
 * ==========================================
 */
export const getWarehouses = () => 
  apiUtils.get(`${BASE}/warehouses/get-all`);

export const createWarehouse = (data: any) => {
  const body = { 
    name:       data.name, 
    address:    data.address, 
    status:     data.status || "ACTIVE", 
    LocationId: Number(data.locationId) 
  };
  return apiUtils.post(`${BASE}/warehouses/add`, body);
};

export const updateWarehouse = (id: number, data: any) => {
  const body = { 
    name:       data.name, 
    address:    data.address, 
    status:     data.status, 
    locationId: Number(data.locationId) 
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

export const createItem = (data: any) => 
  apiUtils.post(`${BASE}/items/add`, data);

export const updateItem = (id: number, data: any) => 
  apiUtils.put(`${BASE}/items/update?id=${id}`, data);

export const deleteItem = (itemId: number) => 
  apiUtils.delete(`${BASE}/items/${itemId}`);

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
 * FIX: Khớp với @GetMapping("/warehouse/{warehouseId}")
 */
export const getCategories = (warehouseId?: number) => {
  if (warehouseId) {
    return apiUtils.get(`${BASE}/categories/warehouse/${warehouseId}`);
  }
  return apiUtils.get(`${BASE}/categories`);
};

export const createCategory = (data: any) => 
  apiUtils.post(`${BASE}/categories`, data);

export const updateCategory = (id: number, data: any) => {
  return apiUtils.put(`${BASE}/categories/${id}`, data);
};

export const deleteCategory = (id: number) => 
  apiUtils.delete(`${BASE}/categories/${id}`);

/**
 * ==========================================
 * LOCATION & REQUEST APIS
 * ==========================================
 */
export const getLocations = () => 
  apiUtils.get(`${BASE}/locations/get-all`);

export const createLocation = (data: any) => 
  apiUtils.post(`${BASE}/locations`, data);

export const updateLocation = (id: number, data: any) => 
  apiUtils.put(`${BASE}/locations/update/${id}`, data);

export const deleteLocation = (id: number) => 
  apiUtils.delete(`${BASE}/locations/${id}`);

// --- SỬA TẠI ĐÂY: Thêm warehouseId vào query ---
export const getRequests = (query: any = {}) => {
  return apiUtils.get(`${BASE}/requests`, { 
    params: { 
      page: query.page || 1, 
      size: query.size || 1000,
      type: query.type || undefined,
      status: query.status || undefined,
      // Backend Controller chưa nhận cái này, nhưng cứ để đây để giữ đúng cấu trúc
      warehouseId: query.warehouseId || undefined 
    } 
  });
};

// --- SỬA TẠI ĐÂY: Gửi thêm thông tin cần thiết ---
export const createRequest = (data: any) => {
  const body = {
    requestType: data.requestType,
    itemName: data.itemName,
    quantity: Number(data.quantity),
    status: data.status || "PENDING",
    franchiseId: data.franchiseId ? Number(data.franchiseId) : null,
    supplierId: data.supplierId ? Number(data.supplierId) : null,
    warehouseId: data.warehouseId ? Number(data.warehouseId) : null,
    categoryId: data.categoryId ? Number(data.categoryId) : null,
    rejectReason: null,
    handledBy: null
  };
  return apiUtils.post(`${BASE}/requests`, body);
};

export const updateRequestStatus = (
  id: string | number,
  status: string,
  reason: string = ""
) => {
  const finalReason = reason.trim() !== "" 
    ? reason 
    : (status === "ACCEPTED" ? "Approved" : "Rejected");

  return apiUtils.post(
    `${BASE}/requests/${id}/status/${status}`,
    null, // Body để null theo yêu cầu BE
    { params: { reason: finalReason } } // Truyền reason vào query string
  );
};

export const getRequestHistory = (params?: any) => 
  apiUtils.get(`${BASE}/history`, { params });