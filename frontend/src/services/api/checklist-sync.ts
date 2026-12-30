import { checklistApi } from "./checklist-api";
import { taskSync } from "./task-sync";

import type {
  CreateChecklistInput
} from "./checklist-api";

const pendingImports = new Map<
  string,
  Promise<ChecklistSyncResult>
>();

export interface ChecklistSyncResult {
  importId: string;
  alreadyImported: boolean;
  count: number;
  workspaceRefreshed: boolean;
}

export const checklistSync = {
  save(input: CreateChecklistInput): Promise<ChecklistSyncResult> {

    const key = JSON.stringify(input);

    const pending = pendingImports.get(key);

    if (pending) {
      return pending;
    }

    const operation = (async () => {
      const result = await checklistApi.save(input);

      let workspaceRefreshed = false;

      try {
        await taskSync.refresh();
        workspaceRefreshed = true;
      } catch (error) {
        console.warn(
          "Checklist saved, but workspace refresh failed:",
          error
        );
      }

      return {
        ...result,
        workspaceRefreshed
      };
    })();

    pendingImports.set(key, operation);

    const cleanup = () => {
      pendingImports.delete(key);
    };

    void operation.then(cleanup, cleanup);

    return operation;
  }
};