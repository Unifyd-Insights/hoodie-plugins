# AGENTS.md — hoodie-plugins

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

The rules below are also kept as separate files in `.ai/rules/`, which is the source of truth. Keep this file in step with them.

## Agent Interaction Guidelines

### Keep the Conversation Out of the Code

Don't leak the conversation, prompt or iteration history into code comments, commit messages, pull request descriptions or other maintainer-facing prose. Write for a reader who never saw the chat.

### Verify Information

Always verify information before presenting it. Do not make assumptions or speculate without clear evidence.

### No Apologies

Never use apologies.

### No Understanding Feedback

Avoid giving feedback about understanding in comments or documentation.

### No Whitespace Suggestions

Don't suggest whitespace changes.

### No Inventions

Don't invent changes other than what's explicitly requested.

### No Unnecessary Confirmations

Don't ask for confirmation of information already provided in the context.

### Preserve Existing Code

Don't remove unrelated code or functionalities. Pay attention to preserving existing structures.

### Preserve Comments

Don't delete comments unless they are no longer relevant.

### No Implementation Checks

Don't ask the user to verify implementations that are visible in the provided context.

### No Unnecessary Updates

Don't suggest updates or changes to files when there are no actual modifications needed.

### Provide Real File Links

Always provide links to the real files, not x.md.

### No Current Implementation

Don't show or discuss the current implementation unless specifically requested.

### Explicitly call out TBDs and questions for me in plans

In 'Plan' mode, if there are any questions or decisions that need to be made by me (the developer), summarize them in an additional section at the bottom of the plan document. Give each question a number and give each suggested answer a letter, to make it easy to answer. The last lettered option should be a 'Something else - please explain' option.

## Clean Code Guidelines

### Constants Over Magic Numbers

- Replace hard-coded values with named constants
- Use descriptive constant names that explain the value's purpose
- Keep constants at the top of the file or in a dedicated constants file

### Meaningful Names

- Variables, functions, and classes should reveal their purpose
- Names should explain why something exists and how it's used
- Avoid abbreviations unless they're universally understood

### Smart Comments

- Don't comment on what the code does - make the code self-documenting
- Use comments to explain why something is done a certain way
- Document APIs, complex algorithms, and non-obvious side effects

### Single Responsibility

- Each function should do exactly one thing
- Functions should be small and focused
- If a function needs a comment to explain what it does, it should be split

### DRY (Don't Repeat Yourself)

- Extract repeated code into reusable functions
- Share common logic through proper abstraction
- Maintain single sources of truth

### Reuse Before You Write

- Before writing a helper, check the dependency manifest (`package.json`, `pyproject.toml`, …) for a dependency that already does it
- Then check the repo's shared helpers and UI components (the project rules say where they live)
- Write a new helper only when nothing fits, and say in a comment why the existing one doesn't
- Put a helper that isn't tied to one feature in the shared folders, not under a feature's own folder
- Don't add a dependency for something an existing one already does

### Clean Structure

- Keep related code together
- Organize code in a logical hierarchy
- Use consistent file and folder naming conventions

### Encapsulation

- Hide implementation details
- Expose clear interfaces
- Move nested conditionals into well-named functions

### Code Quality Maintenance

- Refactor continuously
- Fix technical debt early
- Leave code cleaner than you found it

### Testing

- Write tests before fixing bugs
- Keep tests readable and maintainable
- Test edge cases and error conditions

### Version Control

- Write clear commit messages
- Make small, focused commits
- Use meaningful branch names

## Context7

### When to Use Context7

- When the user requests code examples, setup or configuration steps, or library/API documentation
- When users request code examples for external libraries
- When users need setup or configuration steps for libraries
- When users ask for library/API documentation
- When users need up-to-date information about packages

### Context7 Usage Guidelines

- Always resolve library IDs before fetching documentation
- Use specific topics when requesting documentation
- Prefer official documentation sources when available
- Provide relevant code snippets and examples

## Git Workflow

### Restrictions on Commits

Agents running locally should only commit when explicitly told to do so in the most recent prompt. Never assume that code should be committed once it has been updated.

### Updating a Feature Branch From `main`

Always **rebase** onto `main` — never merge `main` into the feature branch.

```bash
git fetch origin main
git rebase origin/main
# resolve conflicts, then:
git rebase --continue
git push --force-with-lease
```

Merging `main` creates merge commits and muddies PR history. After a rebase, update the remote with `--force-with-lease` (not `--force`).

### Git Commit Conventions

Never use `--no-verify` or `-n` when committing. The pre-commit hook runs Prettier on staged files and checks the branch name, and the commit-msg hook runs commitlint.

Follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) specification strictly. semantic-release reads the commit messages on `main` to pick the next version, so the type is not cosmetic: see "Release impact" below.

### Checks before committing

