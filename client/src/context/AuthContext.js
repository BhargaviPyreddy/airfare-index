import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useState, useEffect } from 'react';
const DEMO_USERS = {
    admin: {
        password: 'admin123',
        user: {
            username: 'admin',
            name: 'Dr. A. K. Sharma',
            email: 'sharma.ak@mospi.gov.in',
            role: 'admin',
            department: 'MoSPI National Accounts Division',
        },
    },
    analyst: {
        password: 'analyst123',
        user: {
            username: 'analyst',
            name: 'Priya Venkatesh',
            email: 'p.venkatesh@nso.gov.in',
            role: 'analyst',
            department: 'Price Statistics Research Unit',
        },
    },
};
const AuthContext = createContext(undefined);
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const saved = localStorage.getItem('airindex_auth_user');
        if (saved) {
            try {
                return JSON.parse(saved);
            }
            catch (e) {
                return null;
            }
        }
        return null;
    });
    useEffect(() => {
        if (user) {
            localStorage.setItem('airindex_auth_user', JSON.stringify(user));
        }
        else {
            localStorage.removeItem('airindex_auth_user');
        }
    }, [user]);
    const login = async (username, password) => {
        const found = DEMO_USERS[username.toLowerCase().trim()];
        if (found && found.password === password) {
            setUser(found.user);
            return { success: true };
        }
        return { success: false, message: 'Invalid credentials. Use admin / admin123 or analyst / analyst123' };
    };
    const logout = () => {
        setUser(null);
    };
    const quickLogin = (role) => {
        if (DEMO_USERS[role]) {
            setUser(DEMO_USERS[role].user);
        }
    };
    return (_jsx(AuthContext.Provider, { value: {
            user,
            isAuthenticated: !!user,
            isAdmin: user?.role === 'admin',
            login,
            logout,
            quickLogin,
        }, children: children }));
};
export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
