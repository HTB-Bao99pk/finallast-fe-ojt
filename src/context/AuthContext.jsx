import { createContext, useContext, useState, useEffect } from 'react';
import { fetchUserProfile } from '../features/auth/api/mockAuthApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Restore user từ localStorage khi app mount
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
            try {
                setUser(JSON.parse(savedUser));
            } catch (err) {
                localStorage.removeItem('user');
            }
        }
    }, []);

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
                        const userWithRole = {
                            ...userData,
                            role: role,
                        };
                        setUser(userWithRole);
                        localStorage.setItem('user', JSON.stringify(userWithRole));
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
        localStorage.removeItem('user');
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
