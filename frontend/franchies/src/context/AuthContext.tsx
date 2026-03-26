/* eslint-disable react-refresh/only-export-components */
import React, { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { http } from '../api/axios';
import { CUSTOMER_ENGAGEMENT_REGISTER_URL } from '../constants/apiEndPoints';
import { decodeJwtPayload, getRoleFromToken, parseLoginResponse } from '../utils/authHelpers';
import { logout as logoutAPI } from '../services/authService';

type AuthUser = {
  id?: string | number | null;
  supplierId?: string | number | null;
  supplierStatus?: string | null;
  staffId?: string | number | null;
  username?: string;
  role?: string;
  franchiseId?: string | null; // <-- ĐÃ THÊM FRANCHISE ID
  raw?: Record<string, unknown>;
};

type SupplierAccountLookup = {
  id?: string;
  accountId?: string;
  name?: string;
  status?: string;
};

type AuthContextType = {
  user: AuthUser | null;
  currentUser: AuthUser | null;
  role: string;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<AuthUser | null>;
  logout: () => void;
};

const AuthContext = React.createContext<AuthContextType | null>(null);
const CUSTOMER_SYNC_KEY_PREFIX = 'customer_engagement_synced:';

const toRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' ? (value as Record<string, unknown>) : {};

const pickString = (...values: unknown[]): string => {
  for (const value of values) {
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }
  return '';
};

const pickBoolean = (...values: unknown[]): boolean | null => {
  for (const value of values) {
    if (typeof value === 'boolean') {
      return value;
    }
    if (typeof value === 'string') {
      const normalized = value.trim().toLowerCase();
      if (normalized === 'true') return true;
      if (normalized === 'false') return false;
    }
  }
  return null;
};

const normalizeRoleName = (role: unknown): string =>
  String(role || '')
    .toUpperCase()
    .replace(/^ROLE_/, '');

const BLOCKED_SUPPLIER_STATUSES = new Set([
  'REJECTED',
  'SUSPENDED',
  'DELETED',
  'INACTIVE',
]);

const loadSupplierAccountProfile = async (accessToken: string | null): Promise<SupplierAccountLookup> => {
  const claims = decodeJwtPayload(accessToken);
  const userId = pickString(claims?.userId);

  if (!userId) {
    throw new Error('Không thể xác định tài khoản supplier từ token đăng nhập.');
  }

  const response = await http.get(`/api/suppliers/account/${encodeURIComponent(userId)}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'X-Skip-Auth': 'true',
      'X-Skip-401-Redirect': 'true',
    },
  });

  const payload =
    (response && typeof response === 'object' && 'data' in response
      ? (response as { data?: unknown }).data
      : response) ?? {};

  const payloadRecord = toRecord(payload);
  const supplier = (
    payloadRecord.result ??
    payloadRecord.data ??
    payload
  ) as SupplierAccountLookup;

  const accountId = pickString(supplier?.accountId);
  const status = normalizeRoleName(supplier?.status);

  if (!accountId || accountId !== userId) {
    throw new Error('Tài khoản supplier không hợp lệ. Vui lòng liên hệ quản trị viên.');
  }

  if (status !== 'APPROVED') {
    throw new Error('Tài khoản supplier chưa được phê duyệt. Bạn chưa thể đăng nhập.');
  }

  return supplier;
};

const resolveSupplierProfileForSession = async (
  accessToken: string | null
): Promise<SupplierAccountLookup> => {
  const claims = decodeJwtPayload(accessToken);
  const userId = pickString(claims?.userId);

  if (!userId) {
    throw new Error('KhÃ´ng thá»ƒ xÃ¡c Ä‘á»‹nh tÃ i khoáº£n supplier tá»« token Ä‘Äƒng nháº­p.');
  }

  const response = await http.get(`/api/suppliers/account/${encodeURIComponent(userId)}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'X-Skip-Auth': 'true',
      'X-Skip-401-Redirect': 'true',
    },
  });

  const payload =
    (response && typeof response === 'object' && 'data' in response
      ? (response as { data?: unknown }).data
      : response) ?? {};

  const payloadRecord = toRecord(payload);
  const supplier = (
    payloadRecord.result ??
    payloadRecord.data ??
    payload
  ) as SupplierAccountLookup;

  const accountId = pickString(supplier?.accountId);
  const status = normalizeRoleName(supplier?.status);

  if (!accountId || accountId !== userId) {
    throw new Error('TÃ i khoáº£n supplier khÃ´ng há»£p lá»‡. Vui lÃ²ng liÃªn há»‡ quáº£n trá»‹ viÃªn.');
  }

  if (BLOCKED_SUPPLIER_STATUSES.has(status)) {
    throw new Error('TÃ i khoáº£n supplier hiá»‡n khÃ´ng thá»ƒ truy cáº­p. Vui lÃ²ng liÃªn há»‡ quáº£n trá»‹ viÃªn.');
  }

  return {
    ...supplier,
    status,
  };
};

