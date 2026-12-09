// The production auth adapter behind the Admin Gate: Firebase Auth with Google sign-in.
// The Gate imports this module dynamically, so it (and Firebase) loads only when asked.
import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { app } from '../firebase/app';
import type { AuthAdapter } from './gate';

const auth = getAuth(app);
const google = new GoogleAuthProvider();

const firebaseAuth: AuthAdapter<User> = {
  onUser: (listener) => onAuthStateChanged(auth, listener),
  signIn: async () => {
    await signInWithPopup(auth, google);
  },
  signOut: () => signOut(auth),
};
export default firebaseAuth;
