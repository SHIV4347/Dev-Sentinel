import {
  ApiResponse,
  AuditEntry,
  AuthTokenResponse,
  ComplianceReport,
  FleetProvisionRequest,
  FleetProvisionResult,
  PlatformMetadata,
  RegistryListResponse,
  RegistrySearchResult,
  SimulateGatePayload,
  SimulateGateResult,
  UserProfile,
  WorkspaceAnalysis,
  WorkspaceDocAuditResult,
  WorkspaceItem,
} from '../types/api';

const API_BASE_URL = '/api';

export class ApiError extends Error {
  code: string;
  details?: unknown;

  constructor(message: string, code: string = 'API_ERROR', details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.details = details;
  }
}

type EngineStatusListener = (online: boolean) => void;
type AuthErrorListener = () => void;

class ApiClient {
  private isEngineOnline: boolean = true;
  private engineListeners: Set<EngineStatusListener> = new Set();
  private authErrorListeners: Set<AuthErrorListener> = new Set();

  onEngineStatusChange(listener: EngineStatusListener): () => void {
    this.engineListeners.add(listener);
    listener(this.isEngineOnline);
    return () => this.engineListeners.delete(listener);
  }

  onAuthError(listener: AuthErrorListener): () => void {
    this.authErrorListeners.add(listener);
    return () => this.authErrorListeners.delete(listener);
  }

  private setEngineStatus(online: boolean) {
    if (this.isEngineOnline !== online) {
      this.isEngineOnline = online;
      this.engineListeners.forEach((l) => l(online));
    }
  }

  private triggerAuthError() {
    this.authErrorListeners.forEach((l) => l());
  }

