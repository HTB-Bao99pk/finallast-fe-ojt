const BASE_URL = "https://supplier-service-7qc3.onrender.com";

/* =========================
   GET ALL (pagination)
========================= */
export const getAllSuppliers = async (page: number = 0, size: number = 10): Promise<any> => {
    const res = await fetch(
        `${BASE_URL}/suppliers?page=${page}&size=${size}`
    );

    if (!res.ok) throw new Error("Unable to fetch supplier list.");

    const data = await res.json();
    return data.result;
};

export const getAllSuppliersInDashboard = async (page: number = 0, size: number = 10): Promise<any> => {
    const res = await fetch(
        `${BASE_URL}/suppliers/all-statuses?page=${page}&size=${size}`
    );

    if (!res.ok) throw new Error("Unable to fetch supplier list.");

    const data = await res.json();
    return data.result;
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

    const res = await fetch(
        `${BASE_URL}/suppliers/filter?${query.toString()}`
    );

    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Filter failed.");
    }

    const data = await res.json();
    return data.result;
};

/* =========================
   SEARCH BY KEYWORD
========================= */
export const searchSuppliersByKeyword = async (keyword: string, page: number = 0, size: number = 10): Promise<any> => {
    const res = await fetch(
        `${BASE_URL}/suppliers/search?keyword=${encodeURIComponent(keyword)}&page=${page}&size=${size}`
    );

    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Search failed.");
    }

    const data = await res.json();
    return data.result;
};

/* =========================
   GET BY ID
========================= */
export const getSupplierById = async (id: string | number): Promise<any> => {
    const res = await fetch(`${BASE_URL}/suppliers/${id}`);

    if (!res.ok) throw new Error("Unable to fetch supplier details.");

    const data = await res.json();
    return data.result;
};

/* =========================
   UPDATE
========================= */
export const updateSupplier = async (id: string | number, dataBody: any, user: string): Promise<any> => {
    const res = await fetch(`${BASE_URL}/suppliers/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            USER: user,
        },
        body: JSON.stringify(dataBody),
    });

    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Update failed.");
    }

    const data = await res.json();
    return data.result;
};

/* =========================
   TOGGLE SUSPEND
========================= */
export const toggleSuspend = async (id: string | number, user: string): Promise<any> => {
    const res = await fetch(
        `${BASE_URL}/suppliers/${id}/toggle-suspend`,
        {
            method: "PATCH",
            headers: { USER: user },
        }
    );

    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Operation failed.");
    }

    const data = await res.json();
    return data.result;
};

/* =========================
   CREATE
========================= */
export const createSupplier = async (dataBody: any, user: string): Promise<any> => {
    const res = await fetch(`${BASE_URL}/suppliers`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            USER: user,
        },
        body: JSON.stringify(dataBody),
    });

    const data = await res.json();

    if (!res.ok) {
        const error: any = new Error(data.message || "Create failed");
        error.errors = data.result; 
        throw error;
    }

    return data.result;
};

/* =========================
   APPROVE, REJECT
========================= */
export const reviewSupplier = async (id: string | number, status: string, user: string, reason: string = ""): Promise<any> => {
    const res = await fetch(
        `${BASE_URL}/suppliers/${id}/review?status=${status}&reason=${encodeURIComponent(reason)}`,
        {
            method: "PATCH",
            headers: { USER: user },
        }
    );

    if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Review failed.");
    }

    const data = await res.json();
    return data.result;
};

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

    const res = await fetch(`${BASE_URL}/suppliers/${supplierId}/products?${query.toString()}`);

    if (!res.ok) throw new Error("Unable to fetch supplier products.");

    const data = await res.json();
    return data.result; 
};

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

    const res = await fetch(`${BASE_URL}/suppliers/products/search?${query.toString()}`);

    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Unable to search supplier products.");
    }

    const data = await res.json();
    return data.result;
};

/* =========================
   COMPARE SUPPLIERS BY PRODUCT
========================= */
export const compareSuppliers = async (productId: string | number): Promise<any> => {
    const res = await fetch(`${BASE_URL}/suppliers/products/${productId}/compare`);

    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Unable to fetch comparison data.");
    }

    const data = await res.json();
    return data.result;
};

/* =========================
   UPDATE SUPPLIER PRODUCT
========================= */
export const updateSupplierProduct = async (supplierId: string | number, productId: string | number, dataBody: any): Promise<any> => {
    const res = await fetch(`${BASE_URL}/suppliers/${supplierId}/products/${productId}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
            USER: "admin_user",
        },
        body: JSON.stringify(dataBody),
    });

    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Update product failed.");
    }

    const data = await res.json();
    return data.result;
};

/* =========================
   GET APPROVED SUPPLIERS
========================= */
export const getApprovedSuppliers = async (page: number = 0, size: number = 10): Promise<any> => {
    const res = await fetch(`${BASE_URL}/suppliers/approved?page=${page}&size=${size}`);

    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Unable to fetch approved suppliers.");
    }

    const data = await res.json();
    return data.result; 
};

export const getSupplierAuditLogs = async (supplierId: string | number, page: number = 0, size: number = 10): Promise<any> => {
    const res = await fetch(`${BASE_URL}/suppliers/${supplierId}/audit-logs?page=${page}&size=${size}`);
    if (!res.ok) throw new Error("Unable to fetch audit logs.");
    const data = await res.json();
    return data.result;
};

export const deleteSupplier = async (id: string | number, userName: string = "admin_user"): Promise<any> => {
  const res = await fetch(`${BASE_URL}/suppliers/${id}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      "USER": userName,
    },
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || "Không thể xóa nhà cung cấp");
  }
  return res.json();
};

export const createSupplierProduct = async (
    supplierId: string | number,
    dataBody: {
        productId: string;
        price: number;
        deliveryDateTimes: number;
    },
    user: string
): Promise<any> => {
    const res = await fetch(`${BASE_URL}/suppliers/${supplierId}/products`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            USER: user,
        },
        body: JSON.stringify({
            productId: dataBody.productId,
            price: dataBody.price,
            deliveryDateTimes: dataBody.deliveryDateTimes,
        }),
    });

    const data = await res.json();

    if (!res.ok) {
        const error: any = new Error(data.message || "Create failed");
        error.errors = data.result; 
        throw error;
    }

    return data.result;
};

/* =========================
   GET DASHBOARD SUMMARY
========================= */
export const getDashboardSummary = async (): Promise<any> => {
  const res = await fetch(`${BASE_URL}/suppliers/dashboard-summary`);

  if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || "Unable to fetch dashboard summary.");
  }

  const data = await res.json();
  return data.result; 
};
