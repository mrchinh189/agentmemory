import { AgentMemoryClient } from "../client.ts";

const PROJECT = "enterprise.knowledge-base";

const SEED = [
  {
    content:
      "SOP onboarding nhân sự mới: ngày 1 cấp tài khoản Google+Slack+Jira, ngày 2 đào tạo security, ngày 3-5 pair với mentor. Người phụ trách: HR + Team Lead.",
    type: "sop",
    concepts: ["onboarding", "hr", "security", "mentor"],
  },
  {
    content:
      "Quyết định Q1/2026: chuyển hạ tầng từ AWS sang GCP để giảm chi phí egress 30%. Trưởng dự án: anh Hùng (Platform). Timeline: 6 tháng.",
    type: "decision",
    concepts: ["infra", "aws", "gcp", "cost"],
  },
  {
    content:
      "Owner module Billing: chị Mai (m.nguyen@example.com). Module Auth: anh Sơn. Module Notification: chị Lan.",
    type: "owners",
    concepts: ["billing", "auth", "notification", "owner"],
  },
  {
    content:
      "Chính sách dữ liệu cá nhân (PII): lưu tối đa 90 ngày trong log, mã hóa AES-256 ở rest. PII không được log ra console. Tham chiếu: ND-13/2023/NĐ-CP.",
    type: "policy",
    concepts: ["pii", "privacy", "compliance", "vietnam"],
  },
  {
    content:
      "Quy trình release production: feature flag → canary 5% → 25% → 100% (mỗi bước 1h). Rollback bằng cách tắt flag, không revert code.",
    type: "process",
    concepts: ["release", "canary", "feature-flag", "rollback"],
  },
];

export const knowledgeBase = {
  id: "knowledge-base" as const,
  project: PROJECT,
  label: "Knowledge base nội bộ",
  description:
    "Wiki sống: tài liệu, SOP, ai phụ trách module gì, lịch sử quyết định kinh doanh.",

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
    "Ai phụ trách module Billing?",
    "SOP onboarding gồm những gì?",
    "Chính sách lưu PII bao lâu?",
    "Quy trình release production?",
  ],
};
