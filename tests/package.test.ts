import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

const root = path.resolve(import.meta.dirname, "..");
const pkg = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8"));

describe("package manifest", () => {
  it("ships the agent-messaging skill with a name matching its directory", () => {
    assert.deepEqual(pkg.pi.skills, ["./skills"]);
    const file = path.join(root, "skills", "rex-agent-messaging", "SKILL.md");
    assert.ok(existsSync(file), "skills/rex-agent-messaging/SKILL.md must exist");
    const frontmatter = readFileSync(file, "utf8").match(/^---\n([\s\S]*?)\n---/)?.[1] ?? "";
    assert.match(frontmatter, /^name: rex-agent-messaging$/m);
    assert.match(frontmatter, /^description: .{20,}$/m);
  });
});
