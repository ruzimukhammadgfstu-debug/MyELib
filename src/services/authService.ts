import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth'
import type { User } from 'firebase/auth'
import { getFirebaseAuth, getFirebaseServices } from './firebase'
import type { ReaderProfile } from '../types/library'

export function subscribeToAuth(
  onChange: (user: User | null) => void,
  onError: (error: Error) => void,
): Promise<() => void> {
  return getFirebaseAuth().then((auth) => onAuthStateChanged(auth, onChange, onError))
}

export async function signIn(email: string, password: string) {
  const auth = await getFirebaseAuth()
  return signInWithEmailAndPassword(auth, email, password)
}

export async function createAccount(
  displayName: string,
  email: string,
  password: string,
) {
  const [{ auth, db }, firestoreSdk] = await Promise.all([
    getFirebaseServices(),
    import('firebase/firestore'),
  ])
  const credential = await createUserWithEmailAndPassword(auth, email, password)
  await updateProfile(credential.user, { displayName })

  const profile: ReaderProfile = {
    displayName,
    email,
    dailyGoalMinutes: 30,
    bio: '',
  }
  await firestoreSdk.setDoc(
    firestoreSdk.doc(db, 'users', credential.user.uid, 'profile', 'main'),
    profile,
  )

  return credential.user
}

export async function signOutAccount() {
  const auth = await getFirebaseAuth()
  await signOut(auth)
}

export async function updateAccountDisplayName(displayName: string) {
  const auth = await getFirebaseAuth()
  if (!auth.currentUser) throw new Error('Profilni o‘zgartirish uchun tizimga kiring.')
  await updateProfile(auth.currentUser, { displayName })
}
