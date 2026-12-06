import { useState } from 'react';
import { AuthContext } from './AuthContext';

const AUTH_STORAGE_KEY = 'kalakaar_mock_user';
const ACCOUNTS_STORAGE_KEY = 'kalakaar_demo_accounts';

function getStoredUser() {
  const storedUser = localStorage.getItem(AUTH_STORAGE_KEY);
  return storedUser ? JSON.parse(storedUser) : null;
}

function getStoredAccounts() {
  const storedAccounts = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
  return storedAccounts ? JSON.parse(storedAccounts) : {};
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser);

  function login(profile) {
    const email = profile.email.trim().toLowerCase();
    const accounts = getStoredAccounts();
    const registeredAccount = profile.isSignup ? null : accounts[email];
    const nextUser = registeredAccount ?? {
      name: profile.name.trim(),
      email,
      audience: profile.audience,
      artistId: profile.audience === 'artist' ? profile.artistId ?? null : null,
      artistPrice: profile.audience === 'artist' ? profile.artistPrice ?? null : null
    };

    if (profile.isSignup) {
      accounts[email] = nextUser;
      localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
    }

    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
    return nextUser;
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
