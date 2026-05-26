import { AgentMemoryClient } from "../client.ts";

const PROJECT = "enterprise.sales-crm";

const SEED = [
  {
    content:
      "Lead VINA-22 (Vinatex): ngành dệt may, 800 nhân viên. Quan tâm gói ERP tích hợp barcode. Người liên hệ: chị Hà (CFO). Stage: Qualified.",
    type: "lead",
    concepts: ["vina-22", "erp", "manufacturing", "qualified"],
  },
  {
    content:
      "Deal #D-1042 (VINA-22): giá trị ước tính 1.2 tỷ VND/năm. Đối thủ cạnh tranh: SAP, Odoo. Điểm mạnh của ta: triển khai 6 tuần, support tiếng Việt 24/7.",
    type: "deal",
    concepts: ["d-1042", "vina-22", "sap", "odoo"],
  },
  {
    content:
      "Cuộc gọi 2026-05-12 với VINA-22: chị Hà chốt sẽ ký POC 3 tháng nếu demo được flow nhập kho theo lô. Hẹn demo 2026-05-30.",
    type: "interaction",
    concepts: ["vina-22", "poc", "demo"],
  },
  {
    content:
      "Lead FOOD-09 (CP Việt Nam): ngành thực phẩm. Tạm ngưng do budget bị cắt Q2. Re-engage Q3/2026.",
    type: "lead",
    concepts: ["food-09", "cp-vietnam", "paused"],
  },
  {
    content:
      "Đề xuất next action cho VINA-22: gửi case study Vinamilk (ngành tương tự), kèm tính toán ROI 18 tháng.",
    type: "next-action",
    concepts: ["vina-22", "case-study", "roi"],
  },
];

export const salesCrm = {
  id: "sales-crm" as const,
  project: PROJECT,
  label: "Sales / CRM assistant",
  description:
    "Nhớ thông tin khách tiềm năng, lịch sử trao đổi, deal status, đề xuất next action.",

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
    "Tình trạng deal VINA-22?",
    "Đối thủ cạnh tranh trong deal D-1042?",
    "Next action cho VINA-22?",
    "Lead nào đang tạm ngưng?",
  ],
};
