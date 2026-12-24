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

export interface AppAnalyticsProject {
  id: string;
  app_id: string;
  name: string;
  status: "active" | "disabled";
  timezone: string;
  created_at: string;
}

export interface AppAnalyticsOverview {
  unique_visitors: number;
  new_visitors: number;
  returning_visitors: number;
  dau: number;
  wau: number;
  mau: number;
  sessions: number;
  page_views: number;
  events: number;
  pages_per_session: number | null;
  engagement_rate: number | null;
  bounce_rate: number | null;
  stickiness: number | null;
  visitor_growth_rate: number | null;
  average_session_duration_seconds: number | null;
}

export interface AppAnalyticsRetentionRow {
  cohort_date: string;
  cohort_size: number;
  d1_retained: number | null;
  d1_rate: number | null;
  d7_retained: number | null;
  d7_rate: number | null;
  d30_retained: number | null;
  d30_rate: number | null;
}

export interface AppAnalyticsTimeseriesRow {
  local_date: string;
  active_visitors: number;
  sessions: number;
  page_views: number;
  events: number;
}

export interface AppAnalyticsPageRow {
  path: string;
  views: number;
  visitors: number;
  entry_sessions: number;
  exit_sessions: number;
  not_found_views: number;
}

export interface AppAnalyticsEventRow {
  event_name: string;
  events: number;
  visitors: number;
  last_seen_at: string | null;
}

export interface AppAnalyticsReports {
  overview: AppAnalyticsOverview;
  timeseries: AppAnalyticsTimeseriesRow[];
  pages: AppAnalyticsPageRow[];
  events: AppAnalyticsEventRow[];
  retention: AppAnalyticsRetentionRow[];
}

export interface AppAnalyticsResponse {
  project: AppAnalyticsProject | null;
  keys: AnalyticsProjectKey[];
  reports: AppAnalyticsReports | null;
}

export interface AppAnalyticsKeyResponse {
  key: { key: string; key_prefix: string };
}
