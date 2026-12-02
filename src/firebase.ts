import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export const ADMIN_CLOUD_EMAIL = 'ansorif711@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

testConnection();

googleProvider.setCustomParameters({ prompt: 'select_account' });

export function signInCloudWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function signOutCloud() {
  return firebaseSignOut(auth);
}

export function formatFirebaseCloudError(err: unknown, isIndo: boolean = true): string {
  const code = typeof err === 'object' && err !== null && 'code' in err ? String((err as { code?: string }).code) : '';
  const message = err instanceof Error ? err.message : String(err || '');

  if (code === 'auth/popup-blocked') {
    return isIndo
      ? 'Pop-up login Google diblokir oleh browser. Mohon izinkan pop-up untuk situs ini (ikon di bilah alamat) atau buka di tab baru lalu klik lagi.'
      : 'Google sign-in pop-up was blocked by your browser. Please allow pop-ups for this site and click again.';
  }
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return isIndo
      ? 'Jendela login Google ditutup sebelum selesai. Klik "Hubungkan Sync Cloud" lagi dan pilih akun Google Anda.'
      : 'Google sign-in window was closed before completing. Click Enable Cloud Sync again to retry.';
  }
  if (code === 'auth/unauthorized-domain') {
    const host = typeof window !== 'undefined' ? window.location.hostname : '';
    return isIndo
      ? `Domain "${host}" belum diizinkan di Firebase Authentication. Tambahkan "${host}" di Firebase Console → Authentication → Settings → Authorized domains.`
      : `Domain "${host}" is not authorized in Firebase Authentication. Add it under Authorized domains in Firebase Console.`;
  }
  if (code === 'auth/network-request-failed') {
    return isIndo
      ? 'Koneksi jaringan terganggu saat menghubungi Google. Periksa internet Anda lalu coba lagi.'
      : 'Network error while connecting to Google. Check your connection and try again.';
  }
  if (message.includes('PERMISSION_DENIED') || code === 'permission-denied') {
    return isIndo
      ? `Akses Firestore ditolak. Pastikan Anda login Google memakai akun Admin (${ADMIN_CLOUD_EMAIL}).`
      : `Firestore permission denied. Ensure you sign in with the Admin Google account (${ADMIN_CLOUD_EMAIL}).`;
  }
  return isIndo
    ? `Gagal menghubungkan Sync Cloud: ${code || message || 'Terjadi kesalahan tidak dikenal.'}`
    : `Failed to connect Cloud Sync: ${code || message || 'Unknown error.'}`;
}

