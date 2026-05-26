import { AgentMemoryClient } from "./client.ts";
import { USE_CASE_IDS, USE_CASES, resolveUseCase } from "./registry.ts";
import type { SearchHit } from "./types.ts";

const HELP = `
agentmemory · Enterprise Suite (sample)

  Sample app cho 4 use case nghiệp vụ chạy trên cùng một agentmemory server.
  Mỗi use case dùng một "project" namespace riêng để cô lập dữ liệu.

CÁCH DÙNG
  npm run health                          Kiểm tra server agentmemory
  npm run seed                            Nạp dữ liệu mẫu cho TẤT CẢ use case
  npm run seed -- <use-case>              Nạp cho một use case
  npm run ask -- <use-case> "<câu hỏi>"   Hỏi và lấy ký ức liên quan
  npm run record -- <use-case> "<nội dung>"  Ghi 1 ký ức mới
  npm run demo                            Chạy kịch bản demo end-to-end

USE CASE
${USE_CASE_IDS.map(
  (id) => `  • ${id.padEnd(20)} ${USE_CASES[id].label} — ${USE_CASES[id].description}`,
).join("\n")}

VÍ DỤ
  npm run ask -- dev-assistant     "Vì sao chọn jose thay vì jsonwebtoken?"
  npm run ask -- customer-support  "ACME-001 từng gặp lỗi PDF nào?"
  npm run ask -- knowledge-base    "Ai phụ trách module Billing?"
  npm run ask -- sales-crm         "Tình trạng deal VINA-22?"

MÔI TRƯỜNG
  AGENTMEMORY_URL     Mặc định http://127.0.0.1:3111
  AGENTMEMORY_SECRET  Bearer token (nếu server bật auth)
`.trim();

function color(s: string, code: number): string {
  if (process.env.NO_COLOR) return s;
  return `\x1b[${code}m${s}\x1b[0m`;
}
const dim = (s: string) => color(s, 2);
const bold = (s: string) => color(s, 1);
const cyan = (s: string) => color(s, 36);
const green = (s: string) => color(s, 32);
const yellow = (s: string) => color(s, 33);
const red = (s: string) => color(s, 31);

function printHits(hits: SearchHit[]): void {
  if (hits.length === 0) {
    console.log(dim("  (không tìm thấy ký ức nào — đã chạy `npm run seed` chưa?)"));
    return;
  }
  hits.forEach((hit, i) => {
    const score =
      typeof hit.score === "number" ? ` ${dim(`(score ${hit.score.toFixed(3)})`)}` : "";
    const type = hit.type ? ` ${cyan(`[${hit.type}]`)}` : "";
    const content = (hit.content ?? "").toString().trim();
    console.log(`  ${bold(`${i + 1}.`)}${type}${score}`);
    console.log(`     ${content}`);
    if (hit.concepts?.length) {
      console.log(`     ${dim("concepts: " + hit.concepts.join(", "))}`);
    }
  });
}

async function cmdHealth(client: AgentMemoryClient): Promise<void> {
  const res = await client.health();
  console.log(green("✓ Server đang chạy"));
  console.log(JSON.stringify(res, null, 2));
}

async function cmdSeed(client: AgentMemoryClient, arg?: string): Promise<void> {
  const targets = arg ? [resolveUseCase(arg)] : Object.values(USE_CASES);
  for (const uc of targets) {
    process.stdout.write(`  ${cyan(uc.id.padEnd(20))} `);
    try {
      const n = await uc.seed(client);
      console.log(green(`✓ nạp ${n} ký ức (project=${uc.project})`));
    } catch (err) {
      console.log(red(`✗ ${(err as Error).message}`));
    }
  }
}

async function cmdAsk(
  client: AgentMemoryClient,
  useCaseId: string,
  query: string,
): Promise<void> {
  const uc = resolveUseCase(useCaseId);
  console.log(bold(`[${uc.label}]`) + " " + dim(`project=${uc.project}`));
  console.log(yellow(`? ${query}\n`));
  const hits = await uc.ask(client, query);
  printHits(hits);
}

async function cmdRecord(
  client: AgentMemoryClient,
  useCaseId: string,
  content: string,
): Promise<void> {
  const uc = resolveUseCase(useCaseId);
  await client.remember({ content, type: "note" });
  console.log(
    green(`✓ Đã ghi vào ${uc.label} (project=${uc.project})`),
  );
}

async function cmdDemo(client: AgentMemoryClient): Promise<void> {
  console.log(bold("\n=== DEMO END-TO-END ===\n"));
  console.log(dim("Bước 1/3: nạp dữ liệu mẫu cho 4 use case"));
  await cmdSeed(client);
  console.log(dim("\nBước 2/3: hỏi mỗi use case 1 câu mẫu\n"));
  for (const uc of Object.values(USE_CASES)) {
    const sample = uc.examples[0]!;
    await cmdAsk(client, uc.id, sample);
    console.log();
  }
  console.log(dim("Bước 3/3: xong. Thử thêm `npm run ask -- <use-case> \"...\"`"));
}

async function main(): Promise<void> {
  const [, , cmd, ...rest] = process.argv;
  const client = new AgentMemoryClient();

  try {
    switch (cmd) {
      case undefined:
      case "help":
      case "-h":
      case "--help":
        console.log(HELP);
        return;
      case "health":
        await cmdHealth(client);
        return;
      case "seed":
        await cmdSeed(client, rest[0]);
        return;
      case "ask": {
        const [useCase, ...rest2] = rest;
        if (!useCase || rest2.length === 0) {
          console.error(red("Cú pháp: ask <use-case> \"<câu hỏi>\""));
          process.exitCode = 2;
          return;
        }
        await cmdAsk(client, useCase, rest2.join(" "));
        return;
      }
      case "record": {
        const [useCase, ...rest2] = rest;
        if (!useCase || rest2.length === 0) {
          console.error(red("Cú pháp: record <use-case> \"<nội dung>\""));
          process.exitCode = 2;
          return;
        }
        await cmdRecord(client, useCase, rest2.join(" "));
        return;
      }
      case "demo":
        await cmdDemo(client);
        return;
      default:
        console.error(red(`Lệnh không hợp lệ: ${cmd}\n`));
        console.log(HELP);
        process.exitCode = 2;
    }
  } catch (err) {
    console.error(red(`Lỗi: ${(err as Error).message}`));
    if (process.env.LOG_LEVEL === "debug") console.error(err);
    process.exitCode = 1;
  }
}

main();
