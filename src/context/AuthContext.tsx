import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  OAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged,
  updateProfile,
  getIdTokenResult,
  getAdditionalUserInfo,
  type User as FirebaseUser,
} from 'firebase/auth';
import { doc, setDoc, getDoc, getDocFromServer, runTransaction, serverTimestamp } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured, BackendNotConfiguredError } from '../lib/firebase.ts';
import { isValidUsername, normalizeUsername, stageUsernameChange } from '../lib/username.ts';
import { clearInvitedBy, readInvitedBy } from '../lib/streakInvite.ts';
import { translations } from '../lib/i18n.ts';

/**
 * Sprint 1 — REAL Firebase Authentication. Everything the previous version
 * faked is gone: no localStorage user, no ignored passwords, no auto-verify,
 * no role from an email substring, no client-side OTP.
 *
 * - Signup: email + password + consent only. There is NO age gate and NO
 *   birth-date handling anywhere (founder decision 30 Oct 2026 removed the
 *   18+ rule; it overrides PRD correction C1 and plan §5.1).
 *   Email verification is required before the account can sign in.
 * - Login: unverified accounts are signed straight back out and told to
 *   verify first. Roles come ONLY from the Firebase custom claim `admin: true`
 *   (§5.4 bootstrap); there is no email-based admin.
 * - WhatsApp OTP: removed. No gateway exists; the tab is hidden in Sprint 1
 *   instead of showing a fake one.
 * - Demo mode is an EXPLICIT opt-in (viewing labelled sample data), never
 *   the default for a logged-out visitor.
 */

export type UserRole = 'user' | 'admin';

export const CONSENT_VERSION = '1.0';

/**
 * Invite friends (Stage 1): record the inviter's @handle on the new
 * user's OWN document, best-effort, as a separate merge write after the
 * main user-document create — a rules rejection here must never break
 * signup. The stored handle is cleared only after a successful write.
 * Note: the inviter cannot read this back (users list is admin-only in
 * firestore.rules), so no joined-friends count is shown anywhere.
 */
async function recordInvitedBy(uid: string): Promise<void> {
  if (!db) return;
  let handle: string | null = null;
  try {
    handle = readInvitedBy(localStorage);
  } catch {
    return;
  }
  if (!handle) return;
  try {
    await setDoc(doc(db, 'users', uid), { invited_by: handle }, { merge: true });
    clearInvitedBy(localStorage);
  } catch {
    // Best-effort only; signup already succeeded without it.
  }
}

export interface UserProfile {
  id: string;
  uid: string;
  email: string;
  nickname: string;
  username?: string;
  role: UserRole;
  isAdmin: boolean;
  isEmailVerified: boolean;
  createdAt: string;
  /**
   * Fase N6 (G1): ISO creationTime ASLI — dari dokumen Firestore
   * `created_at` atau `firebaseUser.metadata.creationTime`, TANPA fallback
   * `new Date()`. Bila keduanya tidak ada, field ini undefined dan layar
   * Profil TIDAK menampilkan "Member sejak" (jangan ditebak). Berbeda
   * dengan `createdAt` di atas yang memakai fallback tanggal hari ini
   * dan karena itu tidak boleh dipakai untuk "Member sejak".
   */
  memberSinceIso?: string;
  /** Fase N6 (G12): providerId Firebase yang sebenarnya (providerData) —
      'password' | 'google.com' | 'apple.com' — untuk baris Akun Tertaut
      (hanya tampilkan status, bukan mengaktifkan). */
  linkedProviders: string[];
  /**
   * Fase N7 (P2): apakah onboarding first-run sudah selesai/dilewati —
   * dari dokumen Firestore `users/{uid}.onboarding_seen` (ditulis
   * markOnboardingSeen). Bila undefined, App memakai flag localStorage.
   */
  onboardingSeen?: boolean;
}

export interface AuthResult {
  success: boolean;
  error?: string;
  needsVerification?: boolean;
  /** Fase N7 (A12): true bila sign-in ini membuat akun baru (provider). */
  isNewUser?: boolean;
  /** Fase N7 (A12): nama untuk sapaan — displayName atau prefix email. */
  displayName?: string;
}

type Locale = 'id' | 'en';


