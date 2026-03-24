import { http } from "../utils/axiosClient"; // Lưu ý: Chỉnh sửa lại đường dẫn import file axiosClient cho đúng với thư mục hiện tại của bạn

const SUPPLIER_URL = "/suppliers";

/* =========================
   GET ALL (pagination)
========================= */
export const getAllSuppliers = async (
    page: number = 0,
    size: number = 10,
    sort?: string
): Promise<any> => {
    const query = new URLSearchParams({
        page: String(page),
        size: String(size),
    });

    if (sort && sort.trim() !== "") {
        query.append("sort", sort);
    }

    return http(`/suppliers?${query.toString()}`);
};

export const getAllSuppliersInDashboard = async (page: number = 0, size: number = 10): Promise<any> => {
    return http(`/suppliers/all-statuses?page=${page}&size=${size}`);
};

/* =========================
   FILTER (quan trọng nhất)
========================= */
export const filterSuppliers = async (params: Record<string, any>): Promise<any> => {
    const query = new URLSearchParams();

    Object.keys(params).forEach((key) => {
        if (
            params[key] !== "" &&
            params[key] !== null &&
            params[key] !== undefined
        ) {
            query.append(key, String(params[key]));
        }
    });

    return http(`/suppliers/filter?${query.toString()}`);
};

/* =========================
   SEARCH BY KEYWORD
========================= */
export const searchSuppliersByKeyword = async (keyword: string, page: number = 0, size: number = 10): Promise<any> => {
    return http(`/suppliers/search?keyword=${encodeURIComponent(keyword)}&page=${page}&size=${size}`);
};

/* =========================
   GET BY ID
========================= */
export const getSupplierById = async (id: string | number): Promise<any> => {
    return http(`/suppliers/${id}`);
};

/* =========================
   UPDATE
========================= */
export const updateSupplier = async (id: string | number, dataBody: any, user: string): Promise<any> => {
    return http(`/suppliers/${id}`, {
        method: "PUT",
        headers: { USER: user },
        body: JSON.stringify(dataBody),
    });
};

/* =========================
   TOGGLE SUSPEND
========================= */
export const toggleSuspend = async (id: string | number, user: string): Promise<any> => {
    return http(`/suppliers/${id}/toggle-suspend`, {
        method: "PATCH",
        headers: { USER: user },
    });
};

/* =========================
   CREATE
========================= */
export const createSupplier = async (dataBody: any, user: string): Promise<any> => {
    return http(`/suppliers`, {
        method: "POST",
        headers: { USER: user },
        body: JSON.stringify(dataBody),
    });
};

/* =========================
   APPROVE, REJECT
========================= */
export const reviewSupplier = async (id: string | number, status: string, user: string, reason: string = ""): Promise<any> => {
    return http(
        `/suppliers/${id}/review?status=${status}&reason=${encodeURIComponent(reason)}`,
        {
            method: "PATCH",
            headers: { USER: user },
        }
    );
};

/* =========================
   GET PRODUCTS BY SUPPLIER ID
========================= */
export const getProductsBySupplierId = async (
    supplierId: string | number,
    params: {
        page?: number;
        size?: number;
        sort?: string;
        keyword?: string;
        productId?: string | number;
        minPrice?: number | string;
        maxPrice?: number | string;
        deliveryDateTimes?: number | string;
        isActive?: boolean | null;
    } = { page: 0, size: 10 }
): Promise<any> => {
    const query = new URLSearchParams();

    Object.keys(params).forEach((key) => {
        const value = params[key as keyof typeof params];
        if (
            value !== null &&
            value !== undefined &&
            !(typeof value === "string" && value.trim() === "")
        ) {
            query.append(key, String(value));
        }
    });

    return http(`/suppliers/${supplierId}/products?${query.toString()}`);
};

/* =========================
   SEARCH SUPPLIER PRODUCTS
========================= */
export const searchSupplierProducts = async (params: {
    productId?: string;
    supplierId?: string | number;
    minPrice?: string | number;
    maxPrice?: string | number;
    deliveryDateTimes?: string | number;
    isActive?: boolean;
    createFrom?: string;
    createTo?: string;
    updateFrom?: string;
    updateTo?: string;
    page?: number;
    size?: number;
    sortBy?: string;
    sortDir?: "asc" | "desc";
}): Promise<any> => {
    const query = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
        if (
            value !== null &&
            value !== undefined &&
            !(typeof value === "string" && value.trim() === "")
        ) {
            query.append(key, String(value));
        }
    });

    return http(`/suppliers/products/search?${query.toString()}`);
};

/* =========================
   COMPARE SUPPLIERS BY PRODUCT
========================= */
export const compareSuppliers = async (productId: string | number): Promise<any> => {
    return http(`/suppliers/products/${productId}/compare`);
};

/* =========================
   UPDATE SUPPLIER PRODUCT
========================= */
export const updateSupplierProduct = async (supplierId: string | number, productId: string | number, dataBody: any): Promise<any> => {
    return http(`/suppliers/${supplierId}/products/${productId}`, {
        method: "PATCH",
        headers: { USER: "admin_user" },
        body: JSON.stringify(dataBody),
    });
};

/* =========================
   GET APPROVED SUPPLIERS
========================= */
export const getApprovedSuppliers = async (page: number = 0, size: number = 10): Promise<any> => {
    return http(`/suppliers/approved?page=${page}&size=${size}`);
};

/* =========================
   GET SUPPLIER AUDIT LOGS
========================= */
export const getSupplierAuditLogs = async (supplierId: string | number, page: number = 0, size: number = 10): Promise<any> => {
    return http(`/suppliers/${supplierId}/audit-logs?page=${page}&size=${size}`);
};

/* =========================
   DELETE SUPPLIER
========================= */
export const deleteSupplier = async (id: string | number, userName: string = "admin_user"): Promise<any> => {
    return http(`/suppliers/${id}`, {
        method: "DELETE",
        headers: { USER: userName },
    });
};

/* =========================
   CREATE SUPPLIER PRODUCT
========================= */
export const createSupplierProduct = async (
    supplierId: string | number,
    dataBody: {
        productId: string;
        price: number;
        deliveryDateTimes: number;
    },
    user: string
): Promise<any> => {
    return http(`/suppliers/${supplierId}/products`, {
        method: "POST",
        headers: { USER: user },
        body: JSON.stringify({
            productId: dataBody.productId,
            price: dataBody.price,
            deliveryDateTimes: dataBody.deliveryDateTimes,
        }),
    });
};

export const updateSupplierProductQuotation = async (
    supplierId: string | number,
    dataBody: {
        name: string;
        unit: string;
        description: string;
        pricePerUnit: number;
        productId: string;
        minOrderQuantity: number;
        leadTimeDays: number;
    }
): Promise<unknown> => {
    return http(`${SUPPLIER_URL}/${supplierId}/products`, {
        method: "PUT",
        body: JSON.stringify(dataBody),
    });
};

/* =========================
   GET DASHBOARD SUMMARY
========================= */
export const getDashboardSummary = async (): Promise<any> => {
    return http(`/suppliers/dashboard-summary`);
};
