import { deleteDoc, doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

function ensureOwnUid(uid) {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Користувач не авторизований.');
  }
  if (!uid || currentUser.uid !== uid) {
    throw new Error('Доступ заборонено: ви можете працювати лише з власним профілем.');
  }
}

export async function getUserProfile(uid) {
  ensureOwnUid(uid);
  const userRef = doc(db, 'users', uid);
  const snapshot = await getDoc(userRef);

  if (!snapshot.exists()) {
    return null;
  }

  return { id: snapshot.id, ...snapshot.data() };
}

export async function saveUserProfile(uid, { name, age, city, email }) {
  ensureOwnUid(uid);
  const userRef = doc(db, 'users', uid);
  const existing = await getDoc(userRef);

  const payload = {
    name: name.trim(),
    age: Number(age),
    city: city.trim(),
    email: email || auth.currentUser.email,
    updatedAt: serverTimestamp(),
  };

  if (existing.exists()) {
    await updateDoc(userRef, payload);
  } else {
    await setDoc(userRef, {
      ...payload,
      createdAt: serverTimestamp(),
    });
  }
}

export async function deleteUserProfile(uid) {
  ensureOwnUid(uid);
  const userRef = doc(db, 'users', uid);
  await deleteDoc(userRef);
}
