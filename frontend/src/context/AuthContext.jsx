import React, { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('ft_user');
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem('ft_token') || null);

  useEffect(() => {
    if (token) localStorage.setItem('ft_token', token); else localStorage.removeItem('ft_token');
  }, [token]);

  useEffect(() => {
    if (user) localStorage.setItem('ft_user', JSON.stringify(user)); else localStorage.removeItem('ft_user');
  }, [user]);

  const login = ({ user, token }) => {
    setUser(user);
    setToken(token);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
