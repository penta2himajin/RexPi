import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { fetchSessionContext, REX_SESSION_START, type HookCommand } from "../src/session-context.ts";

export function createRexPi(hook: HookCommand = REX_SESSION_START) {
  return function rexPi(pi: ExtensionAPI): void {
    let context: Promise<string | undefined> = Promise.resolve(undefined);

    // Like Rex's SessionStart hook: fetch once per session (startup, reload, new, resume, fork).
    pi.on("session_start", () => {
      context = fetchSessionContext(hook);
    });

    // Add a section instead of returning `systemPrompt`: Pi diffs sections (keeps the prompt cache),
    // and a returned systemPrompt would force-replace what other extensions contribute.
    pi.on("before_agent_start", async (event) => {
      const text = await context;
      if (text) event.systemPromptOptions.sections.rex = text;
    });
  };
}

export default createRexPi();
