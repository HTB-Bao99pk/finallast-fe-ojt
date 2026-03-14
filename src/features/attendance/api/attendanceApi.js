const MANAGER_ID = 'admin_01';

export async function fetchAttendanceByShift(shiftId) {
  const res = await fetch(`/api/shifts/${shiftId}/attendance`, {
    headers: { 'Content-Type': 'application/json', 'X-User-Id': MANAGER_ID, USER: MANAGER_ID },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
  return data.result ?? data;
}

export async function bulkMarkAttendance(shiftId, attendances) {
  const res = await fetch(`/api/shifts/${shiftId}/attendance/bulk`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-User-Id': MANAGER_ID, USER: MANAGER_ID },
    body: JSON.stringify({ attendances }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
  return data.result ?? data;
}

export async function getAttendanceReport(month, year) {
  const q = new URLSearchParams();
  if (month) q.append('month', parseInt(month, 10));
  if (year)  q.append('year',  parseInt(year,  10));
  const res = await fetch(`/api/attendance-reports?${q.toString()}`, {
    headers: { 'Content-Type': 'application/json', 'X-User-Id': MANAGER_ID, USER: MANAGER_ID },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
  return data.result ?? data;
}

export async function getStaffAttendanceHistory(staffId, month, year, date) {
  const q = new URLSearchParams();
  if (month) q.append('month',     parseInt(month, 10));
  if (year)  q.append('year',      parseInt(year,  10));
  if (date)  q.append('exactDate', date);
  const res = await fetch(`/api/attendance-reports/staff/${staffId}?${q.toString()}`, {
    headers: { 'Content-Type': 'application/json', 'X-User-Id': MANAGER_ID, USER: MANAGER_ID },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
  return data.result ?? data;
}
