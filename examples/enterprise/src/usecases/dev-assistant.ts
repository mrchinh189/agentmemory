import { AgentMemoryClient } from "../client.ts";

const PROJECT = "enterprise.dev-assistant";

const SEED = [
  {
    content:
      "Stack chuẩn của team: Node 20, TypeScript 5.4, Fastify 4, PostgreSQL 16, Redis 7. Triển khai bằng Docker + Fly.io.",
    type: "convention",
    concepts: ["stack", "node", "typescript", "fastify", "postgres"],
    files: ["package.json", "tsconfig.json"],
  },
  {
    content:
      "Quy ước commit: Conventional Commits (feat:, fix:, chore:, docs:). Branch theo dạng feature/<jira-id>-<slug>.",
    type: "convention",
    concepts: ["git", "commit", "branch"],
  },
  {
    content:
      "Auth dùng `jose` middleware ở src/middleware/auth.ts. Chọn `jose` thay vì `jsonwebtoken` vì tương thích Edge runtime.",
    type: "decision",
    concepts: ["auth", "jwt", "jose", "edge"],
    files: ["src/middleware/auth.ts"],
  },
  {
    content:
      "Bug lặp lại: khi DB pool < 5 sẽ timeout ở giờ cao điểm. Đã chốt pool min=10, max=40.",
    type: "bug",
    concepts: ["postgres", "pool", "timeout", "performance"],
  },
  {
    content:
      "Code review yêu cầu: mọi PR phải có test (>=80% coverage cho file mới), screenshot UI, và mô tả rollback plan.",
    type: "convention",
    concepts: ["pr", "review", "test", "coverage"],
  },
];

export const devAssistant = {
  id: "dev-assistant" as const,
  project: PROJECT,
  label: "Trợ lý dev nội bộ",
  description:
    "Bộ nhớ chung cho team kỹ thuật: kiến trúc, quy ước code, bug đã gặp, quyết định kỹ thuật.",

  async seed(client: AgentMemoryClient): Promise<number> {
    for (const item of SEED) {
      await client.remember(item);
    }
    return SEED.length;
  },

  async ask(client: AgentMemoryClient, query: string) {
    return client.search({ query, project: PROJECT, limit: 5, format: "compact" });
  },

  examples: [
    "Stack của team là gì?",
    "Quy ước commit ra sao?",
    "Vì sao chọn jose thay vì jsonwebtoken?",
    "DB pool nên đặt bao nhiêu?",
  ],
};
