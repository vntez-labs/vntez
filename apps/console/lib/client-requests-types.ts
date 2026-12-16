/** UI projection of a pending or reviewed row in public.apps. */
export interface ClientRequestRecord {
  id: string;
  user_id: string | null;
  applicant_name: string;
  applicant_email: string;
  project_name: string;
  project_idea: string;
  project_website: string | null;
  requested_redirect_uris: string[];
  status: "pending" | "active" | "rejected" | "draft";
  created_at: string;
}
