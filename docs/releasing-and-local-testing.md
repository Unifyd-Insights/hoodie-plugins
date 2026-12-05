# Releasing, and adding or testing a plugin locally

This repo is a public plugin marketplace. It currently lists one plugin, `hoodie-analytics`, in `plugins/hoodie/`.
Releases are automated with semantic-release.

## How a release works

1. A PR merges to `main`. The PR title and every commit must follow Conventional Commits (`check-pr-title.yml` and the
   commit-msg hook check this).
2. `release.yml` runs `semantic-release` on every push to `main`. It reads the commit types since the last release:

   | Commit                                       | Release       |
   | -------------------------------------------- | ------------- |
   | `feat`                                       | Minor version |
   | `fix`                                        | Patch version |
   | `BREAKING CHANGE:` footer in the body        | Major version |
   | `chore`, `docs`, `test`, `style`, `refactor` | No release    |

   `!` after the type does not count. The release uses the default angular preset, which doesn't read it.

3. When a release is due, semantic-release runs `scripts/bump-version.js <version>`. The script reads the plugin list
   from `.claude-plugin/marketplace.json` (and `.cursor-plugin/marketplace.json` if it exists). It writes the version to
   the marketplace file, to every plugin listed in it, and to each plugin's `plugin.json` under its `source` folder.
4. semantic-release commits `CHANGELOG.md`, the marketplace files and every `plugins/*/.claude-plugin/plugin.json` (and
   Cursor manifests) as `chore(release): x.y.z [skip ci]`, tags the release and creates a GitHub release.

A change under `plugins/` that users should receive needs `feat` or `fix`. Committed as `chore` or `docs`, it ships
nothing until the next `feat` or `fix`.

Never edit a `version` field or `CHANGELOG.md` by hand. The release job writes them.

## Add a plugin

1. Create `plugins/<name>/.claude-plugin/plugin.json`. Copy `plugins/hoodie/.claude-plugin/plugin.json` and change
   `name`, `description` and `homepage` if needed. The `version` is set at release time.
2. Add the plugin to `plugins` in `.claude-plugin/marketplace.json` with `name`, `source` (`./plugins/<name>`),
   `description` and `version`. Copy the version from the marketplace's top-level `version`.
3. If the plugin talks to an MCP server, add `plugins/<name>/.mcp.json`.
4. Add `jq empty` steps for the new `plugin.json` and `.mcp.json` to the `validate` job in `.github/workflows/ci.yml`.
   The job lists each file by name.
5. Add a short entry for the plugin to the README's "Plugins" section.

`scripts/bump-version.js` and `.releaserc.json` need no change: they pick up every plugin listed in the marketplace.
The script exits with an error if a listed plugin has no `plugin.json`.

This repo is public. Keep internal hostnames, credentials, customer names and private repository links out of plugins.

## Add a skill

1. Create `plugins/<plugin>/skills/<skill-name>/SKILL.md`. The file starts with front matter holding `name` and
   `description`. The description is what tells Claude when to use the skill, so say when it applies.
2. Put longer material the skill reads on demand in `plugins/<plugin>/skills/<skill-name>/references/`, and link it
   from `SKILL.md`.
3. List the skill in the README's "Plugins" section and in `plugins/<plugin>/README.md`.
4. Commit it as `feat` (or `fix` for a correction) so the next release ships it.

Two skills, `shelf-check` and `weekly-brand-reorder`, come from the Hoodie MCP gateway. Change them at the gateway first
and bring the change here. See [CLAUDE.md](../CLAUDE.md).

## Test a plugin or skill locally

Run `npm ci` once. Then, from the repo root:

1. Check the JSON and the manifests:

   ```bash
   npm run lint
   claude plugin validate .
   ```

2. Try the unreleased change in Claude Code, in either of these ways:
   - Load one plugin for a single session, without installing it: `claude --plugin-dir ./plugins/<name>`. This is the
     easier option, because it doesn't touch your installed marketplaces.
   - Add your checkout as a marketplace and install from it. Your checkout and the released marketplace have the same
     name, `hoodie-plugins`, so if the released one is registered, remove it first with
     `/plugin marketplace remove hoodie-plugins`. Then run `/plugin marketplace add <path to this checkout>` and
     `/plugin install <plugin>@hoodie-plugins`. When you're done, remove the local marketplace the same way and add the
     released one back with `/plugin marketplace add Unifyd-Insights/hoodie-plugins`.

3. Run the skill in a Claude Code session, for example `/hoodie-analytics:shelf-check`, and check that it behaves as its
   `SKILL.md` describes.

To check the release script without releasing, copy the repo to a scratch folder, run
`node scripts/bump-version.js 9.9.9` there, and look at the diff. Don't run it in your checkout. It rewrites the version
fields.
