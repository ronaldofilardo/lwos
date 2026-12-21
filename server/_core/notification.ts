import { logInfo } from "../lib/logger";

export async function notifyOwner({ title, content }: { title: string; content: string }) {
  logInfo("owner.notify", { title, content });
  return true;
}