/**
 * Checklist item 2 (26 Nov 2026): kenapa pesan login TIDAK membedakan
 * "email tak dikenal" dari "kata sandi salah".
 *
 * Firebase Auth (SDK v13) mengembalikan SATU kode generik
 * `auth/invalid-credential` untuk kedua kasus itu, karena perlindungan
 * enumerasi email (email enumeration protection) aktif: membedakan
 * keduanya akan membocorkan apakah sebuah email terdaftar di Senstoria.
 * Kode lawas `auth/user-not-found` / `auth/wrong-password` dipetakan ke
 * pesan generik yang sama dengan sengaja — supaya UI tidak pernah
 * membocorkan keberadaan akun, sekalipun perlindungan itu suatu hari
 * dimatikan di console. Kunci i18n `user_not_found` dihapus bersamaan
 * dengan perubahan ini karena pesannya sendiri ("Akun dengan email ini
 * tidak ditemukan") adalah kebocoran itu.
 */
export function messageFor(code: string, locale: Locale): string {
  const key: keyof (typeof translations)['id']['authErrors'] =
    code === 'auth/email-already-in-use' ? 'email_in_use'
    : code === 'auth/weak-password' ? 'weak_password'
    : code === 'auth/invalid-email' ? 'invalid_email'
    : code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found' ? 'invalid_credential'
    : code === 'auth/too-many-requests' ? 'too_many_requests'
    : 'generic';
  return translations[locale].authErrors[key];
}

