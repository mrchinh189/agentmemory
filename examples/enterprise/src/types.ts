export type UseCaseId =
  | "dev-assistant"
  | "customer-support"
  | "knowledge-base"
  | "sales-crm";

export interface SearchHit {
  id?: string;
  score?: number;
  content?: string;
  type?: string;
  concepts?: string[];
  files?: string[];
  [k: string]: unknown;
}

export interface SearchResponse {
  results?: SearchHit[];
  hits?: SearchHit[];
  [k: string]: unknown;
}

export interface RememberInput {
  content: string;
  type?: string;
  concepts?: string[];
  files?: string[];
}

export interface ObserveInput {
  hookType:
    | "PreToolUse"
    | "PostToolUse"
    | "UserPromptSubmit"
    | "Notification"
    | "SessionEnd";
  sessionId: string;
  project: string;
  cwd: string;
  timestamp?: string;
  data?: unknown;
}
