import api from "@/api/axios";

const unwrapResult = (payload: any) => {
  if (!payload) {
    throw new Error("Unable to fetch products.");
  }
  return payload?.result ?? payload;
};

const normalizeArray = (payload: any) => {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.content)) return payload.content;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.result)) return payload.result;
  if (Array.isArray(payload?.records)) return payload.records;
  return [];
};

const getPaginationMeta = (payload: any) => {
  const meta = payload?.meta ?? payload?.pagination ?? payload?.pageResponse ?? payload;
  if (!meta) return null;
  const totalPages =
    Number(meta.totalPages ?? meta.totalPage ?? meta.total ?? meta.pageCount) || null;
  const currentPage =
    Number(meta.currentPage ?? meta.page ?? meta.pageNumber) || null;
  const totalElements =
    Number(meta.totalElements ?? meta.totalItems ?? meta.count) || null;
  return { totalPages, currentPage, totalElements };
};

const makeUrl = (params: Record<string, any> = {}) => {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === null || value === undefined || value === "") return;
    q.append(key, String(value));
  });
  const query = q.toString();
  return `/api/suppliers/products/search${query ? `?${query}` : ""}`;
};

export async function getProducts(params = {}) {
  const response = await api.get("/api/suppliers/products/search", {
    params,
  });
  return unwrapResult(response.data);
}

export async function getAllProducts(params = {}) {
  const allProducts = [];
  const pageSize = Number(params.size ?? params.limit ?? 50);
  let page = Number(params.page ?? 1);
  const loopParams = { ...params };

  while (true) {
    const payload = await getProducts({
      ...loopParams,
      page,
      size: pageSize,
    });

    const currentItems = normalizeArray(payload);
    if (!currentItems.length) break;
    allProducts.push(...currentItems);

    const pagination = getPaginationMeta(payload);
    if (pagination) {
      if (pagination.totalPages && page >= pagination.totalPages) break;
      if (pagination.totalElements && allProducts.length >= pagination.totalElements) break;
    }

    if (currentItems.length < pageSize) break;
    page += 1;
  }

  return allProducts;
}

export async function getProductById(id) {
  const payload = await getProducts({ productId: id });
  const items = normalizeArray(payload);
  return items[0] ?? null;
}

export async function toggleProductStatus(
  supplierId: string,
  productId: string,
  body: Record<string, unknown> = {}
) {
  const response = await api.patch(
    `/api/suppliers/${supplierId}/products/${productId}`,
    body
  );
  return response.data?.result ?? response.data;
}

export async function updateProduct(
  supplierId: string,
  productId: string,
  updateData: Record<string, unknown>
) {
  const response = await api.patch(
    `/api/suppliers/${supplierId}/products/${productId}`,
    updateData
  );
  return response.data?.result ?? response.data;
}

export async function createProduct(productData: any) {
  const res = await fetch(`/api/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(productData),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || err.message || 'Không thể tạo sản phẩm.');
  }
  return (await res.json()).result || (await res.json());
}

export async function getCategories() {
  const res = await fetch(`/api/categories`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Không thể lấy danh sách danh mục.');
  }
  const data = await res.json();
  return data.result || data;
}

export async function getAllCategories(params = {}) {
  const q = new URLSearchParams();
  Object.keys(params).forEach((k) => { if (params[k] !== '' && params[k] != null) q.append(k, params[k]); });
  const url = q.toString() ? `/api/categories?${q.toString()}` : '/api/categories';
  const res = await fetch(url);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Không thể lấy danh sách danh mục.');
  }
  const data = await res.json();
  return Array.isArray(data) ? data : (data.result || data);
}
