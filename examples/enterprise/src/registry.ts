import type { AgentMemoryClient } from "./client.ts";
import type { SearchHit, UseCaseId } from "./types.ts";
import { customerSupport } from "./usecases/customer-support.ts";
import { devAssistant } from "./usecases/dev-assistant.ts";
import { knowledgeBase } from "./usecases/knowledge-base.ts";
import { salesCrm } from "./usecases/sales-crm.ts";

export interface UseCase {
  id: UseCaseId;
  project: string;
  label: string;
  description: string;
  seed: (client: AgentMemoryClient) => Promise<number>;
  ask: (client: AgentMemoryClient, query: string) => Promise<SearchHit[]>;
  examples: string[];
}

export const USE_CASES: Record<UseCaseId, UseCase> = {
  "dev-assistant": devAssistant,
  "customer-support": customerSupport,
  "knowledge-base": knowledgeBase,
  "sales-crm": salesCrm,
};

export const USE_CASE_IDS = Object.keys(USE_CASES) as UseCaseId[];

export function resolveUseCase(id: string): UseCase {
  if (!(id in USE_CASES)) {
    throw new Error(
      `Use case không hợp lệ: "${id}". Hợp lệ: ${USE_CASE_IDS.join(", ")}`,
    );
  }
  return USE_CASES[id as UseCaseId];
}
