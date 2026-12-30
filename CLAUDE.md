# Claude Code — MetaDay project instructions

Before doing any work, read:

- `AGENTS.md` — mandatory shared rules for every coding agent.
- `docs/AI_WORKFLOW.md` — how work is coordinated and reviewed.
- `docs/DESIGN-SYSTEM.md` — mandatory for visual/UI work.
- `docs/CHILD-SAFETY-AND-PRIVACY-LAUNCH-GATE.md` — mandatory before touching onboarding, accounts, user data, notifications, analytics or launch/privacy behavior.
- `.agents/skills/metaday-apple-hig/SKILL.md` — mandatory for interface, navigation, interaction, accessibility, layout or visual-system work.

## Your role in the collaboration

You are the implementation agent when a task is assigned to Claude. ChatGPT/Codex may act as planner or independent reviewer. The user remains the product owner.

- Start from the latest `main`.
- Create a task-specific branch named `claude/<short-task-name>`.
- Never work directly on `main` or another agent's branch.
- Never assume another agent has seen your conversation or local context. Put relevant decisions, assumptions and verification results in the PR description.
- Do not merge your own PR. Ask for independent review and wait for the user's merge authorization.
- If ChatGPT/Codex has an open PR touching the same files, do not edit those files concurrently. Coordinate first.

## Implementation expectations

- Inspect the actual code and current tests before changing anything.
- Prefer focused, maintainable changes over large rewrites.
- Preserve existing behavior and user data.
- For design work, apply the MetaDay design system and the project Apple HIG adaptation; do not imitate native Apple UI literally.
- Do not add new dependencies unless necessary. Explain the trade-off in the PR.
- Do not touch production Supabase schema/data/RLS, secrets, `.env*`, authentication or plan entitlements unless explicitly requested and reviewed.
- Use the isolated test environment for database tests.
- Do not claim accessibility certification or device testing without performing it.

## Before opening a PR

- Run `npm test`.
- Run `npm run build`.
- Run relevant browser tests when available.
- Inspect the complete diff.
- Confirm only intended files changed and no secrets or local files were added.
- Include the task, implementation summary, files changed, tests with exact outcomes, data/security impact and remaining limitations in the PR.

## Hand-off to the reviewer

In the PR body, add a section titled `Independent review requested` with:
- What the reviewer should inspect most carefully.
- Known trade-offs or uncertain behavior.
- Exact local/CI checks already completed.
- Any visual screen sizes or states that still need human inspection.

After opening the PR, provide its URL to the user so it can be independently reviewed in ChatGPT/Codex. Do not assume an automatic agent-to-agent message has been sent.
