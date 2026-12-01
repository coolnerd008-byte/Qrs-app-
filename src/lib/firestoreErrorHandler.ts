import { auth } from './firebase';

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
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errorMessage = error instanceof Error ? error.message : String(error);
  
  if (errorMessage.includes('Quota limit exceeded')) {
    try {
      localStorage.setItem('firestore_quota_exceeded', Date.now().toString());
    } catch (e) {
      // Ignore
    }
  }

  const errInfo: FirestoreErrorInfo = {
    error: errorMessage,
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  if (!errorMessage.includes('Quota limit exceeded')) {
    throw new Error(JSON.stringify(errInfo));
  }
}

export function isQuotaExceeded(): boolean {
  const lastExceeded = localStorage.getItem('firestore_quota_exceeded');
  if (!lastExceeded) return false;
  
  // Reset after 4 hours (quota often resets or we might want to try again)
  if (Date.now() - parseInt(lastExceeded) > 14400000) {
    localStorage.removeItem('firestore_quota_exceeded');
    return false;
  }
  return true;
}
