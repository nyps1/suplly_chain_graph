import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import fs from 'node:fs';
import path from 'node:path';
import type { FullGraphDataset } from '../shared/types.ts';
import { buildSeedDataset, SEED_VERSION } from './seed.ts';

interface FirebaseAppletConfig {
  projectId: string;
  firestoreDatabaseId: string;
}

function loadFirebaseConfig(): FirebaseAppletConfig {
  const candidates = [
    path.resolve(process.cwd(), 'firebase-applet-config.json'),
    path.resolve(path.dirname(new URL(import.meta.url).pathname), '../firebase-applet-config.json'),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      return JSON.parse(fs.readFileSync(p, 'utf8')) as FirebaseAppletConfig;
    }
  }
  throw new Error('Missing firebase-applet-config.json');
}

const firebaseConfig = loadFirebaseConfig();

const adminApp =
  getApps()[0] ??
  initializeApp({
    projectId: firebaseConfig.projectId,
  });

export const adminAuth = getAuth(adminApp);
export const firestoreDb = getFirestore(adminApp, firebaseConfig.firestoreDatabaseId);

const CATALOG_COLLECTION = 'catalog_datasets';
const CATALOG_DOC_ID = 'taiwan_13_industries';
const WORKSPACES_COLLECTION = 'workspaces';

export interface VerifiedCaller {
  uid: string;
  email: string;
}

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function verifyBearerHeader(authHeader: string | undefined): Promise<VerifiedCaller> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new HttpError(401, '請先使用 Google 帳號登入後再儲存變更');
  }
  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken) {
    throw new HttpError(401, '缺少登入憑證，請重新登入');
  }
  try {
    const decoded = await adminAuth.verifyIdToken(idToken);
    return {
      uid: decoded.uid,
      email: decoded.email ?? '',
    };
  } catch {
    throw new HttpError(401, '登入憑證無效或已過期，請重新使用 Google 登入');
  }
}

export async function optionalBearerHeader(
  authHeader: string | undefined,
): Promise<VerifiedCaller | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return verifyBearerHeader(authHeader);
}

function normalizeDataset(raw: Partial<FullGraphDataset>): FullGraphDataset {
  return {
    industries: Array.isArray(raw.industries) ? raw.industries : [],
    component_categories: Array.isArray(raw.component_categories) ? raw.component_categories : [],
    companies: Array.isArray(raw.companies) ? raw.companies : [],
    product_lines: Array.isArray(raw.product_lines) ? raw.product_lines : [],
    product_generations: Array.isArray(raw.product_generations) ? raw.product_generations : [],
    supply_edges: Array.isArray(raw.supply_edges) ? raw.supply_edges : [],
  };
}

let catalogSeedInFlight: Promise<FullGraphDataset> | null = null;

/**
 * Loads the baseline 13-industry catalog from Firestore (`catalog_datasets/taiwan_13_industries`),
 * seeding it into Firestore on first boot or version bump.
 */
export async function ensurePublicCatalog(): Promise<FullGraphDataset> {
  const ref = firestoreDb.collection(CATALOG_COLLECTION).doc(CATALOG_DOC_ID);
  const snap = await ref.get();
  if (snap.exists) {
    const data = snap.data() as (Partial<FullGraphDataset> & { version?: string }) | undefined;
    if (data && data.version === SEED_VERSION && (data.industries?.length ?? 0) > 0) {
      return normalizeDataset(data);
    }
  }

  if (!catalogSeedInFlight) {
    catalogSeedInFlight = (async () => {
      const seed = buildSeedDataset();
      const now = new Date().toISOString();
      await ref.set({
        version: SEED_VERSION,
        ...seed,
        updatedAt: now,
      });
      return seed;
    })().finally(() => {
      catalogSeedInFlight = null;
    });
  }

  return catalogSeedInFlight;
}

/**
 * Reads the authenticated user's personal Firestore workspace (`workspaces/{uid}`),
 * initializing it from the Firestore catalog on first sign-in.
 */
export async function getOrInitUserWorkspace(caller: VerifiedCaller): Promise<FullGraphDataset> {
  const ref = firestoreDb.collection(WORKSPACES_COLLECTION).doc(caller.uid);
  const snap = await ref.get();
  if (snap.exists) {
    const data = snap.data() as (Partial<FullGraphDataset> & { ownerId?: string }) | undefined;
    if (data && data.ownerId && data.ownerId !== caller.uid) {
      throw new HttpError(403, '無權限存取此工作區');
    }
    if (data && (data.industries?.length ?? 0) > 0) {
      return normalizeDataset(data);
    }
  }

  const catalog = await ensurePublicCatalog();
  const now = new Date().toISOString();
  await ref.set({
    ownerId: caller.uid,
    ownerEmail: caller.email,
    version: SEED_VERSION,
    ...catalog,
    createdAt: now,
    updatedAt: now,
  });
  return catalog;
}

/**
 * Persists the user's updated graph dataset to Firestore (`workspaces/{uid}`)
 * with strict caller ownership verification.
 */
export async function saveUserWorkspace(
  caller: VerifiedCaller,
  dataset: FullGraphDataset,
): Promise<FullGraphDataset> {
  const ref = firestoreDb.collection(WORKSPACES_COLLECTION).doc(caller.uid);
  const snap = await ref.get();
  const now = new Date().toISOString();
  let createdAt = now;

  if (snap.exists) {
    const existing = snap.data() as { ownerId?: string; createdAt?: string } | undefined;
    if (existing?.ownerId && existing.ownerId !== caller.uid) {
      throw new HttpError(403, '無權限修改此工作區');
    }
    if (existing?.createdAt) {
      createdAt = existing.createdAt;
    }
  }

  const normalized = normalizeDataset(dataset);
  await ref.set({
    ownerId: caller.uid,
    ownerEmail: caller.email,
    version: SEED_VERSION,
    ...normalized,
    createdAt,
    updatedAt: now,
  });
  return normalized;
}

/**
 * Resets the user's workspace back to the latest Firestore baseline catalog.
 */
export async function resetUserWorkspace(caller: VerifiedCaller): Promise<FullGraphDataset> {
  const catalog = await ensurePublicCatalog();
  return saveUserWorkspace(caller, catalog);
}
