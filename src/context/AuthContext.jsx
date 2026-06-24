// src/context/AuthContext.jsx
import { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Récupère le profil Firestore enrichi
        const snap = await getDoc(doc(db, 'users', firebaseUser.uid));
        setUser({ ...firebaseUser, profile: snap.exists() ? snap.data() : {} });
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  async function inscrire(nom, email, motDePasse) {
    const cred = await createUserWithEmailAndPassword(auth, email, motDePasse);
    await updateProfile(cred.user, { displayName: nom });
    // Sauvegarde le profil dans Firestore
    await setDoc(doc(db, 'users', cred.user.uid), {
      nom,
      email,
      createdAt: new Date().toISOString(),
    });
    return cred.user;
  }

  async function connecter(email, motDePasse) {
    const cred = await signInWithEmailAndPassword(auth, email, motDePasse);
    return cred.user;
  }

  async function deconnecter() {
    await signOut(auth);
  }

  return (
    <AuthContext.Provider value={{ user, loading, inscrire, connecter, deconnecter }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