interface AuthContextType {
  user: UserProfile | null;
  /** Explicit, labelled sample-data viewing. Never the default. */
  isDemoMode: boolean;
  isLoading: boolean;
  backendConfigured: boolean;
  login: (email: string, password: string, locale?: Locale) => Promise<AuthResult>;
  signup: (email: string, password: string, termsAccepted: boolean, locale?: Locale) => Promise<AuthResult>;
  /** Federated sign-in (Google / Apple) via Firebase popup. */
  signInWithProvider: (provider: 'google' | 'apple', consentGiven: boolean, locale?: Locale) => Promise<AuthResult>;
  logout: () => Promise<void>;
  resetPassword: (email: string, locale?: Locale) => Promise<AuthResult>;
  /**
   * Fase N6 (G2): ubah nama tampilan — Firebase Auth displayName +
   * dokumen Firestore `users/{uid}.display_name` (sumber nickname).
   * Email TIDAK diubah di sini (butuh verifikasi ulang + re-auth);
   * tanggal lahir TIDAK ADA (keputusan founder 30 Okt 2026 menghapus
   * semua penanganan tanggal lahir).
   */
  demoUsername?: string;
  checkUsername: (username: string) => Promise<boolean>;
  updateUsername: (username: string, locale?: Locale) => Promise<AuthResult>;
  updateDisplayName: (name: string, locale?: Locale) => Promise<AuthResult>;
  /**
   * Fase N7 (P2): tandai onboarding selesai/dilewati — dokumen Firestore
   * `users/{uid}.onboarding_seen` (merge). Best-effort: flag localStorage
   * tetap sumber utama; kegagalan tulis tidak pernah memblokir.
   */
  markOnboardingSeen: () => Promise<void>;
  /**
   * Checklist item 2 (26 Nov 2026): kirim ulang link verifikasi yang
   * NYATA — masuk dengan kredensial yang baru dipakai, kirim
   * sendEmailVerification, lalu keluar lagi. Hanya memakai API Firebase
   * yang sudah ada di proyek; tidak ada provider/endpoint baru.
   * Gagal dengan pesan generik yang sama bila kata sandi sudah berubah
   * sejak percobaan masuk — tidak membocorkan apa pun.
   */
  resendVerification: (email: string, password: string, locale?: Locale) => Promise<AuthResult>;
  enableDemoMode: () => void;
  disableDemoMode: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

async function buildProfile(firebaseUser: FirebaseUser): Promise<UserProfile> {
  let isAdmin = false;
  try {
    const token = await getIdTokenResult(firebaseUser, false);
    isAdmin = token.claims.admin === true;
  } catch {
    isAdmin = false;
  }

  let nickname: string | undefined;
  let username: string | undefined;
  let createdAt: string | undefined;
  let onboardingSeen: boolean | undefined;
  if (db) {
    try {
      const snap = await getDoc(doc(db, 'users', firebaseUser.uid));
      if (snap.exists()) {
        const data = snap.data() as { display_name?: string; created_at?: { toDate?: () => Date } | string; onboarding_seen?: boolean };
        nickname = data.display_name;
        const storedUsername = snap.get('username');
        if (typeof storedUsername === 'string' && isValidUsername(storedUsername)) username = storedUsername;
        const created = data.created_at;
        createdAt = typeof created === 'string' ? created : created?.toDate?.()?.toISOString();
        onboardingSeen = data.onboarding_seen === true ? true : undefined;
      }
    } catch {
      // Profile document is optional for sign-in; never block auth on it.
    }
  }

  const email = firebaseUser.email ?? '';
  return {
    id: firebaseUser.uid,
    uid: firebaseUser.uid,
    email,
    nickname: nickname ?? firebaseUser.displayName ?? email.split('@')[0] ?? 'Kolektor',
    username,
    role: isAdmin ? 'admin' : 'user',
    isAdmin,
    isEmailVerified: firebaseUser.emailVerified,
    createdAt: createdAt ?? firebaseUser.metadata.creationTime ?? new Date().toISOString(),
    // Fase N6 (G1): hanya sumber asli, tanpa fallback tanggal hari ini.
    memberSinceIso: createdAt ?? firebaseUser.metadata.creationTime ?? undefined,
    linkedProviders: firebaseUser.providerData.map(p => p.providerId),
    // Fase N7 (P2): flag onboarding lintas perangkat (undefined = belum ada).
    onboardingSeen,
  };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('senstoria_demo_mode') === '1';
    } catch {
      return false;
    }
  });
  const [demoUsername, setDemoUsername] = useState<string>();
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!auth) {
      setIsLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
      } else {
        setUser(await buildProfile(firebaseUser));
      }
      setIsLoading(false);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('senstoria_demo_mode', isDemoMode ? '1' : '0');
    } catch {
      // Demo flag persistence is best-effort only.
    }
  }, [isDemoMode]);

  const login = async (email: string, password: string, locale: Locale = 'id'): Promise<AuthResult> => {
    if (!auth || !isFirebaseConfigured) {
      return { success: false, error: translations[locale].authErrors.backend_not_configured };
    }
    setIsLoading(true);
    try {
      const credential = await signInWithEmailAndPassword(auth, email, password);
      if (!credential.user.emailVerified) {
        try {
          await sendEmailVerification(credential.user);
        } catch {
          // Resend is best-effort; the error below is what matters.
        }
        await signOut(auth);
        // Checklist item 2: login() sudah mengirim ulang link secara
        // otomatis di atas; needsVerification memberi tahu UI untuk
        // menampilkan tombol kirim-ulang yang dijanjikan pesan error.
        return { success: false, error: translations[locale].authErrors.unverified, needsVerification: true };
      }
      setUser(await buildProfile(credential.user));
      // Fase N7 (A12): login email selalu akun yang sudah ada.
      return {
        success: true,
        isNewUser: false,
        displayName: credential.user.displayName ?? email.split('@')[0] ?? '',
      };
    } catch (error) {
      const code = (error as { code?: string })?.code ?? '';
      return { success: false, error: messageFor(code, locale) };
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (
    email: string,
    password: string,
    termsAccepted: boolean,
    locale: Locale = 'id'
  ): Promise<AuthResult> => {
    if (!termsAccepted) {
      return { success: false, error: translations[locale].authErrors.terms_required };
    }
    if (!auth || !db || !isFirebaseConfigured) {
      return { success: false, error: translations[locale].authErrors.backend_not_configured };
    }
    setIsLoading(true);
    try {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      const firebaseUser = credential.user;
      await sendEmailVerification(firebaseUser);
      // User document: email + consent record only. No birth date, no age
      // field anywhere (the 18+ gate was removed by founder decision,
      // 30 Oct 2026). The legacy `birthdate_verified_18plus` value on the
      // one existing live document is server data, untouched by this code.
      await setDoc(doc(db, 'users', firebaseUser.uid), {
        email,
        display_name: email.split('@')[0] ?? '',
        consent_version: CONSENT_VERSION,
        consent_at: serverTimestamp(),
        locale,
        created_at: serverTimestamp(),
      });
      await recordInvitedBy(firebaseUser.uid);
      // The new account stays signed in but unverified; login() will refuse
      // it until verification. Sign out now so no unverified session lingers.
      await signOut(auth);
      return { success: true, needsVerification: true };
    } catch (error) {
      if (error instanceof BackendNotConfiguredError) {
        return { success: false, error: translations[locale].authErrors.backend_not_configured };
      }
      const code = (error as { code?: string })?.code ?? '';
      return { success: false, error: messageFor(code, locale) };
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Federated sign-in (founder decision 31 Oct 2026, auth split page).
   * Real Firebase Auth, not a decorative button: GoogleAuthProvider and
   * OAuthProvider('apple.com') via signInWithPopup, the same popup
   * pattern a web SPA uses to stay on the auth page.
   *
   * Honest limits, stated here so no one reads this as "fully working":
   * - The code cannot enable a provider by itself. Until the founder
   *   enables Google and/or Apple in the Firebase console (Authentication
   *   > Sign-in method), Firebase rejects the attempt with
   *   auth/operation-not-allowed, which is surfaced as
   *   authErrors.provider_not_enabled — never as a fake success.
   * - Apple additionally needs an Apple Developer Service ID + key
   *   uploaded in the Firebase console; Google needs only the console
   *   toggle (+ the app's authorized domain, which email auth already
   *   relies on).
   * - The email-verification gate used by password login is NOT applied
   *   here on purpose: a federated provider has already verified the
   *   address on its side, and Apple's private-relay addresses would
   *   otherwise be wrongly rejected.
   * - A user document is created only when none exists, with the same
   *   shape as email signup. Consent fields are recorded ONLY when the
   *   caller passes consentGiven (the sign-up tab's checkbox); a
   *   sign-in-tab provider login records no consent it did not ask for.
   */
  const signInWithProvider = async (
    provider: 'google' | 'apple',
    consentGiven: boolean,
    locale: Locale = 'id'
  ): Promise<AuthResult> => {
    if (!auth || !isFirebaseConfigured) {
      return { success: false, error: translations[locale].authErrors.backend_not_configured };
    }
    setIsLoading(true);
    try {
      const authProvider =
        provider === 'google' ? new GoogleAuthProvider() : new OAuthProvider('apple.com');
      const credential = await signInWithPopup(auth, authProvider);
      const firebaseUser = credential.user;
      if (db) {
        try {
          const userRef = doc(db, 'users', firebaseUser.uid);
          const snap = await getDoc(userRef);
          if (!snap.exists()) {
            const email = firebaseUser.email ?? '';
            await setDoc(userRef, {
              email,
              display_name: firebaseUser.displayName ?? email.split('@')[0] ?? '',
              ...(consentGiven
                ? { consent_version: CONSENT_VERSION, consent_at: serverTimestamp() }
                : {}),
              locale,
              created_at: serverTimestamp(),
            });
            await recordInvitedBy(firebaseUser.uid);
          }
        } catch {
          // Profile document is optional for sign-in; never block auth on it.
        }
      }
      setUser(await buildProfile(firebaseUser));
      // Fase N7 (A12): akun baru provider tidak mendapat layar
      // "Selamat datang kembali" — isNewUser membedakannya.
      const additional = getAdditionalUserInfo(credential);
      return {
        success: true,
        isNewUser: additional?.isNewUser ?? false,
        displayName: firebaseUser.displayName ?? firebaseUser.email?.split('@')[0] ?? '',
      };
    } catch (error) {
      const code = (error as { code?: string })?.code ?? '';
      const key: keyof (typeof translations)['id']['authErrors'] =
        code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request'
          ? 'popup_closed'
          : code === 'auth/popup-blocked'
            ? 'popup_blocked'
            : code === 'auth/operation-not-allowed'
              ? 'provider_not_enabled'
              : code === 'auth/account-exists-with-different-credential'
                ? 'account_exists_different'
                : 'generic';
      return { success: false, error: translations[locale].authErrors[key] };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    if (auth) {
      await signOut(auth);
    }
    setUser(null);
    setIsDemoMode(false);
  };

  const resetPassword = async (email: string, locale: Locale = 'id'): Promise<AuthResult> => {
    if (!auth || !isFirebaseConfigured) {
      return { success: false, error: translations[locale].authErrors.backend_not_configured };
    }
    try {
      await sendPasswordResetEmail(auth, email);
      return { success: true };
    } catch (error) {
      const code = (error as { code?: string })?.code ?? '';
      return { success: false, error: messageFor(code, locale) };
    }
  };

  const checkUsername = React.useCallback(async (username: string): Promise<boolean> => {
    if (!isValidUsername(username)) return false;
    if (isDemoMode) return true;
    if (!db) throw new BackendNotConfiguredError();
    const lookup = await getDocFromServer(doc(db, 'usernames', username));
    return !lookup.exists() || lookup.get('user_id') === auth?.currentUser?.uid;
  }, [isDemoMode]);

  const updateUsername = async (value: string, locale: Locale = 'id'): Promise<AuthResult> => {
    const username = normalizeUsername(value);
    const t = translations[locale].username;
    if (!isValidUsername(username)) return { success: false, error: t.invalid };
    if (isDemoMode) {
      setDemoUsername(username);
      return { success: true };
    }

    const firestore = db;
    const uid = auth?.currentUser?.uid;
    if (!firestore || !uid) return { success: false, error: t.saveFailed };
    const profile = doc(firestore, 'users', uid);
    const lookup = doc(firestore, 'usernames', username);
    try {
      const claimed = await runTransaction(firestore, async transaction => {
        const current = await transaction.get(profile);
        const previous = current.get('username') as string | undefined;
        if (previous === username) return true;

        const target = await transaction.get(lookup);
        if (target.exists() && target.get('user_id') !== uid) return false;

        const oldLookup = previous ? doc(firestore, 'usernames', previous) : undefined;
        const oldClaim = oldLookup ? await transaction.get(oldLookup) : undefined;
        stageUsernameChange(username, previous, {
          claim: () => {
            if (!target.exists()) transaction.set(lookup, { user_id: uid, created_at: serverTimestamp() });
          },
          updateProfile: () => transaction.update(profile, { username }),
          release: () => {
            if (oldLookup && oldClaim?.get('user_id') === uid) transaction.delete(oldLookup);
          },
        });
        return true;
      });
      if (!claimed) return { success: false, error: t.race };
      setUser(prev => (prev?.uid === uid ? { ...prev, username } : prev));
      return { success: true };
    } catch (error) {
      const code = (error as { code?: string })?.code;
      if (code === 'permission-denied' || code === 'already-exists' || code === 'aborted') {
        const target = await getDocFromServer(lookup).catch(() => undefined);
        if (target?.exists() && target.get('user_id') !== uid) {
          return { success: false, error: t.race };
        }
      }
      return { success: false, error: t.saveFailed };
    }
  };

  const updateDisplayName = async (name: string, locale: Locale = 'id'): Promise<AuthResult> => {
    const trimmed = name.trim();
    if (!trimmed) {
      return { success: false, error: translations[locale].editProfileView.nameRequired };
    }
    if (!auth || !auth.currentUser) {
      return { success: false, error: translations[locale].authErrors.generic };
    }
    try {
      await updateProfile(auth.currentUser, { displayName: trimmed });
      if (db) {
        try {
          await setDoc(doc(db, 'users', auth.currentUser.uid), { display_name: trimmed }, { merge: true });
        } catch {
          // Dokumen profil opsional; displayName Auth sudah tersimpan.
        }
      }
      setUser(prev => (prev ? { ...prev, nickname: trimmed } : prev));
      return { success: true };
    } catch {
      return { success: false, error: translations[locale].authErrors.generic };
    }
  };

  /**
   * Fase N7 (P2): tandai onboarding selesai/dilewati di dokumen
   * `users/{uid}.onboarding_seen` (merge) — flag lintas perangkat.
   * Best-effort: tidak pernah throw; flag localStorage tetap utama.
   */
  const markOnboardingSeen = async (): Promise<void> => {
    if (!auth || !auth.currentUser || !db) return;
    try {
      await setDoc(doc(db, 'users', auth.currentUser.uid), { onboarding_seen: true }, { merge: true });
      setUser(prev => (prev ? { ...prev, onboardingSeen: true } : prev));
    } catch {
      // Flag localStorage sudah ditulis App; tulis Firestore boleh gagal.
    }
  };

  const resendVerification = async (email: string, password: string, locale: Locale = 'id'): Promise<AuthResult> => {
    if (!auth || !isFirebaseConfigured) {
      return { success: false, error: translations[locale].authErrors.backend_not_configured };
    }
    try {
      // Firebase tidak menyediakan "kirim ulang ke alamat email" tanpa
      // sesi masuk: masuk dengan kredensial yang baru dipakai, kirim,
      // lalu keluar lagi supaya tidak ada sesi tak-terverifikasi yang
      // tertinggal (pola yang sama dipakai login() di atas).
      const credential = await signInWithEmailAndPassword(auth, email, password);
      await sendEmailVerification(credential.user);
      await signOut(auth);
      return { success: true };
    } catch (error) {
      const code = (error as { code?: string })?.code ?? '';
      try { await signOut(auth); } catch { /* already signed out */ }
      return { success: false, error: messageFor(code, locale) };
    }
  };

  const enableDemoMode = () => setIsDemoMode(true);
  const disableDemoMode = () => setIsDemoMode(false);

  return (
    <AuthContext.Provider
      value={{
        user,
        isDemoMode,
        isLoading,
        backendConfigured: isFirebaseConfigured,
        login,
        signup,
        signInWithProvider,
        logout,
        resetPassword,
        demoUsername,
        checkUsername,
        updateUsername,
        updateDisplayName,
        markOnboardingSeen,
        resendVerification,
        enableDemoMode,
        disableDemoMode,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
