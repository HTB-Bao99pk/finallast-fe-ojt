import { createContext, useContext, useState, useEffect, useMemo } from 'react';
import * as authApi from '../services/authService';
import api from '../api/axios';

const AuthContext = createContext(null);

// ================= HELPER =================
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

const pickFirstDefined = (...values) =>
    values.find((value) => value !== null && value !== undefined && value !== '');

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

    // Load từ localStorage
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

    // ================= LOGIN =================
    const login = async (emailOrUser, passwordOrToken) => {

        if (typeof emailOrUser === 'object') {
            const userData = emailOrUser;
            const token = passwordOrToken;

            const role = normalizeRole(userData?.role);

            const userObj = {
                id: pickFirstDefined(userData?.id, userData?.userId),
                username: userData?.username,
                role,
                customerId: pickFirstDefined(userData?.customerId, userData?.id, userData?.userId),
                supplierId: userData?.supplierId,
            };

            if (token) localStorage.setItem('auth_token', token);
            localStorage.setItem('auth_user', JSON.stringify(userObj));

            setUser(userObj);
            return userObj;
        }

        const resp = await authApi.login({ email: emailOrUser, password: passwordOrToken });

        const authPayload = resp?.data ?? resp?.result ?? resp;
        const userData = authPayload?.user ?? authPayload;

        const accessToken = authPayload?.accessToken || authPayload?.token || null;
        const refreshToken = authPayload?.refreshToken || null;
        const expiresIn = authPayload?.expiresIn ?? null;
        const tokenClaims = decodeJwtPayload(accessToken);

        const roleFromPayload = extractRole(userData);
        const roleFromToken = extractRoleFromToken(accessToken);
        const role = roleFromPayload === 'CUSTOMER'
            ? (roleFromToken || roleFromPayload)
            : roleFromPayload;

        const username = userData?.name || userData?.username || userData?.email || '';
        const resolvedUserId = pickFirstDefined(
            userData?.id,
            userData?.userId,
            authPayload?.id,
            authPayload?.userId,
            tokenClaims?.id,
            tokenClaims?.userId,
            tokenClaims?.sub
        );
        const resolvedCustomerId = pickFirstDefined(
            userData?.customerId,
            userData?.customer?.id,
            authPayload?.customerId,
            authPayload?.customer?.id,
            tokenClaims?.customerId,
            role === 'CUSTOMER' ? resolvedUserId : undefined
        );
        const resolvedSupplierId = pickFirstDefined(
            userData?.supplierId,
            authPayload?.supplierId,
            tokenClaims?.supplierId
        );

        const userObj = {
            id: resolvedUserId,
            username,
            role,
            customerId: resolvedCustomerId,
            supplierId: resolvedSupplierId,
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
