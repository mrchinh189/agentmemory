# Enterprise Suite — Sample app cho `agentmemory`

> Sample app TypeScript demo cách dùng **agentmemory** làm "bộ nhớ chung" cho 4 use case nghiệp vụ
> phổ biến trong doanh nghiệp, **cùng chạy trên một server agentmemory duy nhất**, cô lập bằng
> trường `project` (namespace).

```
┌─────────────────────────────────────────────────────────┐
│           Doanh nghiệp — 4 use case nghiệp vụ          │
├──────────────┬──────────────┬──────────────┬───────────┤
│ Dev          │ Customer     │ Knowledge    │ Sales     │
│ Assistant    │ Support      │ Base         │ CRM       │
└──────┬───────┴──────┬───────┴──────┬───────┴─────┬─────┘
       │              │              │             │
       │ project=     │ project=     │ project=    │ project=
       │ enterprise.  │ enterprise.  │ enterprise. │ enterprise.
       │ dev-assistant│ customer-..  │ knowledge-..│ sales-crm
       ▼              ▼              ▼             ▼
┌─────────────────────────────────────────────────────────┐
│              agentmemory server (REST + MCP)            │
│              http://127.0.0.1:3111                      │
│   /agentmemory/remember · /search · /context · ...      │
└─────────────────────────────────────────────────────────┘
```

## 4 use case demo

| Use case | Namespace `project` | Loại ký ức mẫu |
|---|---|---|
| **Dev Assistant** | `enterprise.dev-assistant` | stack, quy ước commit, decision JWT, bug DB pool |
| **Customer Support** | `enterprise.customer-support` | hồ sơ khách, ticket cũ, FAQ, quy trình escalation |
| **Knowledge Base** | `enterprise.knowledge-base` | SOP onboarding, owner module, chính sách PII, release |
| **Sales / CRM** | `enterprise.sales-crm` | lead, deal stage, interaction log, next action |

## Khởi động nhanh

### 1. Chạy agentmemory server (ở repo gốc)

```bash
# Tại thư mục gốc agentmemory/
npm install && npm run build && npm start
# hoặc:  docker compose up -d
```

Server sẽ lắng nghe ở `http://127.0.0.1:3111`.

### 2. Cài và chạy sample app

```bash
cd examples/enterprise
cp .env.example .env       # chỉnh URL/secret nếu cần
npm install
npm run health             # ping server agentmemory
npm run demo               # nạp dữ liệu + hỏi mẫu cho cả 4 use case
```

### 3. Thử các câu hỏi cụ thể

```bash
npm run ask -- dev-assistant     "Vì sao chọn jose thay vì jsonwebtoken?"
npm run ask -- customer-support  "ACME-001 từng gặp lỗi PDF nào?"
npm run ask -- knowledge-base    "Ai phụ trách module Billing?"
npm run ask -- sales-crm         "Tình trạng deal VINA-22?"
```

### 4. Ghi ký ức mới

```bash
npm run record -- sales-crm "Cuộc gọi 26/05: chị Hà xác nhận ký POC ngày 30/05"
```

## Tổng quan các lệnh CLI

| Lệnh | Mô tả |
|---|---|
| `npm run health` | Kiểm tra agentmemory server có đang chạy không |
| `npm run seed` | Nạp toàn bộ dữ liệu mẫu cho **cả 4** use case |
| `npm run seed -- <use-case>` | Nạp cho 1 use case |
| `npm run ask -- <use-case> "<câu hỏi>"` | Hỏi và trả về top-5 ký ức liên quan |
| `npm run record -- <use-case> "<nội dung>"` | Ghi 1 ký ức mới (`type=note`) |
| `npm run demo` | Kịch bản end-to-end: seed → hỏi mẫu cho cả 4 use case |

`<use-case>` là một trong: `dev-assistant`, `customer-support`, `knowledge-base`, `sales-crm`.

## Cấu trúc source

```
examples/enterprise/
├── src/
│   ├── client.ts              # AgentMemoryClient — wrapper fetch + auth
│   ├── cli.ts                 # CLI entry: help / seed / ask / record / demo / health
│   ├── registry.ts            # Đăng ký 4 use case
│   ├── types.ts               # Type contract
│   └── usecases/
│       ├── dev-assistant.ts
│       ├── customer-support.ts
│       ├── knowledge-base.ts
│       └── sales-crm.ts
├── .env.example
├── package.json
└── tsconfig.json
```

Mỗi file `usecases/*.ts` xuất một object có:
- `id`, `project`, `label`, `description` — metadata
- `seed(client)` — gieo dữ liệu mẫu
- `ask(client, query)` — gọi `/agentmemory/search` với `project` đã cố định
- `examples[]` — câu hỏi mẫu để demo

## Tích hợp vào ứng dụng thật

`AgentMemoryClient` (xem `src/client.ts`) chỉ là một wrapper mỏng quanh `fetch` — bạn có thể
copy nguyên file này vào dự án thật. Các phương thức:

| Method | Endpoint | Mô tả |
|---|---|---|
| `health()` | `GET /agentmemory/health` | Health check |
| `remember(input)` | `POST /agentmemory/remember` | Ghi ký ức bằng tay |
| `observe(input)` | `POST /agentmemory/observe` | Ghi ký ức từ hook (auto-capture) |
| `search(args)` | `POST /agentmemory/search` | Hybrid search theo `project` |
| `smartSearch(args)` | `POST /agentmemory/smart-search` | Search có query-expansion |
| `context(args)` | `POST /agentmemory/context` | Bơm ngữ cảnh nén cho session |
| `startSession` / `endSession` | `POST /agentmemory/session/*` | Quản lý phiên |
| `teamShare` / `teamFeed` | `POST/GET /agentmemory/team/*` | Chia sẻ ký ức trong team |
| `profile()` | `GET /agentmemory/profile` | Hồ sơ tổng hợp |

## Mô hình bảo mật (gợi ý)

- **Auth:** đặt `AGENTMEMORY_SECRET`, mọi request từ sample app gửi `Authorization: Bearer <token>`.
- **Cô lập theo phòng ban:** dùng `project` namespace như sample app này (`enterprise.<bộ phận>`).
- **Phân quyền theo team:** dùng `mem::team-share` / `team-feed` để các thành viên trong team
  thấy cùng một tập ký ức (xem `src/functions/team.ts` của repo gốc).
- **Audit log:** mọi thao tác ghi/xóa được ghi vào `audit` (xem `GET /agentmemory/audit`).
- **PII:** bật `privacy` function để mask dữ liệu nhạy cảm trước khi nén.

## Bước tiếp theo

- Thay 4 use case mẫu bằng business logic thật (gọi DB, ERP, CRM của bạn).
- Bổ sung lớp middleware multi-tenant (mỗi tenant 1 prefix `project`).
- Cắm `observe()` vào hook của agent (Claude Code, Cursor, …) để auto-capture từ phiên làm việc.
- Dựng UI mỏng (Next.js) đọc `team/feed` và `profile` để hiển thị dashboard cho quản lý.
