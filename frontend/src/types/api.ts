/**
 * DevSentinel Strictly Typed API Models matching live FastAPI backend.
 */

export type Severity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';

export type HealthGrade = 'A+' | 'A' | 'B' | 'C' | 'D' | 'F';

export interface Violation {
  rule_id: string;
  message: string;
  severity: Severity;
  file_path: string;
  line_number: number | null;
  column_number: number | null;
  snippet: string | null;
  recommendation: string | null;
}

export interface HealthScore {
  score: number;
  grade: HealthGrade;
  rating: string;
  deductions: Record<string, number>;
}

export interface ComplianceReport {
  generated_at: string;
  workspace_path: string;
  health_score: HealthScore;
  total_files_scanned: number;
  total_violations: number;
  by_severity: Record<Severity, number>;
  security_violations_count: number;
  standards_violations_count: number;
  violations: Violation[];
  is_empty_workspace?: boolean;
}

export interface WorkspaceItem {
  id: string;
  name: string;
  path: string;
  is_active: boolean;
}

export interface RegistryEntry {
  id: string;
  name: string;
  component_type: 'function' | 'class' | 'hook' | 'endpoint' | 'model';
  module_path: string;
  file_path: string;
  line_number: number;
  signature: string;
  docstring: string | null;
  tags: string[];
}

export interface RegistrySearchResult {
  entry: RegistryEntry;
  score: number;
  matched_tags: string[];
}

export interface RegistryListResponse {
  items: RegistryEntry[];
  total: number;
  total_pages: number;
}

export interface SimulateGatePayload {
  toolCall: {
    name: string;
    args: {
      TargetFile?: string;
      CodeContent?: string;
      command?: string;
      [key: string]: unknown;
    };
  };
}

export interface SimulateGateResult {
  decision: 'allow' | 'deny';
  reason?: string;
  latency_ms?: number;
}

export interface PlatformMetadata {
  id: string;
  name: string;
  description: string;
  rules_file: string;
  hook_support: string;
  badge: string;
}

export interface AgentRuleFile {
  path: string;
  content: string;
  description: string;
  platform: string;
}

export interface FleetProvisionRequest {
  target_path: string;
  project_name: string;
  platforms: string[];
  include_ci?: boolean;
}

export interface FleetProvisionResult {
  target_path: string;
  created_files: string[];
  platforms_configured: string[];
  success: boolean;
  message: string;
}

export type DocFreshnessStatus = 'fresh' | 'stale' | 'missing' | 'orphaned';

export interface DocAuditItem {
  source_path: string;
  doc_path: string | null;
  source_mtime: number | null;
  doc_mtime: number | null;
  status: DocFreshnessStatus;
  gap_seconds: number | null;
  gap_description: string | null;
  recommendation: string | null;
}

export interface WorkspaceDocAuditResult {
  workspace_path: string;
  items: DocAuditItem[];
  fresh_count: number;
  stale_count: number;
  missing_count: number;
  orphaned_count: number;
  overall_health: string;
  changelog_updated: boolean;
}

export interface WorkspaceAnalysis {
  workspace_path: string;
  total_files: number;
  languages: Record<string, number>;
  frameworks: string[];
  manifests: string[];
}

export interface AuditEntry {
  timestamp: string;
  event_type: string;
  target_file: string;
  decision: 'allow' | 'deny' | string;
  violations_count: number;
  violations: Violation[];
  tool?: string;
}

export type UserRole = 'Lead Architect' | 'Security Officer' | 'AI Engineer' | 'Guest Developer';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  workspace: string;
  avatarUrl?: string;
  isDemo?: boolean;
  created_at?: string;
}

export interface AuthTokenResponse {
  access_token: string;
  token_type?: string;
  user: UserProfile;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta: {
    request_id?: string;
    timestamp?: string;
  };
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}
