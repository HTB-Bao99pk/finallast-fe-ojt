const BRANCH_ID = 'BR-001';

export async function getAllStaffs(page = 0, size = 10) {
  const res = await fetch(`/api/staffs?page=${page}&size=${size}&branchId=${BRANCH_ID}`, {
    headers: { 'Content-Type': 'application/json' },
  });
  const data = await res.json();
  if (!res.ok) throw data;
  return data.result ?? data;
}

export async function getStaffById(id) {
  const res = await fetch(`/api/staffs/${id}`, { headers: { 'Content-Type': 'application/json' } });
  const data = await res.json();
  if (!res.ok) throw data;
  return data.result ?? data;
}

export async function createStaff(payload) {
  const res = await fetch('/api/staffs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...payload, branchId: BRANCH_ID }),
  });
  const data = await res.json();
  if (!res.ok) throw data;
  return data.result ?? data;
}

export async function updateStaff(id, payload) {
  const res = await fetch(`/api/staffs/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...payload, branchId: BRANCH_ID }),
  });
  const data = await res.json();
  if (!res.ok) throw data;
  return data.result ?? data;
}

export async function updateStaffStatus(id, status) {
  const res = await fetch(`/api/staffs/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  const data = await res.json();
  if (!res.ok) throw data;
  return data.result ?? data;
}

export async function getSchedulesByStaff(staffId) {
  const res = await fetch(`/api/api/staff/${staffId}/schedules`, {
    headers: { 'Content-Type': 'application/json' },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
  return data.result ?? data;
}
