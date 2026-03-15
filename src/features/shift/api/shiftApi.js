const BRANCH_ID  = 'BR-001';
const MANAGER_ID = 'admin_01';

export async function getShiftsByDate(date) {
  const res = await fetch(`/api/shifts?date=${date}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to fetch shifts');
  return data.result;
}

export async function getShiftById(id) {
  const res = await fetch(`/api/shifts/${id}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to fetch shift details');
  return data.result;
}

export async function createShift(dataBody, user = MANAGER_ID) {
  const res = await fetch('/api/shifts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', USER: user },
    body: JSON.stringify({ ...dataBody, branchId: BRANCH_ID }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to create shift');
  return data.result;
}

export async function updateShift(id, dataBody, user = MANAGER_ID) {
  const res = await fetch(`/api/shifts/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', USER: user },
    body: JSON.stringify({ ...dataBody, branchId: BRANCH_ID }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to update shift');
  return data.result;
}

export async function deleteShift(id) {
  const res = await fetch(`/api/shifts/${id}`, { method: 'DELETE' });
  if (!res.ok) { const data = await res.json(); throw new Error(data.message || 'Failed to delete shift'); }
  return true;
}

export async function fetchStaffByShift(shiftId) {
  const res = await fetch(`/api/shifts/${shiftId}/staff`, {
    headers: { 'Content-Type': 'application/json', 'X-User-Id': MANAGER_ID, USER: MANAGER_ID },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
  return data.result ?? data;
}

export async function assignStaffToShift(shiftId, staffId) {
  const res = await fetch(`/api/shifts/${shiftId}/assign`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-User-Id': MANAGER_ID, USER: MANAGER_ID },
    body: JSON.stringify({ staffId }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
  return data.result ?? data;
}

export async function getDashboardOverview(date) {
  const res = await fetch(`/api/attendance-reports/dashboard?date=${date}`, {
    headers: { 'Content-Type': 'application/json', 'X-User-Id': MANAGER_ID, USER: MANAGER_ID },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
  return data.result ?? data;
}
