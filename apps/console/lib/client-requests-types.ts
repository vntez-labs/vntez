/** UI projection of an app row used by the registration status view. */
export interface ClientRequestRecord {
  id: string;
  user_id: string | null;
  applicant_name: string;
  applicant_email: string;
  project_name: string;
  project_idea: string;
  project_website: string | null;
  requested_redirect_uris: string[];
  status: "pending" | "approved" | "rejected";
  created_at: string;
}