  getEngineStatus(): boolean {
    return this.isEngineOnline;
  }

  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = typeof window !== 'undefined'
      ? (localStorage.getItem('devsentinel_auth_token') || sessionStorage.getItem('devsentinel_auth_token'))
      : null;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...((options?.headers as Record<string, string>) || {}),
    };

    try {
      const res = await fetch(url, {
        ...options,
        headers,
      });

      // Successful request means engine is online
      this.setEngineStatus(true);

      if (res.status === 401) {
        let authMsg = 'Session expired or unauthorized';
        try {
          const errJson = await res.json();
          if (errJson?.detail) {
            authMsg = typeof errJson.detail === 'string' ? errJson.detail : JSON.stringify(errJson.detail);
          } else if (errJson?.error?.message) {
            authMsg = errJson.error.message;
          }
        } catch {
          // ignore parsing error
        }

        const isAuthEndpoint = endpoint.includes('/auth/login') ||
          endpoint.includes('/auth/register') ||
          endpoint.includes('/auth/demo-login');

        if (!isAuthEndpoint) {
          this.triggerAuthError();
        }
        throw new ApiError(authMsg, 'UNAUTHORIZED');
      }

      if (!res.ok) {
        let errorMsg = `Server error: ${res.statusText} (${res.status})`;
        let errorCode = `HTTP_${res.status}`;
        let details: unknown = undefined;

        try {
          const errorJson = await res.json();
          if (errorJson?.detail) {
            if (typeof errorJson.detail === 'string') {
              errorMsg = errorJson.detail;
            } else if (Array.isArray(errorJson.detail) && errorJson.detail[0]?.msg) {
              errorMsg = errorJson.detail[0].msg;
            } else {
              errorMsg = JSON.stringify(errorJson.detail);
            }
          } else if (errorJson?.error?.message) {
            errorMsg = errorJson.error.message;
            errorCode = errorJson.error.code || errorCode;
            details = errorJson.error.details;
          }
        } catch {
          // fallback to status text
        }

        throw new ApiError(errorMsg, errorCode, details);
      }

      const json: ApiResponse<T> = await res.json();
      return json.data;
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        throw err;
      }

      // If connection refused / network error, flag engine offline
      const message = err instanceof Error ? err.message : 'Network connection failed';
      if (message.includes('Failed to fetch') || message.includes('NetworkError') || message.includes('ECONNREFUSED')) {
        this.setEngineStatus(false);
        throw new ApiError('DevSentinel Engine is unreachable on port 8000', 'ENGINE_OFFLINE');
      }

      throw new ApiError(message, 'FETCH_ERROR');
    }
  }

  // --- HEALTH & STATUS ---
  async checkHealth(): Promise<{ status: string; service: string }> {
    return this.request<{ status: string; service: string }>('/health');
  }

  // --- COMPLIANCE REPORTER ---
  async getComplianceReport(workspacePath: string = '.'): Promise<ComplianceReport> {
    return this.request<ComplianceReport>(`/reporter/compliance?workspace_path=${encodeURIComponent(workspacePath)}`);
  }

  async exportReport(
    workspacePath: string = '.',
    format: 'markdown' | 'html' | 'json' = 'markdown'
  ): Promise<string> {
    const url = `${API_BASE_URL}/reporter/export?workspace_path=${encodeURIComponent(workspacePath)}&format=${format}`;
    const token = typeof window !== 'undefined'
      ? (localStorage.getItem('devsentinel_auth_token') || sessionStorage.getItem('devsentinel_auth_token'))
      : null;
    const res = await fetch(url, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) throw new ApiError(`Export failed: ${res.statusText}`);
    this.setEngineStatus(true);
    return res.text();
  }

  // --- SIMULATION LAB ---
  async simulateGate(payload: SimulateGatePayload): Promise<SimulateGateResult> {
    const start = performance.now();
    const result = await this.request<SimulateGateResult>('/reporter/simulate-gate', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    const latency = Math.round((performance.now() - start) * 10) / 10;
    return {
      ...result,
      latency_ms: latency,
    };
  }

  // --- COMPONENT REGISTRY ---
  async getRegistryComponents(
    page: number = 1,
    pageSize: number = 20,
    componentType?: string
  ): Promise<RegistryListResponse> {
    let endpoint = `/registry/components?page=${page}&page_size=${pageSize}`;
    if (componentType) {
      endpoint += `&component_type=${encodeURIComponent(componentType)}`;
    }
    return this.request<RegistryListResponse>(endpoint);
  }

  async searchRegistry(query: string, limit: number = 10): Promise<{ query: string; total_matches: number; results: RegistrySearchResult[] }> {
    return this.request<{ query: string; total_matches: number; results: RegistrySearchResult[] }>(
      `/registry/search?q=${encodeURIComponent(query)}&limit=${limit}`
    );
  }

  async indexWorkspaceRegistry(workspaceRoot: string = '.'): Promise<{ components_indexed: number; total_catalog_size: number }> {
    return this.request<{ components_indexed: number; total_catalog_size: number }>('/registry/index', {
      method: 'POST',
      body: JSON.stringify({ workspace_root: workspaceRoot }),
    });
  }

  // --- DOCS HEALTH & DRIFT ---
  async auditDocs(workspacePath: string = '.'): Promise<WorkspaceDocAuditResult> {
    return this.request<WorkspaceDocAuditResult>(`/docs/audit?workspace_path=${encodeURIComponent(workspacePath)}`);
  }

  // --- WORKSPACE & AUDIT ---
  async analyzeWorkspace(workspacePath: string = '.'): Promise<WorkspaceAnalysis> {
    return this.request<WorkspaceAnalysis>('/analyze/workspace', {
      method: 'POST',
      body: JSON.stringify({ workspace_path: workspacePath }),
    });
  }

  async getAuditLog(limit: number = 30): Promise<{ entries: AuditEntry[]; total: number }> {
    return this.request<{ entries: AuditEntry[]; total: number }>(`/reporter/audit-log?limit=${limit}`);
  }

  // --- MULTI-AGENT PLATFORMS ---
  async listMultiAgentPlatforms(): Promise<PlatformMetadata[]> {
    return this.request<PlatformMetadata[]>('/multi-agent/platforms');
  }

  async generateRulesPreview(payload: {
    target_path: string;
    project_name: string;
    platforms?: string[];
    include_ci?: boolean;
  }): Promise<any[]> {
    return this.request<any[]>('/multi-agent/generate', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async provisionFleetRules(payload: FleetProvisionRequest): Promise<FleetProvisionResult> {
    return this.request<FleetProvisionResult>('/multi-agent/provision', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // --- AUTHENTICATION ---
  async login(payload: { email: string; password: string }): Promise<AuthTokenResponse> {
    return this.request<AuthTokenResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async register(payload: {
    email: string;
    password: string;
    name: string;
    role: string;
    workspace: string;
  }): Promise<AuthTokenResponse> {
    return this.request<AuthTokenResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async demoLogin(demoId: string): Promise<AuthTokenResponse> {
    return this.request<AuthTokenResponse>('/auth/demo-login', {
      method: 'POST',
      body: JSON.stringify({ demo_id: demoId }),
    });
  }

  async getMe(): Promise<UserProfile> {
    return this.request<UserProfile>('/auth/me');
  }

  async getWorkspaces(): Promise<WorkspaceItem[]> {
    return this.request<WorkspaceItem[]>('/auth/workspaces');
  }

  async createWorkspace(payload: { name: string; path: string }): Promise<WorkspaceItem> {
    return this.request<WorkspaceItem>('/auth/workspaces', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async activateWorkspace(workspaceId: string): Promise<WorkspaceItem> {
    return this.request<WorkspaceItem>(`/auth/workspaces/${encodeURIComponent(workspaceId)}/activate`, {
      method: 'POST',
    });
  }
}

export const apiClient = new ApiClient();
export const api = apiClient; // For backwards compatibility
