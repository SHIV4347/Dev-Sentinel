import {
  ApiResponse,
  AuditEntry,
  ComplianceReport,
  RegistryEntry,
  RegistrySearchResult,
  SimulateGateResult,
  ViolationsSummary,
  WorkspaceAnalysis,
} from '../../types/api';

const API_BASE_URL = '/api';

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  try {
    const res = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
      },
      ...options,
    });

    if (!res.ok) {
      let errorMsg = `HTTP Error ${res.status}`;
      try {
        const errorData = await res.json();
        if (errorData?.error?.message) {
          errorMsg = errorData.error.message;
        }
      } catch {
        // use fallback HTTP status
      }
      throw new Error(errorMsg);
    }

    const json: ApiResponse<T> = await res.json();
    return json.data;
  } catch (err: any) {
    console.error(`API request failed: ${url}`, err);
    throw err;
  }
}

export const api = {
  async checkHealth(): Promise<{ status: string; service: string }> {
    return request<{ status: string; service: string }>('/health');
  },

  async getViolationsSummary(workspacePath: string = '.'): Promise<ViolationsSummary> {
    return request<ViolationsSummary>(`/violations/summary?workspace_path=${encodeURIComponent(workspacePath)}`);
  },

  async getComplianceReport(workspacePath: string = '.'): Promise<ComplianceReport> {
    return request<ComplianceReport>(`/reporter/compliance?workspace_path=${encodeURIComponent(workspacePath)}`);
  },

  async exportReport(workspacePath: string = '.', format: 'markdown' | 'html' | 'json' = 'markdown'): Promise<string> {
    const url = `${API_BASE_URL}/reporter/export?workspace_path=${encodeURIComponent(workspacePath)}&format=${format}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Export failed: ${res.statusText}`);
    return res.text();
  },

  async getRegistryComponents(
    page: number = 1,
    pageSize: number = 20,
    componentType?: string
  ): Promise<{ items: RegistryEntry[]; total: number; total_pages: number }> {
    let endpoint = `/registry/components?page=${page}&page_size=${pageSize}`;
    if (componentType) {
      endpoint += `&component_type=${componentType}`;
    }
    return request<{ items: RegistryEntry[]; total: number; total_pages: number }>(endpoint);
  },

  async searchRegistry(query: string, limit: number = 10): Promise<{ query: string; total_matches: number; results: RegistrySearchResult[] }> {
    return request<{ query: string; total_matches: number; results: RegistrySearchResult[] }>(
      `/registry/search?q=${encodeURIComponent(query)}&limit=${limit}`
    );
  },

  async indexWorkspaceRegistry(workspaceRoot: string = '.'): Promise<{ components_indexed: number; total_catalog_size: number }> {
    return request<{ components_indexed: number; total_catalog_size: number }>('/registry/index', {
      method: 'POST',
      body: JSON.stringify({ workspace_root: workspaceRoot }),
    });
  },

  async analyzeWorkspace(workspacePath: string = '.'): Promise<WorkspaceAnalysis> {
    return request<WorkspaceAnalysis>('/analyze/workspace', {
      method: 'POST',
      body: JSON.stringify({ workspace_path: workspacePath }),
    });
  },

  async getAuditLog(limit: number = 30): Promise<{ entries: AuditEntry[]; total: number }> {
    return request<{ entries: AuditEntry[]; total: number }>(`/reporter/audit-log?limit=${limit}`);
  },

  async simulateGate(payload: any): Promise<SimulateGateResult> {
    return request<SimulateGateResult>('/reporter/simulate-gate', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async listMultiAgentPlatforms(): Promise<any[]> {
    return request<any[]>('/multi-agent/platforms');
  },

  async generateRulesPreview(payload: any): Promise<any[]> {
    return request<any[]>('/multi-agent/generate', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async provisionFleetRules(payload: any): Promise<any> {
    return request<any>('/multi-agent/provision', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async auditDocs(workspacePath: string = '.'): Promise<any> {
    return request<any>(`/docs/audit?workspace_path=${encodeURIComponent(workspacePath)}`);
  },
};
