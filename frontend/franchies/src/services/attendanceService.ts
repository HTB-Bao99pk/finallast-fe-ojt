import { http } from '../utils/axiosClient';

export async function getAttendanceReport(params: {
  month?: number;
  year?: number;
  branchId?: string;
}) {
  const q = new URLSearchParams();
  if (params.month) q.append('month', String(params.month));
  if (params.year) q.append('year', String(params.year));
  if (params.branchId) q.append('branchId', params.branchId);
  return http(`/shift-service/attendance-reports?${q.toString()}`);
}

export async function getStaffAttendanceHistory(
  staffId: string,
  month?: number,
  year?: number,
  exactDate?: string,
  branchId?: string
) {
  const q = new URLSearchParams();
  if (month) q.append('month', String(month));
  if (year) q.append('year', String(year));
  if (exactDate) q.append('exactDate', exactDate);
  if (branchId) q.append('branchId', branchId);
  return http(`/shift-service/attendance-reports/staff/${staffId}?${q.toString()}`);
}

export async function fetchAttendanceByShift(shiftId: string) {
  return http(`/shift-service/shifts/${shiftId}/attendance`);
}

export async function bulkMarkAttendance(
  shiftId: string,
  attendanceList: Record<string, unknown>[]
) {
  return http(`/shift-service/shifts/${shiftId}/attendance/bulk`, {
    method: 'POST',
    body: JSON.stringify({ attendances: attendanceList }),
  });
}

export async function getDashboardOverview(date: string, branchId?: string) {
  const q = new URLSearchParams();
  if (date) q.append('date', date);
  if (branchId) q.append('branchId', branchId);
  return http(`/shift-service/attendance-reports/dashboard?${q.toString()}`);
}
