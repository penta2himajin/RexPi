import { execFile } from "node:child_process";

export interface HookCommand {
  command: string;
  args?: string[];
  timeoutMs?: number;
}

/** The command Rex's own SessionStart hook runs for Claude Code, with Pi's agent ID. */
export const REX_SESSION_START: HookCommand = {
  command: "rex",
  args: ["__internal", "session-start", "--agent", "pi"],
  timeoutMs: 5000,
};

/**
 * Run the hook command and return its trimmed stdout.
 * Returns undefined when the output is empty (outside Rex) or the command is missing, fails, or times out,
 * so Pi starts normally on machines without Rex.
 */
export function fetchSessionContext(hook: HookCommand): Promise<string | undefined> {
  return new Promise((resolve) => {
    execFile(hook.command, hook.args ?? [], { timeout: hook.timeoutMs ?? 5000, encoding: "utf8" }, (err, stdout) => {
      const text = err ? "" : stdout.trim();
      resolve(text || undefined);
    });
  });
}
