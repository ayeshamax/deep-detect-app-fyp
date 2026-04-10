import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import { User } from '../types';
import { DEV_TEMP_LOGIN } from '../constants/devCredentials';

export class AuthService {
  static async signIn(email: string, password: string): Promise<User> {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Get user profile from Firestore
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      const userData = userDoc.data();
      
      return {
        uid: user.uid,
        email: user.email!,
        displayName: userData?.displayName || user.displayName || '',
        photoURL: userData?.photoURL || user.photoURL || undefined,
      };
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  static async signUp(email: string, password: string, displayName: string): Promise<User> {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Create user profile in Firestore
      const userData = {
        uid: user.uid,
        email: user.email,
        displayName,
        createdAt: new Date(),
      };
      
      await setDoc(doc(db, 'users', user.uid), userData);
      
      return {
        uid: user.uid,
        email: user.email!,
        displayName,
      };
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  static async resetPassword(email: string): Promise<void> {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  static async signOut(): Promise<void> {
    try {
      await signOut(auth);
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  static getCurrentUser(): FirebaseUser | null {
    return auth.currentUser;
  }

  static onAuthStateChanged(callback: (user: FirebaseUser | null) => void) {
    return onAuthStateChanged(auth, callback);
  }

  /**
   * Dev only: sign in with temporary credentials; create the user if missing (Firebase email/password).
   */
  static async signInOrCreateDevUser(): Promise<User> {
    if (typeof __DEV__ === 'undefined' || !__DEV__) {
      throw new Error('Dev login is only available in development builds');
    }
    const { email, password, displayName } = DEV_TEMP_LOGIN;
    try {
      return await this.signIn(email, password);
    } catch (error: unknown) {
      const err = error as { code?: string; message?: string };
      const code = err?.code ?? '';
      const msg = err?.message ?? '';
      const isNotFound =
        code === 'auth/user-not-found' ||
        msg.includes('user-not-found') ||
        msg.includes('There is no user record');
      if (isNotFound) {
        return await this.signUp(email, password, displayName);
      }
      throw new Error(msg || 'Dev sign-in failed');
    }
  }
}
