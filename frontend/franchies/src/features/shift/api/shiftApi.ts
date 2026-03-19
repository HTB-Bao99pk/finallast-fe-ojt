import { apiUtils } from '../../../api/axios';

const DEFAULT_BRANCH_ID = 'BR-001';
const SHIFT_BASE_CANDIDATES = ['/api/shifts', '/api/shift-service/shifts'];

type Shift = Record<string, unknown>;
type ApiResponse<T> = {
  data?: T;
  result?: T;
} & Record<string, unknown>;

function getBranchId(): string {
  try {
    const raw = globalThis.localStorage?.getItem('auth_user');
    if (!raw) return DEFAULT_BRANCH_ID;

    const user = JSON.parse(raw) as {
      branchId?: string;
      raw?: {
        branchId?: string;
        user?: {
          branchId?: string;
        };
      };
    };

    return (
      user.branchId ||
      user.raw?.branchId ||
      user.raw?.user?.branchId ||
      DEFAULT_BRANCH_ID
    );
  } catch {
    return DEFAULT_BRANCH_ID;
  }
}

function handleResponse<T>(res: ApiResponse<T> | undefined): T {
  return (res?.result ?? res?.data ?? res) as T;
}

function normalizeError(error: unknown): never {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const err = error as {
      response?: {
        data?: unknown;
      };
    };

    throw err.response?.data ?? error;
  }

  throw error;
}

function getStatusCode(error: unknown): number | undefined {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const err = error as {
      response?: {
        status?: number;
      };
    };
    return err.response?.status;
  }
  return undefined;
}

async function requestWithShiftBase<T>(
  requestFn: (base: string) => Promise<T>
): Promise<T> {
  let lastError: unknown;

  for (const base of SHIFT_BASE_CANDIDATES) {
    try {
      return await requestFn(base);
    } catch (error: unknown) {
      if (getStatusCode(error) === 404) {
        lastError = error;
        continue;
      }

      throw error;
    }
  }

  throw lastError ?? new Error('Shift endpoint not found');
}

export async function getShiftsByDate(date: string): Promise<unknown> {
  try {
    const res = await requestWithShiftBase((base) =>
      apiUtils.get<ApiResponse<unknown>>(base, { date })
    );
    return handleResponse<unknown>(res.data);
  } catch (error: unknown) {
    normalizeError(error);
  }
}

export async function getShiftById(id: string): Promise<Shift> {
  try {
    const res = await requestWithShiftBase((base) =>
      apiUtils.get<ApiResponse<Shift>>(`${base}/${encodeURIComponent(id)}`)
    );
    return handleResponse<Shift>(res.data);
  } catch (error: unknown) {
    normalizeError(error);
  }
}

export async function createShift(
  dataBody: Record<string, unknown>
): Promise<unknown> {
  const body = {
    ...dataBody,
    branchId: (dataBody.branchId as string | undefined) || getBranchId(),
  };

  try {
    const res = await requestWithShiftBase((base) =>
      apiUtils.post<ApiResponse<unknown>>(base, body)
    );
    return handleResponse<unknown>(res.data);
  } catch (error: unknown) {
    normalizeError(error);
  }
}

export async function updateShift(
  id: string,
  dataBody: Record<string, unknown>
): Promise<unknown> {
  const body = {
    ...dataBody,
    branchId: (dataBody.branchId as string | undefined) || getBranchId(),
  };

  try {
    const res = await requestWithShiftBase((base) =>
      apiUtils.put<ApiResponse<unknown>>(`${base}/${encodeURIComponent(id)}`, body)
    );
    return handleResponse<unknown>(res.data);
  } catch (error: unknown) {
    normalizeError(error);
  }
}

export async function deleteShift(id: string): Promise<boolean> {
  try {
    await requestWithShiftBase((base) =>
      apiUtils.delete<ApiResponse<unknown>>(`${base}/${encodeURIComponent(id)}`)
    );
    return true;
  } catch (error: unknown) {
    normalizeError(error);
  }
}

export async function fetchStaffByShift(shiftId: string): Promise<unknown> {
  try {
    const res = await requestWithShiftBase((base) =>
      apiUtils.get<ApiResponse<unknown>>(`${base}/${encodeURIComponent(shiftId)}/staff`)
    );
    return handleResponse<unknown>(res.data);
  } catch (error: unknown) {
    normalizeError(error);
  }
}

export async function assignStaffToShift(
  shiftId: string,
  staffId: string
): Promise<unknown> {
  try {
    const res = await requestWithShiftBase((base) =>
      apiUtils.post<ApiResponse<unknown>>(
        `${base}/${encodeURIComponent(shiftId)}/assign`,
        { staffId }
      )
    );
    return handleResponse<unknown>(res.data);
  } catch (error: unknown) {
    normalizeError(error);
  }
}

export async function getDashboardOverview(date: string): Promise<unknown> {
  try {
    const res = await apiUtils.get<ApiResponse<unknown>>(
      '/api/attendance-reports/dashboard',
      { date }
    );
    return handleResponse<unknown>(res.data);
  } catch (error: unknown) {
    normalizeError(error);
  }
}
