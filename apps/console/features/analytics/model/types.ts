export interface AnalyticsProject {
  id: string;
  app_id: string;
  name: string;
  status: "active" | "disabled";
  timezone: string;
  created_at: string;
}

export interface AnalyticsProjectKey {
  id: string;
  key_prefix: string;
  kind: "public";
  scopes: string[];
  created_at: string;
  expires_at: string | null;
  revoked_at: string | null;
}

export interface AnalyticsProjectResponse {
  applicationId: string;
  project: AnalyticsProject | null;
  keys: AnalyticsProjectKey[];
}

export interface AnalyticsCreateResponse {
  applicationId: string;
  project: AnalyticsProject;
  key: string | null;
}
