import type {
  Company,
  ComponentCategory,
  DisruptionSimulationRequest,
  DisruptionSimulationResult,
  FullGraphDataset,
  GenerationDiffResult,
  Industry,
  ProductGeneration,
  ProductLine,
  SupplyEdge,
  TierResult,
} from '../../shared/types';
import { auth } from '../lib/firebase';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {
    ...(options?.body ? { 'Content-Type': 'application/json' } : {}),
    ...((options?.headers as Record<string, string> | undefined) ?? {}),
  };

  if (auth.currentUser) {
    const idToken = await auth.currentUser.getIdToken();
    headers.Authorization = `Bearer ${idToken}`;
  }

  const res = await fetch(url, {
    ...options,
    headers,
  });
  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    const raw = await res.text().catch(() => '');
    try {
      const body = JSON.parse(raw) as { error?: string; details?: string[] };
      msg = body.details?.length ? `${body.error}: ${body.details.join('; ')}` : body.error || msg;
    } catch {
      if (raw.trim()) msg = `HTTP ${res.status}: ${raw.trim().slice(0, 140)}`;
    }
    throw new Error(msg);
  }
  return (await res.json()) as T;
}

export const api = {
  getGraph: () => request<FullGraphDataset>('/api/graph'),
  resetSeed: () => request<{ ok: boolean; dataset: FullGraphDataset }>('/api/seed/reset', { method: 'POST' }),

  createIndustry: (data: Partial<Industry>) =>
    request<Industry>('/api/industries', { method: 'POST', body: JSON.stringify(data) }),
  updateIndustry: (id: string, data: Partial<Industry>) =>
    request<Industry>(`/api/industries/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteIndustry: (id: string) =>
    request<{ deleted: string }>(`/api/industries/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  createCategory: (data: Partial<ComponentCategory>) =>
    request<ComponentCategory>('/api/categories', { method: 'POST', body: JSON.stringify(data) }),
  updateCategory: (id: string, data: Partial<ComponentCategory>) =>
    request<ComponentCategory>(`/api/categories/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCategory: (id: string) =>
    request<{ deleted: string }>(`/api/categories/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  createCompany: (data: Partial<Company>) =>
    request<Company>('/api/companies', { method: 'POST', body: JSON.stringify(data) }),
  updateCompany: (id: string, data: Partial<Company>) =>
    request<Company>(`/api/companies/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCompany: (id: string) =>
    request<{ deleted: string }>(`/api/companies/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  createProductLine: (data: Partial<ProductLine>) =>
    request<ProductLine>('/api/product-lines', { method: 'POST', body: JSON.stringify(data) }),
  updateProductLine: (id: string, data: Partial<ProductLine>) =>
    request<ProductLine>(`/api/product-lines/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteProductLine: (id: string) =>
    request<{ deleted: string }>(`/api/product-lines/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  createProductGen: (data: Partial<ProductGeneration>) =>
    request<ProductGeneration>('/api/product-generations', { method: 'POST', body: JSON.stringify(data) }),
  updateProductGen: (id: string, data: Partial<ProductGeneration>) =>
    request<ProductGeneration>(`/api/product-generations/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteProductGen: (id: string) =>
    request<{ deleted: string }>(`/api/product-generations/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  createSupplyEdge: (data: Partial<SupplyEdge>) =>
    request<SupplyEdge>('/api/supply-edges', { method: 'POST', body: JSON.stringify(data) }),
  updateSupplyEdge: (id: string, data: Partial<SupplyEdge>) =>
    request<SupplyEdge>(`/api/supply-edges/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteSupplyEdge: (id: string) =>
    request<{ deleted: string }>(`/api/supply-edges/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  getTiers: (targetType: 'generation' | 'company', targetId: string, includeInactive = false) =>
    request<TierResult>(
      `/api/analysis/tiers?targetType=${targetType}&targetId=${encodeURIComponent(targetId)}&includeInactive=${includeInactive}`,
    ),

  simulateDisruption: (payload: DisruptionSimulationRequest) =>
    request<DisruptionSimulationResult>('/api/analysis/disruption-simulate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getGenerationDiff: (fromGenId: string, toGenId: string) =>
    request<GenerationDiffResult>(
      `/api/analysis/gen-diff?fromGenId=${encodeURIComponent(fromGenId)}&toGenId=${encodeURIComponent(toGenId)}`,
    ),

  exportBundle: () =>
    request<{ tables: Record<string, string>; json: FullGraphDataset }>('/api/export/bundle'),

  importCsv: (table: string, csv: string) =>
    request<{ upserted: number; errors: string[] }>(`/api/import/csv/${encodeURIComponent(table)}`, {
      method: 'POST',
      body: JSON.stringify({ csv }),
    }),
};
