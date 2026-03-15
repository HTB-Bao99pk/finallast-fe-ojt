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
