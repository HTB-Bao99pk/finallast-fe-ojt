export async function getProducts(params = {}) {
  const q = new URLSearchParams();
  Object.keys(params).forEach((k) => { if (params[k] !== '' && params[k] != null) q.append(k, params[k]); });
  const res = await fetch(`/api/suppliers/products/search?${q.toString()}`);
  if (!res.ok) { const err = await res.json().catch(() => ({})); throw new Error(err.message || 'Unable to fetch products.'); }
  return (await res.json()).result;
}

export async function getProductById(id) {
  const res = await fetch(`/api/suppliers/products/search?productId=${id}`);
  if (!res.ok) throw new Error('Unable to fetch product.');
  const data = await res.json();
  return data.result?.content?.length > 0 ? data.result.content[0] : null;
}

export async function toggleProductStatus(supplierId, productId, body = {}) {
  const res = await fetch(`/api/suppliers/${supplierId}/products/${productId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) { const err = await res.json().catch(() => ({})); throw new Error(err.message || 'Unable to update status.'); }
  return (await res.json()).result;
}

export async function updateProduct(supplierId, productId, updateData) {
  const res = await fetch(`/api/suppliers/${supplierId}/products/${productId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updateData),
  });
  if (!res.ok) { const err = await res.json().catch(() => ({})); throw new Error(err.message || 'Không thể cập nhật sản phẩm.'); }
  return (await res.json()).result;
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
