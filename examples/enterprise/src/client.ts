import type {
  ObserveInput,
  RememberInput,
  SearchHit,
  SearchResponse,
} from "./types.ts";

export interface ClientOptions {
  baseUrl?: string;
  secret?: string;
  timeoutMs?: number;
}

export class AgentMemoryClient {
  private readonly baseUrl: string;
  private readonly secret?: string;
  private readonly timeoutMs: number;

  constructor(opts: ClientOptions = {}) {
    this.baseUrl = (
      opts.baseUrl ??
      process.env.AGENTMEMORY_URL ??
      "http://127.0.0.1:3111"
    ).replace(/\/+$/, "");
    this.secret = opts.secret ?? process.env.AGENTMEMORY_SECRET ?? undefined;
    this.timeoutMs = opts.timeoutMs ?? 15_000;
  }

  async health(): Promise<unknown> {
    return this.request("GET", "/agentmemory/health");
  }

  async observe(input: ObserveInput): Promise<unknown> {
    const payload = {
      ...input,
      timestamp: input.timestamp ?? new Date().toISOString(),
    };
    return this.request("POST", "/agentmemory/observe", payload);
  }

  async remember(input: RememberInput): Promise<unknown> {
    return this.request("POST", "/agentmemory/remember", input);
  }

  async search(args: {
    query: string;
    project?: string;
    limit?: number;
    format?: "full" | "compact" | "narrative";
    tokenBudget?: number;
  }): Promise<SearchHit[]> {
    const body: Record<string, unknown> = { query: args.query };
    if (args.project) body.project = args.project;
    if (args.limit) body.limit = args.limit;
    if (args.format) body.format = args.format;
    if (args.tokenBudget) body.token_budget = args.tokenBudget;
    const res = (await this.request(
      "POST",
      "/agentmemory/search",
      body,
    )) as SearchResponse;
    return res.results ?? res.hits ?? [];
  }

  async smartSearch(args: {
    query: string;
    project?: string;
    limit?: number;
  }): Promise<SearchHit[]> {
    const res = (await this.request("POST", "/agentmemory/smart-search", {
      query: args.query,
      project: args.project,
      limit: args.limit ?? 5,
    })) as SearchResponse;
    return res.results ?? res.hits ?? [];
  }

  async context(args: {
    sessionId: string;
    project: string;
    budget?: number;
  }): Promise<unknown> {
    return this.request("POST", "/agentmemory/context", args);
  }

  async startSession(args: {
    sessionId: string;
    project: string;
    cwd: string;
  }): Promise<unknown> {
    return this.request("POST", "/agentmemory/session/start", {
      ...args,
      timestamp: new Date().toISOString(),
    });
  }

  async endSession(args: { sessionId: string }): Promise<unknown> {
    return this.request("POST", "/agentmemory/session/end", args);
  }

  async teamShare(args: {
    itemId: string;
    note?: string;
  }): Promise<unknown> {
    return this.request("POST", "/agentmemory/team/share", args);
  }

  async teamFeed(): Promise<unknown> {
    return this.request("GET", "/agentmemory/team/feed");
  }

  async profile(): Promise<unknown> {
    return this.request("GET", "/agentmemory/profile");
  }

  private async request(
    method: "GET" | "POST",
    path: string,
    body?: unknown,
  ): Promise<unknown> {
    const url = `${this.baseUrl}${path}`;
    const headers: Record<string, string> = {
      "content-type": "application/json",
      accept: "application/json",
    };
    if (this.secret) headers.authorization = `Bearer ${this.secret}`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const res = await fetch(url, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller.signal,
      });
      const text = await res.text();
      const parsed = text ? safeJson(text) : null;
      if (!res.ok) {
        const detail =
          (parsed && typeof parsed === "object" && "error" in parsed
            ? (parsed as { error: unknown }).error
            : null) ?? text;
        throw new Error(
          `${method} ${path} failed (${res.status}): ${String(detail)}`,
        );
      }
      return parsed;
    } finally {
      clearTimeout(timer);
    }
  }
}

function safeJson(s: string): unknown {
  try {
    return JSON.parse(s);
  } catch {
    return s;
  }
}
