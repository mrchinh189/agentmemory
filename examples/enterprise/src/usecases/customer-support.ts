import { AgentMemoryClient } from "../client.ts";

const PROJECT = "enterprise.customer-support";

const SEED = [
  {
    content:
      "Khách hàng ACME-001 (gói Enterprise) — liên hệ chính: chi.nguyen@acme.vn. Múi giờ Asia/Ho_Chi_Minh. SLA: phản hồi <1h.",
    type: "customer",
    concepts: ["acme-001", "enterprise", "sla"],
  },
  {
    content:
      "Ticket #4821 (ACME-001): lỗi không export được PDF >50MB. Giải pháp đã áp dụng: tăng worker memory lên 2GB và bật streaming. Đã đóng 2026-04-10.",
    type: "ticket",
    concepts: ["acme-001", "pdf", "export", "memory"],
  },
  {
    content:
      "Khách hàng BETA-Corp ưu tiên kênh email, KHÔNG gọi điện. Người liên hệ: linh.tran@beta.com.",
    type: "preference",
    concepts: ["beta-corp", "communication"],
  },
  {
    content:
      "FAQ phổ biến: đặt lại mật khẩu cho SSO Okta — hướng dẫn ở docs.example.com/sso/reset. Mất khoảng 5 phút, không cần admin can thiệp.",
    type: "faq",
    concepts: ["sso", "okta", "password", "reset"],
  },
  {
    content:
      "Quy trình escalation: lỗi P1 → Slack #oncall + page on-call qua PagerDuty. Sau 15 phút không ack → page Engineering Manager.",
    type: "process",
    concepts: ["escalation", "p1", "oncall", "pagerduty"],
  },
];

export const customerSupport = {
  id: "customer-support" as const,
  project: PROJECT,
  label: "Customer Support / CSKH",
  description:
    "Agent CSKH nhớ lịch sử khách hàng, ticket cũ, giải pháp đã dùng, sở thích liên hệ.",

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
    "ACME-001 từng gặp lỗi PDF nào?",
    "Khách BETA-Corp thích liên hệ kênh nào?",
    "Quy trình escalation P1?",
    "Hướng dẫn reset SSO Okta?",
  ],
};
