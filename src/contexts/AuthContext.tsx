import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { AuthService } from '../services/authService';
import { User, AuthState } from '../types';
import {
  LOCAL_BYPASS_USER,
  allowLocalBypassUI,
  getLocalBypassActive,
  setLocalBypassActive,
} from '../constants/localAuth';

interface AuthContextType extends AuthState {
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName: string) => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  /** Firebase dev account — __DEV__ only */
  devQuickLogin?: () => Promise<void>;
  /** No Firebase — localhost / preview only */
  localBypassLogin?: () => Promise<void>;
  /** True when using offline local session */
  isLocalBypass: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    loading: true,
    error: null,
  });
  const [isLocalBypass, setIsLocalBypass] = useState(false);
  /** Keeps Firebase listener from overwriting local bypass session */
  const bypassRef = useRef(false);

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    const init = async () => {
      try {
        const bypass = await getLocalBypassActive();
        if (bypass) {
          bypassRef.current = true;
          setIsLocalBypass(true);
          setAuthState({
            user: LOCAL_BYPASS_USER,
            loading: false,
            error: null,
          });
        }
      } catch {
        /* ignore */
      }

      unsubscribe = AuthService.onAuthStateChanged(async (firebaseUser: FirebaseUser | null) => {
        if (bypassRef.current) {
          setAuthState({
            user: LOCAL_BYPASS_USER,
            loading: false,
            error: null,
          });
          return;
        }
        if (firebaseUser) {
          try {
            const user: User = {
              uid: firebaseUser.uid,
              email: firebaseUser.email!,
              displayName: firebaseUser.displayName || '',
              photoURL: firebaseUser.photoURL || undefined,
            };

            setIsLocalBypass(false);
            setAuthState({
              user,
              loading: false,
              error: null,
            });
          } catch (error: unknown) {
            const message = error instanceof Error ? error.message : 'Auth error';
            setAuthState({
              user: null,
              loading: false,
              error: message,
            });
          }
        } else {
          setAuthState({
            user: null,
            loading: false,
            error: null,
          });
        }
      });
    };

    init();

    return () => {
      unsubscribe?.();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      bypassRef.current = false;
      await setLocalBypassActive(false);
      setIsLocalBypass(false);
      setAuthState((prev) => ({ ...prev, loading: true, error: null }));
      const user = await AuthService.signIn(email, password);
      setAuthState({
        user,
        loading: false,
        error: null,
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Sign in failed';
      setAuthState((prev) => ({
        ...prev,
        loading: false,
        error: message,
      }));
      throw error;
    }
  };

  const signUp = async (email: string, password: string, displayName: string) => {
    try {
      bypassRef.current = false;
      await setLocalBypassActive(false);
      setIsLocalBypass(false);
      setAuthState((prev) => ({ ...prev, loading: true, error: null }));
      const user = await AuthService.signUp(email, password, displayName);
      setAuthState({
        user,
        loading: false,
        error: null,
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Sign up failed';
      setAuthState((prev) => ({
        ...prev,
        loading: false,
        error: message,
      }));
      throw error;
    }
  };

  const signOut = async () => {
    try {
      setAuthState((prev) => ({ ...prev, loading: true, error: null }));
      bypassRef.current = false;
      await setLocalBypassActive(false);
      setIsLocalBypass(false);
      await AuthService.signOut();
      setAuthState({
        user: null,
        loading: false,
        error: null,
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Sign out failed';
      setAuthState((prev) => ({
        ...prev,
        loading: false,
        error: message,
      }));
      throw error;
    }
  };

  const devQuickLogin = async () => {
    if (typeof __DEV__ === 'undefined' || !__DEV__) {
      return;
    }
    try {
      bypassRef.current = false;
      await setLocalBypassActive(false);
      setIsLocalBypass(false);
      setAuthState((prev) => ({ ...prev, loading: true, error: null }));
      const user = await AuthService.signInOrCreateDevUser();
      setAuthState({
        user,
        loading: false,
        error: null,
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Dev login failed';
      setAuthState((prev) => ({
        ...prev,
        loading: false,
        error: message,
      }));
      throw error;
    }
  };

  const localBypassLogin = async () => {
    if (!allowLocalBypassUI()) {
      throw new Error('Local preview login is not enabled in this environment');
    }
    try {
      setAuthState((prev) => ({ ...prev, loading: true, error: null }));
      try {
        await AuthService.signOut();
      } catch {
        /* already signed out */
      }
      bypassRef.current = true;
      await setLocalBypassActive(true);
      setIsLocalBypass(true);
      setAuthState({
        user: LOCAL_BYPASS_USER,
        loading: false,
        error: null,
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Local login failed';
      setAuthState((prev) => ({
        ...prev,
        loading: false,
        error: message,
      }));
      throw error;
    }
  };

  const resetPassword = async (email: string) => {
    try {
      setAuthState((prev) => ({ ...prev, loading: true, error: null }));
      await AuthService.resetPassword(email);
      setAuthState((prev) => ({
        ...prev,
        loading: false,
        error: null,
      }));
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Reset failed';
      setAuthState((prev) => ({
        ...prev,
        loading: false,
        error: message,
      }));
      throw error;
    }
  };

  const value: AuthContextType = {
    ...authState,
    isLocalBypass,
    signIn,
    signUp,
    signOut,
    resetPassword,
    ...(allowLocalBypassUI() ? { localBypassLogin } : {}),
    ...(typeof __DEV__ !== 'undefined' && __DEV__ ? { devQuickLogin } : {}),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
