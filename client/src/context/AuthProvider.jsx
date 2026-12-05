import { useState } from 'react';
import { AuthContext } from './AuthContext';

const AUTH_STORAGE_KEY = 'kalakaar_mock_user';

function getStoredUser() {
  const storedUser = localStorage.getItem(AUTH_STORAGE_KEY);
  return storedUser ? JSON.parse(storedUser) : null;
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser);

  function login(profile) {
    const nextUser = {
      name: profile.name.trim(),
      email: profile.email.trim().toLowerCase(),
      audience: profile.audience
    };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
  }

  function logout() {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
