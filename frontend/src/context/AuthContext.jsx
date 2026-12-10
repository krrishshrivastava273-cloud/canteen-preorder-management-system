import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axiosClient';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('canteen_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('canteen_token'));
  const [loading, setLoading] = useState(false);

  const persistSession = (newToken, userData) => {
    localStorage.setItem('canteen_token', newToken);
    localStorage.setItem('canteen_user', JSON.stringify(userData));
    setToken(newToken);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('canteen_token');
    localStorage.removeItem('canteen_user');
    setToken(null);
    setUser(null);
  };

  useEffect(() => {
    const verifyProfile = async () => {
      if (!token) return;
      try {
        const { data } = await api.get('/auth/profile');
        if (data?.user) {
          setUser(data.user);
          localStorage.setItem('canteen_user', JSON.stringify(data.user));
        }
      } catch {
        logout();
      }
    };
    verifyProfile();
  }, [token]);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      persistSession(data.token, data.user);
      return data;
    } finally {
      setLoading(false);
    }
  };

  const register = async (payload) => {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', payload);
      persistSession(data.token, data.user);
      return data;
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
