# hoodie-plugins — Claude Code

## Project

A Claude Code and Cursor plugin marketplace for Hoodie Analytics, released with semantic-release. It is public: keep internal hostnames, credentials, customer names and private repository links out of it.

| Path                              | What it is                                                                                                     |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `.claude-plugin/marketplace.json` | The marketplace and the list of plugins it offers                                                              |
| `plugins/hoodie/`                 | The `hoodie-analytics` plugin: `.claude-plugin/plugin.json`, `.mcp.json` (the Hoodie MCP server) and `skills/` |
| `scripts/bump-version.js`         | Writes the release version into the manifests                                                                  |
| `.releaserc.json`                 | semantic-release config                                                                                        |
| `.github/workflows/`              | `ci.yml` (`validate`), `release.yml`, `check-pr-title.yml`, `auto-assign.yml`                                  |

## Dev Setup

There is nothing to build or run. Use Node 24 (as the release workflow does) and run `npm ci` once: its `prepare` script installs the commit hooks. It also lets you run semantic-release locally, which you rarely need to.

| Task                                          | Command                                                                                                       |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Lint (Prettier)                               | `npm run lint`                                                                                                |
| Validate JSON (what CI's `validate` job runs) | `jq empty .claude-plugin/marketplace.json plugins/hoodie/.claude-plugin/plugin.json plugins/hoodie/.mcp.json` |
| Validate manifests and skills                 | `claude plugin validate .`                                                                                    |
| Try an unreleased change                      | `/plugin marketplace add <path to this checkout>` in Claude Code                                              |

## Critical Constraints

- **Never** use `--no-verify` or `-n` when committing
- **Never** commit unless explicitly asked to do so
- **Conventional Commits drive releases.** On merge to `main`, semantic-release reads the commit types: `feat` releases a minor version, `fix` a patch, a `BREAKING CHANGE:` footer a major (`!` after the type alone releases nothing: the angular preset the release uses doesn't read it), and `chore`, `docs`, `test`, `style` and `refactor` release nothing. A change under `plugins/` that users should receive needs `feat` or `fix`.
- **Never edit a `version` field by hand** in `package.json`, `marketplace.json` or any `plugin.json`. The release job sets them and commits `chore(release): x.y.z [skip ci]`.
- **Never edit `CHANGELOG.md`.** semantic-release generates it.
- `shelf-check` and `weekly-brand-reorder` come from the Hoodie MCP gateway's skills (the gateway serves them as `skill://hoodie/shelf-check` and `skill://hoodie/weekly-brand-reorder`). Change them at the gateway first and bring the change here, so the two don't drift. Do not improve them only here. `acv-decomposition-dashboard` belongs to this repo.
- Branch names should match: `^(?=.{8,40}$)(?:HOOD|ASK|AI)-\d+-[a-z0-9-]+$`

## Developer workflow

The commit, PR and document skills are not kept in this repo. Hoodie developers: install the internal `hoodie-dev` plugin, which provides the commit and PR skills. Its skills are `/hoodie-dev:commit`, `/hoodie-dev:commit-atomic`, `/hoodie-dev:recommit-atomic`, `/hoodie-dev:pr` and `/hoodie-dev:pr-description`, and they read this repo's conventions from `.ai/rules/project/git.md` and `.github/pull_request_template.md`.

Developer docs: [docs/releasing-and-local-testing.md](docs/releasing-and-local-testing.md) covers how a release works, how to add a plugin or skill, and how to test one locally. The README covers installing and what each plugin offers.

## Rules

@.ai/rules/shared/interactions.md
@.ai/rules/shared/clean-code.md
@.ai/rules/shared/context7.md
@.ai/rules/project/git.md
