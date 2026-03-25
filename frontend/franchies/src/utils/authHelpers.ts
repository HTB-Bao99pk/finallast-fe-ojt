export const normalizeRole = (role: unknown): string => {
  const value = String(role || '')
    .toUpperCase()
    .replace(/^ROLE_/, '');

  return value || 'CUSTOMER';
};

export const pickRoleFromList = (list: unknown): string | null => {
  if (!Array.isArray(list) || list.length === 0) return null;

  const first = list[0];

  if (typeof first === 'string') return first;

  if (first && typeof first === 'object') {
    const obj = first as Record<string, unknown>;
    return (
      (obj.role as string) ||
      (obj.name as string) ||
      (obj.authority as string) ||
      null
    );
  }

  return null;
};

export type JwtPayload = {
  role?: string;
  permissions?: string[];
  name?: string;
  userId?: string;
  id?: string;
  uid?: string;
  user_id?: string;
  accountId?: string;
  nameid?: string;
  sub?: string;
  exp?: number;
  iat?: number;
  [k: string]: unknown;
};

const isValidUserIdCandidate = (value: unknown): value is string => {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.includes('@')) return false;
  return true;
};

export const decodeJwtPayload = (token?: string | null): JwtPayload | null => {
  try {
    if (!token || typeof token !== 'string') return null;

    const parts = token.split('.');
    if (parts.length < 2) return null;

    const base64Url = parts[1];
    const base64 = base64Url.replaceAll('-', '+').replaceAll('_', '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');

    const json = typeof globalThis?.atob === 'function' ? globalThis.atob(padded) : atob(padded);
    return json ? (JSON.parse(json) as JwtPayload) : null;
  } catch {
    // Silently fail if token decode fails
    return null;
  }
};

export const extractRole = (payload: Record<string, unknown> | null | undefined): string => {
  if (!payload) return 'CUSTOMER';

  const directRole =
    payload.role ||
    payload.userRole ||
    payload.accountRole ||
    payload.authority;

  if (directRole) return normalizeRole(directRole);

  const listRole =
    pickRoleFromList(payload.roles) || pickRoleFromList(payload.authorities);

  if (listRole) return normalizeRole(listRole);

  return 'CUSTOMER';
};

export const extractRoleFromToken = (
  token: string | null | undefined
): string | null => {
  const claims = decodeJwtPayload(token ?? null);
  if (!claims) return null;

  const claimRole = claims.role || claims.userRole || claims.accountRole || claims.authority;
  if (claimRole) return normalizeRole(claimRole);

  const listRole = pickRoleFromList(claims.roles) || pickRoleFromList(claims.authorities);
  if (listRole) return normalizeRole(listRole);

  return null;
};

export const getRoleFromToken = (token?: string | null): string => {
  const r = extractRoleFromToken(token);
  return normalizeRole(r || 'CUSTOMER');
};

export const extractUserIdFromToken = (token?: string | null): string | null => {
  const claims = decodeJwtPayload(token ?? null);
  if (!claims) return null;

  const record = claims as Record<string, unknown>;

  const candidates: unknown[] = [
    claims.userId,
    claims.id,
    claims.uid,
    claims.user_id,
    claims.accountId,
    claims.nameid,
    record['nameId'],
    record['nameidentifier'],
    record['name_identifier'],
    record['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'],
    claims.sub,
  ];

  for (const candidate of candidates) {
    if (isValidUserIdCandidate(candidate)) {
      return candidate.trim();
    }
  }

  return null;
};

export type LoginResponse = {
  access: string | null;
  refresh: string | null;
  apiUser: Record<string, unknown>;
};

export const parseLoginResponse = (resp: unknown): LoginResponse => {
  const raw = (resp && (resp as Record<string, unknown>)?.data) ?? resp;
  const payload = (raw as Record<string, unknown>)?.data ?? raw;
  const payloadObj = payload as Record<string, unknown>;
  
  const access = (
    payloadObj?.accessToken ?? 
    payloadObj?.token ?? 
    (raw as Record<string, unknown>)?.accessToken ?? 
    (raw as Record<string, unknown>)?.token
  ) || null;
  
  const refresh = (
    payloadObj?.refreshToken ?? 
    (raw as Record<string, unknown>)?.refreshToken
  ) || null;
  
  const apiUser = (
    payloadObj?.user ?? 
    (raw as Record<string, unknown>)?.user ?? 
    payloadObj ?? 
    raw
  ) as Record<string, unknown>;

  return { access: typeof access === 'string' ? access : null, refresh: typeof refresh === 'string' ? refresh : null, apiUser };
};
