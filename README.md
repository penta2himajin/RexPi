# RexPi

A [Pi coding agent](https://pi.dev) package that tells Pi, at the start of each session, which [Rex](https://www.superlogical.com/rex) session and terminal it runs in.

Rex's `rex skill setup` installs a skill and a SessionStart hook for Claude Code and Codex, but only the skill for Pi, because Pi has no command hooks ([Rex docs: Agents](https://www.superlogical.com/rex/docs/automate/agent-skill)). Without the hook, Pi has the `rex` skill but is not told that it runs in Rex or which session and terminal it is in. RexPi fills that gap with a Pi extension that runs the same command as Rex's hook, `rex __internal session-start --agent pi`, and adds its output to the system prompt as a `<rex>` section.

- The text comes from the installed `rex`, so upgrading Rex updates what Pi is told.
- Outside Rex the command prints nothing, and RexPi adds nothing. If `rex` is not installed, fails, or takes over 5 seconds, Pi starts normally.
- RexPi edits `systemPromptOptions.sections` and never returns a whole `systemPrompt`, so it keeps Pi's prompt cache.

RexPi also ships the `rex-agent-messaging` skill, which Rex's own guide does not cover: how Pi finds agents already running in other panes (by their OSC 7501 program status), waits until the target is `idle`, `done`, or `error` (never `blocked`, where keystrokes would answer a dialog), and sends a one-line, read-only request that tells the receiver how to reply. The request carries its own reply instructions, so the receiving agent needs nothing installed.

## Install

```bash
rex skill setup --agent pi          # the rex skill (~/.agents/skills/rex)
pi install git:github.com/penta2himajin/RexPi   # this package
```

Then start a new Pi session or run `/reload`.

### With another extension that replaces the system prompt

If another extension's `before_agent_start` handler returns a full `systemPrompt`, Pi ignores sections added after it. List RexPi before such packages in `~/.pi/agent/settings.json` under `packages`, so that the other extension builds its prompt from one that already contains the `<rex>` section.

## Development

```bash
node --test tests/*.test.ts         # Node.js >= 22.18.0
```

## License

MIT. See `LICENSE`.
