import { http } from '../../../utils/axiosClient';

export async function fetchAttendanceByShift(shiftId) {
  return http(`/shifts/${shiftId}/attendance`);
}

export async function bulkMarkAttendance(shiftId, attendances) {
  return http(`/shifts/${shiftId}/attendance/bulk`, {
    method: 'POST',
    body: JSON.stringify({ attendances }),
  });
}

export async function getAttendanceReport(month, year) {
  const q = new URLSearchParams();
  if (month) q.append('month', parseInt(month, 10));
  if (year)  q.append('year',  parseInt(year,  10));
  return http(`/attendance-reports?${q.toString()}`);
}

export async function getStaffAttendanceHistory(staffId, month, year, date) {
  const q = new URLSearchParams();
  if (month) q.append('month',     parseInt(month, 10));
  if (year)  q.append('year',      parseInt(year,  10));
  if (date)  q.append('exactDate', date);
  return http(`/attendance-reports/staff/${staffId}?${q.toString()}`);
}
