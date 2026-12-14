import React, { createContext, useContext, useState, useEffect } from 'react';

export interface User {
  username: string;
  name: string;
  email: string;
  role: 'admin' | 'analyst';
  department: string;
  avatarUrl?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  quickLogin: (role: 'admin' | 'analyst') => void;
}

const DEMO_USERS: Record<string, { password: string; user: User }> = {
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

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('airindex_auth_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem('airindex_auth_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('airindex_auth_user');
    }
  }, [user]);

  const login = async (username: string, password: string) => {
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

  const quickLogin = (role: 'admin' | 'analyst') => {
    if (DEMO_USERS[role]) {
      setUser(DEMO_USERS[role].user);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        login,
        logout,
        quickLogin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
