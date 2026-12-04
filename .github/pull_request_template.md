## Context

- **Ticket:** HOOD-####
- **Change:** <!-- 2–5 bullets: what this introduces or fixes, in user/reviewer terms -->
- **Deviations from the ticket:** <!-- known differences from the ticket's description or acceptance criteria, and why; "None" if none -->
- **Out of scope:** <!-- deliberately deferred, with ticket keys if known; delete if none -->

## Reviewer guide

<!-- May be written or edited by the PR author. One row per commit, in order; group trivial runs (e.g. 2–4). Mark ⚠️ any commit that changes what plugin users receive or how releases work: plugins/, marketplace.json, .releaserc.json, scripts/, CI workflows. -->

| #   | Commit | Files | What to look at |
| --- | ------ | ----- | --------------- |

**Fastest path:** <!-- what to read first, then the ⚠️ commits -->

**Shared-code impact:** <!-- for each ⚠️ commit: what every installed user gets after the release, and what is deliberately unchanged; delete if none -->

## Diagrams

<!-- Optional: a Mermaid flowchart, sequence, state, class or ER diagram, where it explains the change faster than words. Delete this section if not useful. -->

## Validation

<!-- Numbered, specific steps a reviewer can follow: each says where, what to do and what you should see. Check the existing behaviour first, then the new. There is no preview environment: merging to main releases the marketplace through semantic-release. To try an unreleased change, run `/plugin marketplace add <path to the checkout>` in Claude Code. The commit type picks the release version: feat = minor, fix = patch, others = no release. -->

1.

## Acceptance criteria

<!-- Numbered. Taken from the Jira ticket where it defines them, otherwise derived from the change. Validation steps reference them, e.g. "(AC 2)". -->

1.
