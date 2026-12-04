# .ai/ — Canonical AI Rule Sources

This directory is the **single source of truth** for coding standards and agent conventions in this repository. It works across Claude Code, Cursor and OpenAI Codex.

## Structure

```
.ai/
└── rules/
    ├── shared/          # Rules identical across all Hoodie repos
    │   ├── clean-code.md
    │   ├── interactions.md
    │   └── context7.md
    └── project/         # Rules specific to this repo
        └── git.md
```

## Commands and workflow skills

The commit and PR workflows (`/hoodie-dev:commit`, `/hoodie-dev:commit-atomic`, `/hoodie-dev:recommit-atomic`, `/hoodie-dev:pr` and `/hoodie-dev:pr-description`) are skills in the `hoodie-dev` plugin, shared by every Hoodie repo, so this repo keeps no command files. Hoodie developers: install the internal `hoodie-dev` plugin, which provides the commit and PR skills. They read the commit types, checks, default branch and PR rules from `rules/project/git.md`, and the PR template from `.github/pull_request_template.md`.

## Skills

The skills in `plugins/*/skills/` are **product**: they are shipped to the users who install the plugin. They are not instructions for agents working in this repo. This repo has no skills of its own for agents.

## How Each Tool Uses These Rules

| Tool             | Entry Point           | How Rules Are Loaded                               |
| ---------------- | --------------------- | -------------------------------------------------- |
| **Claude Code**  | `CLAUDE.md`           | `@.ai/rules/...` imports — resolved at load time   |
| **Cursor**       | `.cursor/rules/*.mdc` | Thin wrappers with key summary + pointer to `.ai/` |
| **OpenAI Codex** | `AGENTS.md`           | Full rules inlined (no include mechanism)          |

## How to Update a Rule

1. **Edit** the canonical source in `.ai/rules/shared/` or `.ai/rules/project/`. Change a `shared/` rule in the hoodie repo first, then copy it here.
2. **Update** the relevant `.cursor/rules/*.mdc` pointer summary if key points changed
3. **Update** the relevant section in `AGENTS.md`
4. `CLAUDE.md` uses `@` imports — **no update needed** there

> **Important**: Never edit `.cursor/rules/*.mdc` bodies for content — edit the `.ai/` source and propagate. The `.mdc` files only contain the YAML frontmatter and a brief summary pointer.
