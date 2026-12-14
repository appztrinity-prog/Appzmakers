import { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../api/services';

const AuthContext = createContext(null);

const normalizeCredentials = (credentials = {}) => ({
  email: String(credentials.email || '').trim().toLowerCase(),
  password: String(credentials.password || '').trim(),
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      authApi.getProfile()
        .then((res) => {
          const admin = res.data;
          const normalized = admin
            ? { ...admin, name: admin.fullName || admin.name, role: admin.role || admin.userRole }
            : admin;
          setUser(normalized);
          localStorage.setItem('user', JSON.stringify(normalized));
        })
        .catch(() => { localStorage.removeItem('token'); localStorage.removeItem('user'); setUser(null); })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (credentials) => {
    const payload = normalizeCredentials(credentials);
    if (!payload.email || !payload.password) {
      throw new Error('Email and password are required');
    }

    const res = await authApi.login(payload);
    const token = res.data?.token;
    const user = res.data?.user || res.data?.admin;

    if (!token || !user) {
      throw new Error('Login response was incomplete. Please try again.');
    }

    const normalized = {
      ...user,
      name: user.fullName || user.name,
      role: user.role || user.userRole,
    };
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(normalized));
    setUser(normalized);
    return res;
  };

  const updateSession = ({ token, admin }) => {
    if (token) {
      localStorage.setItem('token', token);
    }
    if (admin) {
      const normalized = {
        ...admin,
        name: admin.fullName || admin.name,
        role: admin.role || admin.userRole,
      };
      localStorage.setItem('user', JSON.stringify(normalized));
      setUser(normalized);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateSession, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
