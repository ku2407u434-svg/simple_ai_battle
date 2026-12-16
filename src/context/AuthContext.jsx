import { createContext, useContext, useEffect, useState } from 'react';
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

const AuthContext = createContext(null);
const googleProvider = new GoogleAuthProvider();

async function ensureUserProfile(fbUser, overrideName) {
  const ref = doc(db, 'users', fbUser.uid);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    return snap.data();
  }
  const fallbackName =
    overrideName || fbUser.displayName || fbUser.email?.split('@')[0] || 'Worker';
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

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      if (!fbUser) {
        setProfile(null);
        setLoading(false);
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
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: name });
    const data = await ensureUserProfile(cred.user, name);
    setProfile(data);
    return cred.user;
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
