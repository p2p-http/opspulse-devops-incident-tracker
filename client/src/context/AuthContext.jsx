import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('opspulse_user');
    return storedUser ? JSON.parse(storedUser) : null;
  });
  const [loading, setLoading] = useState(true);

  // Load user from localStorage on mount
  useEffect(() => {
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    const { token, user } = response.data;
    localStorage.setItem('opspulse_token', token);
    localStorage.setItem('opspulse_user', JSON.stringify(user));
    setUser(user);
    return user;
  };

  const register = async (name, email, password) => {
    const response = await api.post('/auth/register', { name, email, password });
    const { token, user } = response.data;
    localStorage.setItem('opspulse_token', token);
    localStorage.setItem('opspulse_user', JSON.stringify(user));
    setUser(user);
    return user;
  };

  const demoLogin = async () => {
    const response = await api.post('/auth/demo');
    const { token, user } = response.data;
    localStorage.setItem('opspulse_token', token);
    localStorage.setItem('opspulse_user', JSON.stringify(user));
    setUser(user);
    return user;
  };

  const logout = () => {
    localStorage.removeItem('opspulse_token');
    localStorage.removeItem('opspulse_user');
    setUser(null);
  };

  const value = {
    user,
    login,
    register,
    demoLogin,
    logout,
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);