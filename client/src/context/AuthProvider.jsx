import { useState } from 'react';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { AuthContext } from './AuthContext';

const AUTH_STORAGE_KEY = 'kalakaar_user';

function getStoredUser() {
  const storedUser = localStorage.getItem(AUTH_STORAGE_KEY);
  if (!storedUser) return null;

  const user = JSON.parse(storedUser);
  if (!user || typeof user !== 'object' || Array.isArray(user)) return null;

  if (user.role === 'seller') return { ...user, audience: 'artist' };
  if (user.role === 'customer') return { ...user, audience: 'customer' };
  return user;
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser);

  function login(profile) {
    const nextUser = {
      ...profile,
      email: profile.email?.trim().toLowerCase() || '',
      audience: profile.role === 'seller' ? 'artist' : 'customer'
    };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
    return nextUser;
  }

  function updateProfile(profile) {
    const nextUser = { ...user, ...profile };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
  }

  async function logout() {
    await signOut(auth);
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}
