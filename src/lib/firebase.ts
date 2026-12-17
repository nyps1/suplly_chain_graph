import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type Unsubscribe as AuthUnsubscribe,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getFirestore,
  onSnapshot,
  query,
  setDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { FullGraphDataset, SavedAnalysis } from '../../shared/types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
} as const;

export type OperationType = (typeof OperationType)[keyof typeof OperationType];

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
    providerInfo?: { providerId?: string | null; email?: string | null }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const u = auth.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: u?.uid,
      email: u?.email,
      emailVerified: u?.emailVerified,
      isAnonymous: u?.isAnonymous,
      tenantId: u?.tenantId,
      providerInfo:
        u?.providerData?.map((p) => ({
          providerId: p.providerId,
          email: p.email,
        })) || [],
    },
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export interface GoogleSignInOutcome {
  user: User | null;
  needsExternalBrowser?: boolean;
  standaloneUrl?: string;
  errorMessage?: string;
}

export function getStandaloneBrowserUrl(): string {
  const url = new URL(window.location.href);
  if (url.hostname === '127.0.0.1') {
    url.hostname = 'localhost';
  }
  return url.toString();
}

export function isEmbeddedIframe(): boolean {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

/**
 * Google Sign-In using signInWithPopup only (with 127.0.0.1 -> localhost redirect guard
 * and embedded iframe / popup-blocked external-browser fallback).
 */
export async function signInWithGoogle(): Promise<GoogleSignInOutcome> {
  const standaloneUrl = new URL(window.location.href);
  if (standaloneUrl.hostname === '127.0.0.1') {
    standaloneUrl.hostname = 'localhost';
    window.location.replace(standaloneUrl.toString());
    return { user: null };
  }

  try {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const cred = await signInWithPopup(auth, provider);
    return { user: cred.user };
  } catch (err) {
    const code = (err as { code?: string })?.code ?? '';
    if (
      isEmbeddedIframe() ||
      code === 'auth/popup-blocked' ||
      code === 'auth/popup-closed-by-user' ||
      code === 'auth/cancelled-popup-request' ||
      code === 'auth/unauthorized-domain'
    ) {
      return {
        user: null,
        needsExternalBrowser: true,
        standaloneUrl: standaloneUrl.toString(),
        errorMessage:
          code === 'auth/unauthorized-domain'
            ? '登入網域尚未生效（新部署請等候約 60 秒後重整再試），或點下方於獨立瀏覽器開啟。'
            : '瀏覽器封鎖了登入彈窗或處於內嵌預覽視窗，請點下方「在新視窗開啟以登入 Google」。',
      };
    }
    return {
      user: null,
      errorMessage: err instanceof Error ? err.message : 'Google 登入失敗，請稍後再試',
    };
  }
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export function subscribeAuthState(cb: (user: User | null) => void): AuthUnsubscribe {
  return onAuthStateChanged(auth, cb);
}

/**
 * Real-time cross-device workspace listener (`workspaces/{uid}`),
 * attached strictly after auth state resolves to a signed-in user.
 */
export function subscribeUserWorkspace(
  uid: string,
  onDataset: (dataset: FullGraphDataset) => void,
  onError?: (err: unknown) => void,
): Unsubscribe {
  const docPath = `workspaces/${uid}`;
  return onSnapshot(
    doc(db, 'workspaces', uid),
    (snap) => {
      if (!snap.exists()) return;
      const data = snap.data() as Partial<FullGraphDataset>;
      if (!Array.isArray(data.industries)) return;
      onDataset({
        industries: data.industries ?? [],
        component_categories: data.component_categories ?? [],
        companies: data.companies ?? [],
        product_lines: data.product_lines ?? [],
        product_generations: data.product_generations ?? [],
        supply_edges: data.supply_edges ?? [],
      });
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.GET, docPath);
      } catch (wrapped) {
        onError?.(wrapped);
      }
    },
  );
}

/**
 * Real-time listener for owner-scoped saved analyses (`saved_analyses` where ownerId == uid).
 */
export function subscribeSavedAnalyses(
  uid: string,
  onList: (items: SavedAnalysis[]) => void,
  onError?: (err: unknown) => void,
): Unsubscribe {
  const q = query(collection(db, 'saved_analyses'), where('ownerId', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      const items: SavedAnalysis[] = snap.docs
        .map((d): SavedAnalysis => {
          const data = d.data() as Omit<SavedAnalysis, 'id'>;
          const kind: SavedAnalysis['kind'] = data.kind === 'tier' ? 'tier' : 'disruption';
          const targetType: SavedAnalysis['targetType'] =
            data.targetType === 'company' || data.targetType === 'generation'
              ? data.targetType
              : '';
          return {
            id: d.id,
            ownerId: String(data.ownerId ?? ''),
            title: String(data.title ?? ''),
            kind,
            targetType,
            targetId: String(data.targetId ?? ''),
            companyIds: Array.isArray(data.companyIds) ? data.companyIds.map(String) : [],
            genIds: Array.isArray(data.genIds) ? data.genIds.map(String) : [],
            filterIndustryId: String(data.filterIndustryId ?? ''),
            notes: String(data.notes ?? ''),
            createdAt: String(data.createdAt ?? ''),
            updatedAt: String(data.updatedAt ?? ''),
          };
        })
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      onList(items);
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, 'saved_analyses');
      } catch (wrapped) {
        onError?.(wrapped);
      }
    },
  );
}

/**
 * Saves an analysis bookmark directly to `saved_analyses/{id}` via the Web SDK
 * with client-side field validation matching `firebase-blueprint.json` and `firestore.rules`.
 */
export async function saveAnalysisBookmark(
  uid: string,
  input: {
    title: string;
    kind: 'disruption' | 'tier';
    targetType: '' | 'company' | 'generation';
    targetId: string;
    companyIds: string[];
    genIds: string[];
    filterIndustryId: string;
    notes: string;
  },
): Promise<SavedAnalysis> {
  const id = `ana_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const now = new Date().toISOString();
  const payload: Omit<SavedAnalysis, 'id'> = {
    ownerId: uid,
    title: input.title.trim().slice(0, 120) || '未命名分析書籤',
    kind: input.kind,
    targetType: input.targetType,
    targetId: input.targetId.slice(0, 100),
    companyIds: input.companyIds.slice(0, 30),
    genIds: input.genIds.slice(0, 30),
    filterIndustryId: input.filterIndustryId.slice(0, 100),
    notes: input.notes.trim().slice(0, 500),
    createdAt: now,
    updatedAt: now,
  };
  const docPath = `saved_analyses/${id}`;
  try {
    await setDoc(doc(db, 'saved_analyses', id), payload);
    return { id, ...payload };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, docPath);
  }
}

export async function deleteAnalysisBookmark(id: string): Promise<void> {
  const docPath = `saved_analyses/${id}`;
  try {
    await deleteDoc(doc(db, 'saved_analyses', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, docPath);
  }
}
