import {
  EmailAuthProvider,
  createUserWithEmailAndPassword,
  deleteUser,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { createContext, useContext, useEffect, useState } from 'react';
import { auth } from '../firebase';
import { deleteUserProfile } from '../services/userService';

const AuthContext = createContext(null);

export function getAuthErrorMessage(error) {
  const code = error?.code || '';

  switch (code) {
    case 'auth/invalid-email':
      return 'Некоректний формат електронної пошти.';
    case 'auth/user-not-found':
      return 'Користувача з такою поштою не знайдено.';
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Невірний email або пароль.';
    case 'auth/email-already-in-use':
      return 'Акаунт із такою електронною поштою вже існує.';
    case 'auth/weak-password':
      return 'Пароль має містити щонайменше 6 символів.';
    case 'auth/too-many-requests':
      return 'Забагато спроб. Спробуйте пізніше.';
    case 'auth/requires-recent-login':
      return 'Потрібна повторна автентифікація. Перевірте пароль.';
    case 'auth/network-request-failed':
      return 'Помилка мережі. Перевірте підключення до інтернету.';
    default:
      return error?.message || 'Сталася невідома помилка.';
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, firebaseUser => {
      setUser(firebaseUser);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const signUp = async (email, password) => {
    const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
    return credential.user;
  };

  const signIn = async (email, password) => {
    const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
    return credential.user;
  };

  const logOut = async () => {
    await signOut(auth);
  };

  const resetPassword = async email => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const deleteAccount = async currentPassword => {
    const currentUser = auth.currentUser;
    if (!currentUser || !currentUser.email) {
      throw new Error('Користувач не авторизований.');
    }

    const credential = EmailAuthProvider.credential(currentUser.email, currentPassword);
    await reauthenticateWithCredential(currentUser, credential);
    await deleteUserProfile(currentUser.uid);
    await deleteUser(currentUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signUp,
        signIn,
        logOut,
        resetPassword,
        deleteAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth має використовуватися всередині AuthProvider');
  }
  return context;
}
