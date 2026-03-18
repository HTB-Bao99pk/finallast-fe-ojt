export async function getAllSuppliers(page = 0, size = 10) {
  const res = await fetch(`/api/suppliers?page=${page}&size=${size}`);
  if (!res.ok) throw new Error('Unable to fetch supplier list.');
  return (await res.json()).result;
}

export async function getAllSuppliersInDashboard(page = 0, size = 10) {
  const res = await fetch(`/api/suppliers/all-statuses?page=${page}&size=${size}`);
  if (!res.ok) throw new Error('Unable to fetch supplier list.');
  return (await res.json()).result;
}

export async function filterSuppliers(params) {
  const q = new URLSearchParams();
  Object.keys(params).forEach((k) => { if (params[k] !== '' && params[k] != null) q.append(k, params[k]); });
  const res = await fetch(`/api/suppliers/filter?${q.toString()}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Filter failed.');
  return data.result;
}

export async function searchSuppliersByKeyword(keyword, page = 0, size = 10) {
  const res = await fetch(`/api/suppliers/search?keyword=${encodeURIComponent(keyword)}&page=${page}&size=${size}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Search failed.');
  return data.result;
}

export async function getSupplierById(id) {
  const res = await fetch(`/api/suppliers/${id}`);
  if (!res.ok) throw new Error('Unable to fetch supplier details.');
  return (await res.json()).result;
}

export async function updateSupplier(id, dataBody, user) {
  const res = await fetch(`/api/suppliers/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', USER: user },
    body: JSON.stringify(dataBody),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Update failed.');
  return data.result;
}

export async function toggleSuspend(id, user) {
  const res = await fetch(`/api/suppliers/${id}/toggle-suspend`, {
    method: 'PATCH',
    headers: { USER: user },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Operation failed.');
  return data.result;
}

export async function createSupplier(dataBody, user) {
  const res = await fetch('/api/suppliers', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', USER: user },
    body: JSON.stringify(dataBody),
  });
  const data = await res.json();
  if (!res.ok) {
    const error = new Error(data.message || 'Create failed');
    error.errors = data.result;
    throw error;
  }
  return data.result;
}

export async function reviewSupplier(id, status, user, reason = '') {
  const res = await fetch(
    `/api/suppliers/${id}/review?status=${status}&reason=${encodeURIComponent(reason)}`,
    { method: 'PATCH', headers: { USER: user } }
  );
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Review failed.');
  return data.result;
}

export async function getProductsBySupplierId(supplierId, params = { page: 0, size: 10 }) {
  const q = new URLSearchParams();
  Object.keys(params).forEach((k) => { if (params[k] !== '' && params[k] != null) q.append(k, params[k]); });
  const res = await fetch(`/api/suppliers/${supplierId}/products?${q.toString()}`);
  if (!res.ok) throw new Error('Unable to fetch supplier products.');
  return (await res.json()).result;
}

export async function compareSuppliers(productId) {
  const res = await fetch(`/api/suppliers/products/${productId}/compare`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Unable to fetch comparison data.');
  return data.result;
}

export async function updateSupplierProduct(supplierId, productId, dataBody) {
  const res = await fetch(`/api/suppliers/${supplierId}/products/${productId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', USER: 'admin_user' },
    body: JSON.stringify(dataBody),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Update product failed.');
  return data.result;
}

export async function getApprovedSuppliers(page = 0, size = 10) {
  const res = await fetch(`/api/suppliers/approved?page=${page}&size=${size}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Unable to fetch approved suppliers.');
  return data.result;
}

export async function getSupplierAuditLogs(supplierId, page = 0, size = 10) {
  const res = await fetch(`/api/suppliers/${supplierId}/audit-logs?page=${page}&size=${size}`);
  if (!res.ok) throw new Error('Unable to fetch audit logs.');
  return (await res.json()).result;
}

export async function deleteSupplier(id, userName = 'admin_user') {
  const res = await fetch(`/api/suppliers/${id}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json', USER: userName },
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || 'Không thể xóa nhà cung cấp');
  }
  return res.json();
}
