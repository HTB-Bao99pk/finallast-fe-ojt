import { createContext, useContext, useState, useEffect, useMemo } from 'react';
import * as authApi from '../features/auth/api/authApi';
import api from '../api/axios';

const AuthContext = createContext(null);

const normalizeRole = (role) => {
    const value = String(role || '').toUpperCase().replace(/^ROLE_/, '');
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

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);

    useEffect(() => {
        try {
            const raw = localStorage.getItem('auth_user');
            if (raw) {
                const parsed = JSON.parse(raw);
                setUser({ ...parsed, role: normalizeRole(parsed?.role) });
            }
        } catch {
            // ignore
        }
    }, []);

    const login = async (email, password) => {
        const resp = await authApi.login({ email, password });
        console.debug('[AuthContext.login] authApi response:', resp);
        // Support multiple response shapes: {data:{...}}, {result:{...}}, or flat payload
        const authPayload = resp?.data ?? resp?.result ?? resp;
        const userData = authPayload?.user ?? authPayload;

        const accessToken = authPayload?.accessToken || authPayload?.token || null;
        const refreshToken = authPayload?.refreshToken || null;
        const expiresIn = authPayload?.expiresIn ?? null;
        console.debug('[AuthContext.login] parsed userData, accessToken:', { userData, accessToken, refreshToken, expiresIn });
        const roleFromPayload = extractRole(userData);
        const roleFromToken = extractRoleFromToken(accessToken);
        const role = roleFromPayload === 'CUSTOMER' ? (roleFromToken || roleFromPayload) : roleFromPayload;
        const username = userData?.name || userData?.username || userData?.email || '';
        const userObj = { id: userData?.id, username, role, raw: authPayload };
        if (accessToken) localStorage.setItem('auth_token', accessToken);
        if (refreshToken) localStorage.setItem('refresh_token', refreshToken);
        if (expiresIn) localStorage.setItem('auth_expires_in', String(expiresIn));
        localStorage.setItem('auth_user', JSON.stringify(userObj));
        console.debug('[AuthContext.login] storage after set:', {
            auth_token: localStorage.getItem('auth_token'),
            auth_user: localStorage.getItem('auth_user'),
            roleFromPayload,
            roleFromToken,
            finalRole: role,
        });
        setUser(userObj);
        return userObj;
    };

    const logout = () => {
        setUser(null);
        // Clear both localStorage and sessionStorage keys
        try {
            localStorage.removeItem('auth_token');
            localStorage.removeItem('refresh_token');
            localStorage.removeItem('auth_expires_in');
            localStorage.removeItem('auth_user');
        } catch {
            // ignore
        }
        try {
            sessionStorage.removeItem('auth_token');
            sessionStorage.removeItem('refresh_token');
            sessionStorage.removeItem('auth_expires_in');
            sessionStorage.removeItem('auth_user');
        } catch {
            // ignore
        }

        // Clear axios default auth header if present
        try {
            if (api && api.defaults && api.defaults.headers) {
                if (api.defaults.headers.common) delete api.defaults.headers.common['Authorization'];
                if (api.defaults.headers) delete api.defaults.headers['Authorization'];
            }
        } catch {
            // ignore
        }

        // Remove possible auth cookies (best-effort)
        try {
            document.cookie = 'auth_token=; Max-Age=0; path=/';
            document.cookie = 'refresh_token=; Max-Age=0; path=/';
        } catch {
            // ignore
        }
    };

    const authValue = useMemo(() => ({ user, login, logout }), [user]);

    return (
        <AuthContext.Provider value={authValue}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
}