Run `npm run lint` (Prettier) before committing. There is no typecheck or unit test suite. If the change touches `plugins/`, `.claude-plugin/` or `scripts/`, run `jq empty` on `.claude-plugin/marketplace.json` and on each `plugins/*/.claude-plugin/plugin.json` and `plugins/*/.mcp.json` that exists (what CI's `validate` job runs), then run `claude plugin validate .` if the Claude CLI is installed. Fix failures your change caused, and report any that were already failing.

### Default branch

The default branch is `main`. Branch from `origin/main` and open PRs against it.

### PR alerts

No alerts apply to PRs in this repo.

### Commit Message Format

```text
<type>: <description>

[optional body]
```

### Required Components

#### Type (required)

Use one of these:

- `feat`: New or changed plugin capability, such as a new skill, command or MCP server entry. Releases a minor version.
- `fix`: Bug fix in a plugin, skill or manifest. Releases a patch version.
- `chore`: Maintenance tasks, dependency updates, CI, tooling, agent rules. No release.
- `docs`: Updates to the README or other documentation only. No release.
- `test`: Updates to tests or validation. No release.
- `style`: Style-only changes. No release.
- `refactor`: A refactor that doesn't fix, alter or add behavior/functionality. No release.

The commit checks also accept the other Conventional Commits types (`build`, `ci`, `perf` and `revert`) and an optional scope, such as `feat(hoodie)`. Use one when it describes the change better than the types above. Never use the `release` scope: it is reserved for the release job's own `chore(release):` commits. `perf` and `revert` release a patch version, like `fix`; `build` and `ci` release nothing.

#### Release impact

The merge to `main` decides the release, so choose the type for what plugin users will see:

- A change under `plugins/` that users should receive (a skill rewrite, a new tool entry) needs `feat` or `fix`. Committed as `chore` or `docs`, it ships nothing until the next `feat` or `fix`.
- A breaking change needs a `BREAKING CHANGE:` footer, which releases a major version. Don't rely on `!` after the type (`feat!:`): semantic-release runs with its default angular preset, which doesn't read the `!`, so such a commit releases nothing.
- Never edit a `version` field by hand, in `package.json`, `.claude-plugin/marketplace.json` or any `plugin.json`. The release job writes them (`scripts/bump-version.js`) and commits `chore(release): x.y.z [skip ci]`.

#### Description (required)

- Start with lowercase letter
- No period at end
- Concise summary of changes
- Use imperative mood ("add" not "added")

#### Body

Unless the commit is a trivial change and is fully explained in the description, you should add more detail in the body of the commit message. Summarize the changes in 1-3 sentences or phrases. Use bullet-points if appropriate. Always leave an empty line between the description (1st line) and the body.

### Examples

#### A new feature

```text
feat: add stock-out alert skill

This skill walks the user through finding SKUs that are out of stock across their stores.
```

#### A basic fix

```text
fix: correct the MCP server URL in plugin .mcp.json
```

### Branch Naming

Branch names should match: `^(?=.{8,40}$)(?:HOOD|ASK|AI)-\d+-[a-z0-9-]+$`. The pre-commit hook checks it. It also accepts `main` and the branches agents and bots create (`cursor/…`, `claude/…`, `dependabot/…`), which aren't for ticket work.

**When implementing work from a Jira ticket (HOOD-XXX, ASK-XXX or AI-XXX):** Always create the branch using the ticket format, e.g. `HOOD-4231-add-filter-options`.

Valid patterns:

- `HOOD-123-feature-name`, `ASK-456-fix-bug` or `AI-175-fix-mcp-token-info` — use when implementing Jira ticket work (8–40 chars total)

### Creating/Updating Pull Requests

Use `gh pr create` to create pull requests. When generating PR descriptions, use the project PR template at `.github/pull_request_template.md`. Write the body to a scratch file and pass it with `--body-file`.

#### PR description style

- **No verbose prose.** Prefer bullet points, tables and diagrams. A reviewer should be able to scan every section.
- **Ticket keys as plain text** (`HOOD-1234`). GitHub autolinks them; never write a Markdown Jira link.
- **Delete what doesn't apply:** an optional section or bullet with nothing to say, and every template comment you've answered. Never leave a placeholder.
- **Verify every claim** against the diff or the code.

#### PR description sections

| Section                 | What goes in it                                                                                                                                                        |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Context**             | The ticket key; what the PR introduces or fixes; known deviations from the ticket and why; what's deliberately out of scope                                            |
| **Reviewer guide**      | How to review it, commit by commit (see below). The PR author may write or edit this.                                                                                  |
| **Diagrams**            | Optional. A Mermaid diagram (flowchart, sequence, state, class, entity relationship…) only where it explains the change faster than words. Don't assume one is needed. |
| **Validation**          | Numbered steps a reviewer can follow (see below)                                                                                                                       |
| **Acceptance criteria** | Numbered. Taken from the Jira ticket when it defines them, otherwise derived from the change.                                                                          |

#### PR Reviewer guide section

- One table row per commit, in order: `#`, commit subject, file count, what to look at. Group trivial runs of commits into one row (e.g. `2–4`).
- Mark ⚠️ any commit that changes what plugin users receive or how releases work: `plugins/`, `.claude-plugin/marketplace.json`, `.releaserc.json`, `scripts/`, CI workflows.
- **Fastest path:** what to read first, then the ⚠️ commits.
- **Shared-code impact:** for each ⚠️ commit, what every installed user gets after the release, and what is deliberately unchanged.

#### PR Validation section

A reviewer follows these steps without the author on hand, so they must be specific.

- **Numbered steps.** Each says where, what to do, and the observable result. Not "check the plugin works" but "`claude plugin validate .` reports `Validation passed`".
- **Deploy target:** there is no preview environment. Merging to `main` releases the marketplace through semantic-release, so a change to a plugin is only used once it is released. To try an unreleased change, add the branch's checkout as a marketplace with `/plugin marketplace add <path>`.
- **Order:** check the existing behaviour first, then the new.
- **Link to the criteria:** reference the acceptance criteria a step proves, e.g. "(AC 2)".
- Do not add a `**QA user:**` line: nothing here is tested in a browser.

The PR title should also follow the [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) specification.
