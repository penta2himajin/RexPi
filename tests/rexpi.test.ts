import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createRexPi } from "../extensions/rexpi.ts";
import { fetchSessionContext } from "../src/session-context.ts";

const node = process.execPath;

describe("fetchSessionContext", () => {
  it("returns trimmed stdout of the hook command", async () => {
    const text = await fetchSessionContext({ command: node, args: ["-e", "console.log('  in rex  ')"] });
    assert.equal(text, "in rex");
  });

  it("returns undefined when the hook prints nothing (outside Rex)", async () => {
    assert.equal(await fetchSessionContext({ command: node, args: ["-e", ""] }), undefined);
  });

  it("returns undefined when the command is missing or fails", async () => {
    assert.equal(await fetchSessionContext({ command: "rexpi-no-such-command" }), undefined);
    assert.equal(await fetchSessionContext({ command: node, args: ["-e", "process.exit(3)"] }), undefined);
  });

  it("returns undefined when the command times out", async () => {
    const text = await fetchSessionContext({ command: node, args: ["-e", "setTimeout(() => {}, 5000)"], timeoutMs: 100 });
    assert.equal(text, undefined);
  });
});

function mockPi() {
  const handlers = new Map<string, (event: any, ctx: any) => any>();
  const pi: any = { on: (name: string, h: any) => handlers.set(name, h) };
  return { pi, handlers };
}

function beforeAgentStartEvent() {
  return { type: "before_agent_start", prompt: "hi", systemPrompt: "", systemPromptOptions: { sections: {} as Record<string, string> } };
}

describe("rexpi extension", () => {
  it("adds the hook output as a <rex> section without replacing the system prompt", async () => {
    const { pi, handlers } = mockPi();
    createRexPi({ command: node, args: ["-e", "console.log('REX_BLOCK=block:test')"] })(pi);

    await handlers.get("session_start")!({ type: "session_start", reason: "startup" }, {});
    const event = beforeAgentStartEvent();
    const result = await handlers.get("before_agent_start")!(event, {});

    assert.equal(result, undefined, "must not return systemPrompt (would force-replace other extensions' prompts)");
    assert.equal(event.systemPromptOptions.sections.rex, "REX_BLOCK=block:test");
  });

  it("adds nothing when the hook has no output", async () => {
    const { pi, handlers } = mockPi();
    createRexPi({ command: node, args: ["-e", ""] })(pi);

    await handlers.get("session_start")!({ type: "session_start", reason: "startup" }, {});
    const event = beforeAgentStartEvent();
    await handlers.get("before_agent_start")!(event, {});

    assert.equal("rex" in event.systemPromptOptions.sections, false);
  });
});