// Re-export types for backward compatibility
export type { AuthContextType, AuthUser };

export function AuthProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const [accessToken, setAccessToken] = useState<string | null>(
    localStorage.getItem('accessToken')
  );
  const [refreshToken, setRefreshToken] = useState<string | null>(
    localStorage.getItem('refreshToken')
  );
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const raw = localStorage.getItem('user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [role, setRole] = useState<string>(localStorage.getItem('role') || 'CUSTOMER');

  useEffect(() => {
    if (accessToken) {
      const decoded = getRoleFromToken(accessToken);
      setRole(decoded);
      setUser((prev) => {
        const next = { ...prev, role: decoded } as AuthUser;
        try {
          localStorage.setItem('user', JSON.stringify(next));
        } catch (e) {
          console.error('Failed to save user to localStorage:', e);
        }
        try {
          localStorage.setItem('role', decoded);
        } catch (e) {
          console.error('Failed to save role to localStorage:', e);
        }
        return next;
      });
      // Ensure axios default Authorization header is set on initial load
      try {
        if (accessToken && http?.defaults?.headers) {
          http.defaults.headers.common ??= {};
          (http.defaults.headers.common as Record<string, string>)['Authorization'] = `Bearer ${accessToken}`;
        }
      } catch (e) {
        console.error('Failed to set Authorization header:', e);
      }
    }
  }, [accessToken]);

  const attemptLogin = useCallback(
    async (
      endpoints: string[],
      payloads: Record<string, string>[]
    ): Promise<unknown> => {
      let lastError: Error | null = null;

      for (const endpoint of endpoints) {
        for (const payload of payloads) {
          try {
            return await http.post(endpoint, payload, {
              headers: { 'X-Skip-Auth': 'true' },
            });
          } catch (error) {
            const axiosError = error as { response?: { status: number } } | null;
            lastError = error instanceof Error ? error : new Error(String(error));
            const status = axiosError?.response?.status;
            const shouldRetry = [400, 404, 415, 422, 500].includes(status ?? 0);

            if (!shouldRetry) {
              throw error;
            }
          }
        }
      }

      if (lastError) throw lastError;
      return null;
    },
    []
  );

  const storeAuthData = useCallback(
    (access: string | null, refresh: string | null, userObj: AuthUser) => {
      setAccessToken(access);
      setRefreshToken(refresh);
      setUser(userObj);
      setRole(userObj.role || 'CUSTOMER');

      try {
        if (access) localStorage.setItem('accessToken', access);
        if (refresh) localStorage.setItem('refreshToken', refresh);
        localStorage.setItem('user', JSON.stringify(userObj));
        localStorage.setItem('role', userObj.role || 'CUSTOMER');
      } catch (e) {
        console.error('Failed to save auth to localStorage:', e);
      }

      try {
        if (access && http?.defaults?.headers) {
          http.defaults.headers.common ??= {};
          (http.defaults.headers.common as Record<string, string>)['Authorization'] = `Bearer ${access}`;
        }
      } catch (e) {
        console.error('Failed to set Authorization header:', e);
      }
    },
    []
  );

  const login = useCallback(
    async (email: string, password: string) => {
      const loginEndpoints = [
        '/api/auth-service/auth/login'
      ];

      const loginPayloads = [
        { email, password },
        { username: email, password },
        { email, username: email, password },
      ];

      const resp = await attemptLogin(
        loginEndpoints,
        loginPayloads as Record<string, string>[]
      );
      const { access, refresh, apiUser } = parseLoginResponse(resp);
      const rawResp = toRecord(resp);
      const rawData = toRecord(rawResp.data);
      const rawPayload = toRecord(rawData.data);
      const userPayload = toRecord(apiUser);
      const nestedUser = toRecord(userPayload.user);

      const decodedRole = getRoleFromToken(access);
      const username = (apiUser?.name || apiUser?.username || apiUser?.email || '') as string;
      
      const userId = pickString(
        userPayload.id,
        userPayload.userId,
        nestedUser.id,
        nestedUser.userId,
      );
      
      const franchiseId = pickString(
        userPayload.franchiseId,
        nestedUser.franchiseId,
        rawPayload.franchiseId,
      );

      const userObj: AuthUser = {
        id: apiUser?.id as string | number | null,
        supplierId: null,
        supplierStatus: null,
        staffId: (apiUser?.staffId ?? apiUser?.id) as string | number | null,
        username,
        role: decodedRole,
        franchiseId: franchiseId || null,
        raw: (resp && typeof resp === 'object' && 'data' in resp ? (resp as Record<string, unknown>)?.data : null) as Record<string, unknown> | null ?? {},
      };

      if (normalizeRoleName(decodedRole) === 'SUPPLIER') {
        const supplierProfile = await resolveSupplierProfileForSession(access);
        const supplierId = pickString(supplierProfile.id);
        const supplierStatus = pickString(supplierProfile.status);
        if (supplierId) {
          userObj.supplierId = supplierId;
          userObj.staffId = supplierId;
        }
        if (supplierStatus) {
          userObj.supplierStatus = supplierStatus;
        }
      }

      const isFirstLogin = pickBoolean(
        userPayload.isFirstLogin,
        nestedUser.isFirstLogin,
        rawPayload.isFirstLogin,
      );
      const syncKey = `${CUSTOMER_SYNC_KEY_PREFIX}${userId}:${franchiseId}`;
      const hasSynced = userId.length > 0 && franchiseId.length > 0 && localStorage.getItem(syncKey) === '1';
      const shouldSyncCustomer =
        decodedRole === 'CUSTOMER' &&
        access &&
        franchiseId.length > 0 &&
        (isFirstLogin === true || !hasSynced);

      if (shouldSyncCustomer) {
        try {
          await http.post(CUSTOMER_ENGAGEMENT_REGISTER_URL(franchiseId), null, {
            headers: {
              Authorization: `Bearer ${access}`,
              'X-Skip-Auth': 'true',
              'X-Skip-401-Redirect': 'true',
            },
          });

          if (userId.length > 0) {
            localStorage.setItem(syncKey, '1');
          }
        } catch (syncError) {
          console.error('[AuthContext.login] Customer engagement sync failed:', syncError);
          throw new Error('Lỗi hệ thống. Vui lòng thử lại sau');
        }
      }

      storeAuthData(access, refresh, userObj);
      return userObj;
    },
    [attemptLogin, storeAuthData]
  );

  const logout = useCallback(async () => {
    // Call logout API first if we have an access token
    if (accessToken) {
      try {
        await logoutAPI(accessToken);
        console.log('[AuthContext.logout] Successfully called logout API');
      } catch (error) {
        console.error('[AuthContext.logout] Error calling logout API:', error);
        // Continue with local cleanup even if API call fails
      }
    }

    setAccessToken(null);
    setRefreshToken(null);
    setUser(null);
    setRole('CUSTOMER');

    try {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      localStorage.removeItem('role');
    } catch {
      // ignore
    }

    try {
      sessionStorage.removeItem('accessToken');
      sessionStorage.removeItem('refreshToken');
      sessionStorage.removeItem('user');
      sessionStorage.removeItem('role');
    } catch {
      // ignore
    }

    try {
      if (http?.defaults?.headers) {
        if ((http.defaults.headers as Record<string, unknown>)?.common) {
          delete ((http.defaults.headers as Record<string, unknown>).common as Record<string, unknown>)['Authorization'];
        }
        delete (http.defaults.headers as Record<string, unknown>)['Authorization'];
      }
    } catch (e) {
      console.error('Failed to clear Authorization header:', e);
    }

    try {
      document.cookie = 'auth_token=; Max-Age=0; path=/';
      document.cookie = 'refresh_token=; Max-Age=0; path=/';
    } catch {
      // ignore
    }
  }, [accessToken]);

  const authValue = useMemo(
    () => ({
      user,
      currentUser: user,
      role,
      accessToken,
      refreshToken,
      isAuthenticated: !!accessToken,
      login,
      logout,
    }),
    [user, role, accessToken, refreshToken, login, logout]
  );

  return <AuthContext.Provider value={authValue}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
