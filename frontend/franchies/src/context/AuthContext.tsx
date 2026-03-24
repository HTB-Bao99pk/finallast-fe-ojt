import { createContext, useContext, useState, useEffect, useMemo } from 'react';
import * as authApi from '../features/auth/api/authApi';
import { getCurrentUser } from '../features/auth/api/userManagementApi';
import api from '../api/axios';

const AuthContext = createContext(null);

// ================= HELPER =================
const normalizeRole = (role) => {
    const value = String(role || '').trim().toUpperCase().replace(/^ROLE_/, '');
    return value || 'CUSTOMER';
};

const pickRoleFromList = (list) => {
    if (!Array.isArray(list) || list.length === 0) return null;
    const first = list[0];
    if (typeof first === 'string') return first;
    if (first && typeof first === 'object') return first.role || first.name || first.authority || null;
    return null;
};

const decodeJwtPayload = (token) => {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length < 2) return null;
    try {
        const base64 = parts[1].replaceAll('-', '+').replaceAll('_', '/');
        const padded = base64 + '='.repeat((4 - (base64.length % 4 || 4)) % 4);
        const json = globalThis?.atob ? globalThis.atob(padded) : '';
        return json ? JSON.parse(json) : null;
    } catch {
        return null;
    }
};

const extractRole = (payload) => {
    if (!payload) return 'CUSTOMER';

    const directRole = payload.role || payload.userRole || payload.accountRole || payload.authority;
    if (directRole) return normalizeRole(directRole);

    const listRole = pickRoleFromList(payload.roles) || pickRoleFromList(payload.authorities);
    if (listRole) return normalizeRole(listRole);

    return 'CUSTOMER';
};

const extractRoleFromToken = (token) => {
    const claims = decodeJwtPayload(token);
    if (!claims) return null;

    const claimRole = claims.role || claims.userRole || claims.accountRole || claims.authority;
    if (claimRole) return normalizeRole(claimRole);

    const listRole = pickRoleFromList(claims.roles) || pickRoleFromList(claims.authorities);
    if (listRole) return normalizeRole(listRole);

    return null;
};

// ================= CONTEXT =================
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);

    console.log('[AuthContext] Provider mounted, initializing...');

    // Load từ localStorage
    useEffect(() => {
        try {
            console.log('[AuthContext] Loading user from localStorage...');
            const raw = localStorage.getItem('auth_user');
            if (raw) {
                const parsed = JSON.parse(raw);
                setUser({ ...parsed, role: normalizeRole(parsed?.role) });
                console.log('[AuthContext] User loaded from localStorage:', parsed?.username);
            } else {
                console.log('[AuthContext] No user in localStorage');
            }
        } catch (err) {
            console.error('[AuthContext] Error loading from localStorage:', err);
        }
    }, []);

    // Fetch current user from API on mount
    useEffect(() => {
        const fetchCurrentUser = async () => {
            try {
                console.log('[AuthContext] Fetching current user...');
                const response = await getCurrentUser();
                console.log('[AuthContext] getCurrentUser response:', response);
                
                if (response?.success && response?.data) {
                    console.log('[AuthContext] Current user fetched successfully:', response.data);
                    const currentUserData = response.data;
                    const userObj = {
                        id: currentUserData.id,
                        username: currentUserData.name || currentUserData.email,
                        email: currentUserData.email,
                        name: currentUserData.name,
                        role: normalizeRole(currentUserData.roleName),
                        roleName: currentUserData.roleName,
                        franchiseId: currentUserData.franchiseId,
                        supplierId: currentUserData.supplierId,
                        status: currentUserData.status,
                    };
                    setUser(userObj);
                    localStorage.setItem('auth_user', JSON.stringify(userObj));
                } else {
                    console.warn('[AuthContext] getCurrentUser returned non-success:', response);
                }
            } catch (error) {
                console.error('[AuthContext] Error fetching current user:', {
                  message: error?.message,
                  status: error?.response?.status,
                  statusCode: error?.response?.data?.statusCode,
                  url: error?.config?.url
                });
                // Silently fail - user might not be authenticated yet
            }
        };

        // Only fetch if user exists (already logged in)
        const existingUser = localStorage.getItem('auth_user');
        if (existingUser) {
            fetchCurrentUser();
        }
    }, []);

    // ================= LOGIN =================
    const login = async (emailOrUser, passwordOrToken) => {

        if (typeof emailOrUser === 'object') {
            const userData = emailOrUser;
            const token = passwordOrToken;

            const role = normalizeRole(userData?.role);

            const userObj = {
                id: userData?.id,
                username: userData?.username,
                role,
                supplierId: userData?.supplierId,
            };

            if (token) localStorage.setItem('auth_token', token);
            localStorage.setItem('auth_user', JSON.stringify(userObj));

            setUser(userObj);
            return userObj;
        }

    const resp = await authApi.login({ email: emailOrUser, password: passwordOrToken });

    // authApi.login() returns the data layer: { accessToken, user, ... }
    // No extra nesting needed here
    console.debug('[AuthContext.login] Login response:', resp);
    
    const authPayload = resp;  // Already unwrapped by authApi
    const userData = authPayload?.user ?? authPayload;

    const accessToken = authPayload?.accessToken || authPayload?.token || null;
    const refreshToken = authPayload?.refreshToken || null;
    const expiresIn = authPayload?.expiresIn ?? null;

    console.log('[AuthContext.login] Token extracted:', {
      accessToken: accessToken ? `${accessToken.substring(0, 20)}...` : 'null',
      refreshToken: refreshToken ? '✓' : '✗',
      expiresIn: expiresIn ? `${expiresIn}ms` : 'null'
    });

        const roleFromPayload = extractRole(userData);
        const roleFromToken = extractRoleFromToken(accessToken);
        const role = roleFromPayload === 'CUSTOMER'
            ? (roleFromToken || roleFromPayload)
            : roleFromPayload;

        const username = userData?.name || userData?.username || userData?.email || '';

        const userObj = {
            id: userData?.id,
            username,
            role,
            supplierId: userData?.supplierId || authPayload?.supplierId,
            raw: authPayload
        };

        if (accessToken) localStorage.setItem('auth_token', accessToken);
        if (refreshToken) localStorage.setItem('refresh_token', refreshToken);
        if (expiresIn) localStorage.setItem('auth_expires_in', String(expiresIn));
        localStorage.setItem('auth_user', JSON.stringify(userObj));

        setUser(userObj);
        return userObj;
    };

    // ================= LOGOUT =================
    const logout = () => {
        setUser(null);

        localStorage.removeItem('auth_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('auth_expires_in');
        localStorage.removeItem('auth_user');

        sessionStorage.clear();

        // Clear axios header
        try {
            if (api?.defaults?.headers?.common) {
                delete api.defaults.headers.common['Authorization'];
            }
        } catch {}
    };

    // ================= VALUE =================
    const authValue = useMemo(() => ({
        user,
        currentUser: user,
        login,
        logout
    }), [user]);

    console.log('[AuthContext] Provider rendering with user:', user?.username || 'no user');

    return (
        <AuthContext.Provider value={authValue}>
            {children}
        </AuthContext.Provider>
    );
}

// ================= HOOK =================
export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
}