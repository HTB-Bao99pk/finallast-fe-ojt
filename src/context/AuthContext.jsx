import { createContext, useContext, useState } from 'react';
import { fetchUserProfile } from '../features/auth/api/mockAuthApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(false);

    const login = async (email, password) => {
        try {
            setLoading(true);
            // Check all roles to find matching email/password
            const roles = ['admin', 'manager', 'supplier', 'customer', 'franchise'];
            
            for (const role of roles) {
                const response = await fetchUserProfile(role);
                if (response.success) {
                    const userData = response.data;
                    if (userData.email === email && userData.password === password) {
                        setUser({
                            ...userData,
                            role: role,
                        });
                        return { success: true, role };
                    }
                }
            }
            
            return { success: false, message: 'Invalid email or password' };
        } catch (err) {
            return { success: false, message: 'Login failed' };
        } finally {
            setLoading(false);
        }
    };

    const logout = () => {
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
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
