export interface TelegramSubscriber {
  chat_id: number | string;
  email: string;
  user_id?: string | null;
  username?: string;
  first_name?: string;
  last_name?: string;
  joined_at: string;
  status: "active" | "blocked" | "pending";
  tags?: string[];
}

export type WorkerHealthStatus =
  | "loading"
  | "healthy"
  | "stale"
  | "unknown"
  | "failed";

export interface WorkerHealth {
  status: WorkerHealthStatus;
  checkedAt: string | null;
  endpoint: string;
  message?: string;
  httpStatus?: number;
}

export interface BroadcastPayload {
  message: string;
  parse_mode?: "HTML" | "Markdown" | "MarkdownV2";
  target_group?: "all" | "active" | "admin";
}
