import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

const MOCK_USER = {
  id: 1,
  name: 'John Doe',
  email: 'john@example.com',
  role: 'user',
  city: 'New York',
  phone: '555-0101',
};

export const AuthProvider = ({ children }) => {
  const [user] = useState(MOCK_USER);
  const login = async () => MOCK_USER;
  const register = async () => MOCK_USER;
  const logout = () => {};
  const updateUser = () => {};

  return (
    <AuthContext.Provider value={{ user, loading: false, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
