# Git Workflow

## Restrictions on Commits

Agents running locally should only commit when explicitly told to do so in the most recent prompt. Never assume that code should be committed once it has been updated.

## Updating a Feature Branch From `main`

Always **rebase** onto `main` — never merge `main` into the feature branch.

```bash
git fetch origin main
git rebase origin/main
# resolve conflicts, then:
git rebase --continue
git push --force-with-lease
```

Merging `main` creates merge commits and muddies PR history. After a rebase, update the remote with `--force-with-lease` (not `--force`).

## Git Commit Conventions

Never use `--no-verify` or `-n` when committing. The pre-commit hook runs Prettier on staged files and checks the branch name, and the commit-msg hook runs commitlint.

Follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) specification strictly. semantic-release reads the commit messages on `main` to pick the next version, so the type is not cosmetic: see "Release impact" below.

## Checks before committing

Run `npm run lint` (Prettier) before committing. There is no typecheck or unit test suite. If the change touches `plugins/`, `.claude-plugin/` or `scripts/`, run `jq empty` on `.claude-plugin/marketplace.json` and on each `plugins/*/.claude-plugin/plugin.json` and `plugins/*/.mcp.json` that exists (what CI's `validate` job runs), then run `claude plugin validate .` if the Claude CLI is installed. Fix failures your change caused, and report any that were already failing.

## Default branch

The default branch is `main`. Branch from `origin/main` and open PRs against it.

## PR alerts

No alerts apply to PRs in this repo.

## Commit Message Format

```text
<type>: <description>

[optional body]
```

## Required Components

### Type (required)

Use one of these:

- `feat`: New or changed plugin capability, such as a new skill, command or MCP server entry. Releases a minor version.
- `fix`: Bug fix in a plugin, skill or manifest. Releases a patch version.
- `chore`: Maintenance tasks, dependency updates, CI, tooling, agent rules. No release.
- `docs`: Updates to the README or other documentation only. No release.
- `test`: Updates to tests or validation. No release.
- `style`: Style-only changes. No release.
- `refactor`: A refactor that doesn't fix, alter or add behavior/functionality. No release.

The commit checks also accept the other Conventional Commits types (`build`, `ci`, `perf` and `revert`) and an optional scope, such as `feat(hoodie)`. Use one when it describes the change better than the types above. Never use the `release` scope: it is reserved for the release job's own `chore(release):` commits. `perf` and `revert` release a patch version, like `fix`; `build` and `ci` release nothing.

### Release impact

The merge to `main` decides the release, so choose the type for what plugin users will see:

- A change under `plugins/` that users should receive (a skill rewrite, a new tool entry) needs `feat` or `fix`. Committed as `chore` or `docs`, it ships nothing until the next `feat` or `fix`.
- A breaking change needs a `BREAKING CHANGE:` footer, which releases a major version. Don't rely on `!` after the type (`feat!:`): semantic-release runs with its default angular preset, which doesn't read the `!`, so such a commit releases nothing.
- Never edit a `version` field by hand, in `package.json`, `.claude-plugin/marketplace.json` or any `plugin.json`. The release job writes them (`scripts/bump-version.js`) and commits `chore(release): x.y.z [skip ci]`.

### Description (required)

- Start with lowercase letter
- No period at end
- Concise summary of changes
- Use imperative mood ("add" not "added")

### Body

Unless the commit is a trivial change and is fully explained in the description, you should add more detail in the body of the commit message. Summarize the changes in 1-3 sentences or phrases. Use bullet-points if appropriate. Always leave an empty line between the description (1st line) and the body.

## Examples

### A new feature

```text
feat: add stock-out alert skill

This skill walks the user through finding SKUs that are out of stock across their stores.
```

### A basic fix

```text
fix: correct the MCP server URL in plugin .mcp.json
```

## Branch Naming

Branch names should match: `^(?=.{8,40}$)(?:HOOD|ASK|AI)-\d+-[a-z0-9-]+$`. The pre-commit hook checks it. It also accepts `main` and the branches agents and bots create (`cursor/…`, `claude/…`, `dependabot/…`), which aren't for ticket work.

**When implementing work from a Jira ticket (HOOD-XXX, ASK-XXX or AI-XXX):** Always create the branch using the ticket format, e.g. `HOOD-4231-add-filter-options`.

Valid patterns:

- `HOOD-123-feature-name`, `ASK-456-fix-bug` or `AI-175-fix-mcp-token-info` — use when implementing Jira ticket work (8–40 chars total)

## Creating/Updating Pull Requests

Use `gh pr create` to create pull requests. When generating PR descriptions, use the project PR template at `.github/pull_request_template.md`. Write the body to a scratch file and pass it with `--body-file`.

### PR description style

- **No verbose prose.** Prefer bullet points, tables and diagrams. A reviewer should be able to scan every section.
- **Ticket keys as plain text** (`HOOD-1234`). GitHub autolinks them; never write a Markdown Jira link.
- **Delete what doesn't apply:** an optional section or bullet with nothing to say, and every template comment you've answered. Never leave a placeholder.
- **Verify every claim** against the diff or the code.

### PR description sections

| Section                 | What goes in it                                                                                                                                                        |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Context**             | The ticket key; what the PR introduces or fixes; known deviations from the ticket and why; what's deliberately out of scope                                            |
| **Reviewer guide**      | How to review it, commit by commit (see below). The PR author may write or edit this.                                                                                  |
| **Diagrams**            | Optional. A Mermaid diagram (flowchart, sequence, state, class, entity relationship…) only where it explains the change faster than words. Don't assume one is needed. |
| **Validation**          | Numbered steps a reviewer can follow (see below)                                                                                                                       |
| **Acceptance criteria** | Numbered. Taken from the Jira ticket when it defines them, otherwise derived from the change.                                                                          |

### PR Reviewer guide section

- One table row per commit, in order: `#`, commit subject, file count, what to look at. Group trivial runs of commits into one row (e.g. `2–4`).
- Mark ⚠️ any commit that changes what plugin users receive or how releases work: `plugins/`, `.claude-plugin/marketplace.json`, `.releaserc.json`, `scripts/`, CI workflows.
- **Fastest path:** what to read first, then the ⚠️ commits.
- **Shared-code impact:** for each ⚠️ commit, what every installed user gets after the release, and what is deliberately unchanged.

### PR Validation section

A reviewer follows these steps without the author on hand, so they must be specific.

- **Numbered steps.** Each says where, what to do, and the observable result. Not "check the plugin works" but "`claude plugin validate .` reports `Validation passed`".
- **Deploy target:** there is no preview environment. Merging to `main` releases the marketplace through semantic-release, so a change to a plugin is only used once it is released. To try an unreleased change, add the branch's checkout as a marketplace with `/plugin marketplace add <path>`.
- **Order:** check the existing behaviour first, then the new.
- **Link to the criteria:** reference the acceptance criteria a step proves, e.g. "(AC 2)".
- Do not add a `**QA user:**` line: nothing here is tested in a browser.

The PR title should also follow the [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) specification.
