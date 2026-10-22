export type Severity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';

export interface Violation {
  rule_id: string;
  severity: Severity;
  message: string;
  file_path: string;
  line_number?: number;
  snippet?: string;
  recommendation?: string;
}

export interface HealthScore {
  score: number;
  grade: 'A+' | 'A' | 'B' | 'C' | 'D' | 'F';
  rating: string;
  deductions: Record<string, number>;
}

export interface ComplianceReport {
  generated_at: string;
  workspace_path: string;
  health_score: HealthScore;
  total_files_scanned: number;
  total_violations: number;
  by_severity: Record<string, number>;
  security_violations_count: number;
  standards_violations_count: number;
  violations: Violation[];
}

export interface ViolationsSummary {
  workspace_path: string;
  total_violations: number;
  by_severity: Record<string, number>;
  security_violations_count: number;
  standards_violations_count: number;
  violations: Violation[];
}

export interface RegistryEntry {
  id: string;
  name: string;
  component_type: 'function' | 'class' | 'hook' | 'endpoint' | 'model';
  module_path: string;
  file_path: string;
  line_number: number;
  signature: string;
  docstring?: string;
  tags: string[];
}

export interface RegistrySearchResult {
  entry: RegistryEntry;
  score: number;
  matched_tags: string[];
}

export interface WorkspaceAnalysis {
  workspace_path: string;
  total_files: number;
  languages: Record<string, number>;
  frameworks: string[];
  manifests: string[];
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta: Record<string, any>;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
}

export interface AuditEntry {
  timestamp: string;
  event_type: string;
  target_file: string;
  decision: 'allow' | 'deny' | string;
  violations_count: number;
  violations: Violation[];
}

export interface SimulateGateResult {
  decision: 'allow' | 'deny';
  reason?: string;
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

