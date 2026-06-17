import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { AppInfo, AppGraph } from '../mocks/handlers';

// Base API fetch helper with built-in error handling
async function apiFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    throw new Error(response.statusText || `Request failed with status ${response.status}`);
  }

  return response.json() as Promise<T>;
}

// API functions
export const api = {
  getApps: () => apiFetch<AppInfo[]>('/api/apps'),
  
  getAppGraph: (appId: string) => apiFetch<AppGraph>(`/api/apps/${appId}/graph`),
  
  updateAppGraph: (appId: string, graph: AppGraph) => 
    apiFetch<{ success: boolean }>(`/api/apps/${appId}/graph`, {
      method: 'PUT',
      body: JSON.stringify(graph),
    }),

  getSimulatorError: () => apiFetch<{ simulateError: boolean }>('/api/simulator/error'),

  toggleSimulatorError: (error: boolean) => 
    apiFetch<{ success: boolean; simulateError: boolean }>('/api/simulator/error', {
      method: 'POST',
      body: JSON.stringify({ error }),
    }),
};

// React Query Custom Hooks
export function useAppsQuery() {
  return useQuery<AppInfo[], Error>({
    queryKey: ['apps'],
    queryFn: api.getApps,
    retry: 1, // Only retry once to make errors snappier to test
  });
}

export function useAppGraphQuery(appId: string) {
  return useQuery<AppGraph, Error>({
    queryKey: ['graph', appId],
    queryFn: () => api.getAppGraph(appId),
    enabled: !!appId,
    retry: 1,
  });
}

export function useUpdateGraphMutation(appId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (graph: AppGraph) => api.updateAppGraph(appId, graph),
    onSuccess: () => {
      // Invalidate the graph query to refetch fresh data
      queryClient.invalidateQueries({ queryKey: ['graph', appId] });
    },
  });
}

export function useSimulatorErrorQuery() {
  return useQuery({
    queryKey: ['simulatorError'],
    queryFn: api.getSimulatorError,
  });
}

export function useToggleSimulatorErrorMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.toggleSimulatorError,
    onSuccess: () => {
      // Invalidate queries to trigger loading state / error states immediately
      queryClient.invalidateQueries({ queryKey: ['apps'] });
      queryClient.invalidateQueries({ queryKey: ['graph'] });
      queryClient.invalidateQueries({ queryKey: ['simulatorError'] });
    },
  });
}
