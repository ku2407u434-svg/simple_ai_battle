import { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

const AuthContext = createContext(null);
const googleProvider = new GoogleAuthProvider();
const pendingSignups = new Map();

async function ensureUserProfile(fbUser, overrideName) {
  const emailKey = (fbUser.email || '').trim().toLowerCase();
  const pendingName = emailKey ? pendingSignups.get(emailKey) : '';
  const preferredName = (overrideName || pendingName || fbUser.displayName || '').trim();
  const emailPrefix = fbUser.email?.split('@')[0] || '';

  const ref = doc(db, 'users', fbUser.uid);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    const existing = snap.data();
    if (
      preferredName &&
      (!existing.name || existing.name === emailPrefix) &&
      existing.name !== preferredName
    ) {
      try {
        await updateDoc(ref, { name: preferredName });
        return { ...existing, name: preferredName };
      } catch {
        return { ...existing, name: preferredName };
      }
    }
    return existing;
  }

  const fallbackName = preferredName || emailPrefix || 'Worker';
  const profileData = {
    name: fallbackName,
    email: fbUser.email || '',
    role: 'worker',
    createdAt: serverTimestamp(),
  };
  await setDoc(ref, profileData);
  return { name: fallbackName, email: fbUser.email || '', role: 'worker' };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const pendingNameRef = useRef(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      if (!fbUser) {
        setProfile(null);
        setLoading(false);
        return;
      }
      const emailKey = (fbUser.email || '').trim().toLowerCase();
      // Wait for signup() to finish writing displayName + profile doc
      if (pendingNameRef.current || (emailKey && pendingSignups.has(emailKey))) {
        return;
      }
      try {
        const data = await ensureUserProfile(fbUser);
        setProfile(data);
      } catch {
        setProfile({
          name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Worker',
          email: fbUser.email || '',
          role: 'worker',
        });
      } finally {
        setLoading(false);
      }
    });
    return unsub;
  }, []);

  async function signup(name, email, password) {
    const cleanName = String(name || '').trim();
    const emailKey = String(email || '').trim().toLowerCase();
    pendingNameRef.current = cleanName;
    if (emailKey && cleanName) {
      pendingSignups.set(emailKey, cleanName);
    }
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: cleanName });
      const data = await ensureUserProfile(cred.user, cleanName);
      setProfile(data);
      setLoading(false);
      return cred.user;
    } finally {
      pendingNameRef.current = null;
      if (emailKey) {
        pendingSignups.delete(emailKey);
      }
    }
  }

  async function login(email, password) {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    return cred.user;
  }

  async function loginWithGoogle() {
    const cred = await signInWithPopup(auth, googleProvider);
    const data = await ensureUserProfile(cred.user);
    setProfile(data);
    return cred.user;
  }

  async function logout() {
    await signOut(auth);
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading, signup, login, loginWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
