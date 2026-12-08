import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    try { return JSON.parse(localStorage.getItem('swiftparcel-auth')) || { customer: null, token: null, role: null }; }
    catch { return { customer: null, token: null, role: null }; }
  });

  const login = (payload) => {
    const next = { customer: payload.customer, token: payload.token, role: payload.role };
    setAuth(next);
    localStorage.setItem('swiftparcel-auth', JSON.stringify(next));
  };

  const logout = () => {
    setAuth({ customer: null, token: null, role: null });
    localStorage.removeItem('swiftparcel-auth');
  };

  return <AuthContext.Provider value={{ ...auth, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() { return useContext(AuthContext); }
