import { http } from '../utils/axiosClient';

export async function getShiftsByDate(date: string) {
  return http(`/shifts?date=${date}`);
}

export async function getShiftById(id: string) {
  return http(`/shifts/${id}`);
}

export async function createShift(payload: Record<string, unknown>) {
  return http('/shifts', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateShift(id: string, payload: Record<string, unknown>) {
  return http(`/shifts/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteShift(id: string) {
  return http(`/shifts/${id}`, { method: 'DELETE' });
}

export async function fetchStaffByShift(shiftId: string) {
  return http(`/shifts/${shiftId}/staff`);
}

export async function assignStaffToShift(
  shiftId: string,
  staffPayload: unknown
) {
  return http(`/shifts/${shiftId}/assign`, {
    method: 'POST',
    body: JSON.stringify(staffPayload),
  });
}

export async function getShiftDashboardOverview(date: string) {
  return http(`/attendance-reports/dashboard?date=${date}`);
}
