---
name: refreshable-report
description: Build a single-file HTML report from Hoodie data that the user can save to Hoodie and keep refreshing there — it runs its own Hoodie tool calls again, in order and built from each other's results, with the viewer's filters and the latest months whenever it is opened. Use this whenever the user asks for a report, dashboard, scorecard or one-pager from Hoodie data that they want to keep, save, share with their team, or come back to later ("save this to Hoodie", "make this a report I can refresh", "turn this into a dashboard for my team"), or asks to update a report they saved before.
---

# Refreshable Hoodie report

Produces one HTML file that answers a question from Hoodie data **and carries the code that fetches it**. The report's `load(hoodie, context)` makes its Hoodie tool calls through `hoodie.call`, in whatever order it needs and with later calls built from earlier results, and its `render(model, context)` draws what `load` returned. Saved to Hoodie with `savedReports_save`, the report opens in the app, where Hoodie runs `load` again with the viewer's own filters and the latest months. Opened anywhere else, it replays the calls saved with it.

That only works if the file follows a fixed contract. Read `references/report-contract.md` before writing any HTML — every rule in it is checked when the report is saved or refreshed, and a report that breaks one is either refused or draws nothing. `references/example-report.html` is a complete, valid report to copy the structure from: two calls, the second built from the first.

## 1. Agree what the report answers

Ask (AskUserQuestion) only for what is not already clear from the conversation:

- **The question**, in one sentence — this becomes the title.
- **The time window**, in relative terms ("the latest month against the month before", "the last six months"), not fixed dates — the report should move with the data.

Then decide the filters yourself; don't ask the user to pick them.

## 2. Decide which filters the report follows

In Hoodie, a report follows the viewer's own filters for every filter key it **binds**. Bind **every filter that could sensibly narrow the report** — the default for a key is bound. Leave a key **unbound** only for a real reason, such as:

- a tool the report calls does not accept it (Market Intelligence ACV data, for example, has no `medical`, `recreational`, `actualPrice` or `accessoriesTypes`);
- the report is about that dimension itself in a way a filter would defeat (a report that compares *every* state cannot follow a state filter).

"It wasn't part of the question" is not a reason: a brand ranking can still follow a brand filter, and then ranks the viewer's brands.

Every one of the 41 keys in the contract must be either in `filterBindings` or in `unboundFilters.invalidateKeys` — a report that leaves one out is refused. `unboundFilters.message` gives the reason, in one or two sentences a viewer will read: Hoodie shows it on those filters in the filter bar. If you are unsure whether a tool accepts a filter, call it with that filter: an unsupported filter is refused with a message naming it.

A bound key the viewer has not set is simply not applied, so make sure the report still gives a sensible, bounded answer with no filters at all (rank and cap with `sort` and `pageSize` rather than relying on a filter to keep results small).

## 3. Write `load` and pull the data with it

Write `load` first, then make its calls yourself to get the data the report is saved with.

- **`load(hoodie, context)` makes every call** with `await hoodie.call(tool, args)`, and returns whatever `render` needs. Later calls may use earlier results: a list of brands, store ids, the top N of a ranking.
- **Don't put bound filters in `args`.** Hoodie adds the viewer's value to every call for each bound key the call does not set. Set a bound key in `args` only when its value comes from an earlier result (`brands: topFiveBrands`); that value is kept. Unbound keys you set are always kept.
- **Months are period tokens:** write `{{latestMonth}}`, `{{latestMonth-1}}` and so on wherever a month goes; Hoodie resolves them per call. Only the market-intelligence tools take them.
- **`load` must be deterministic:** it may depend only on `context` and on what the calls return — no dates, no random numbers. The saved copy works by asking for exactly the calls you saved.
- **Each call is one request.** Hoodie does not follow cursors: set `pageSize` (or the tool's equivalent) to cover what the report shows. At most 25 calls per run; keep it well below.
- **Only these tools**, written with a dot rather than an underscore:

  | MCP tool name | `tool` in `hoodie.call` |
  |---|---|
  | `marketIntelligence_acv` | `marketIntelligence.acv` |
  | `marketIntelligence_acvPivot` | `marketIntelligence.acvPivot` |
  | `marketIntelligence_pivotQuery` | `marketIntelligence.pivotQuery` |
  | `marketIntelligence_pivotQueryHistory` | `marketIntelligence.pivotQueryHistory` |
  | `menu_pivotQuery` | `menu.pivotQuery` |
  | `retail_pivotQuery` | `retail.pivotQuery` |
  | `filters_values` | `filters.values` |
  | `dispensaries_search` | `dispensaries.search` |
  | `wholesale_listProducts`, `_listVariants`, `_listInventory`, `_listOrders`, `_listOrderItems`, `_listCustomers`, `_listCustomerLocations` | `wholesale.listProducts`, … (same pattern) |

  Account tools are not on the list: a report must not depend on who opens it.

**Then pull the data:** pick the filter values the saved copy shows (`context.filters`, bound keys only), and make each call `load` would make, in order, through the MCP tools. For each one:

1. Record the call as `{ tool, args, result }` in the data block, where `args` are **exactly what `load` passes to `hoodie.call`** — period tokens and all, without the filters Hoodie adds. Key order doesn't matter; values do.
2. Make the real MCP call with those `args`, plus the saved filter values added for each bound key the call does not set, and the tokens replaced by real months.
3. Store the **complete, unmodified** response (`{ meta, payload }`) as `result`, and build the next call's `args` from it exactly as `load` does.

Read `meta.warnings` on every response, as always. A warning that changes what a figure means belongs in the report, next to the figure.

## 4. Write the rest of the report

Follow `references/report-contract.md`. In short:

1. **Manifest block** — the title, `filterBindings` and `unboundFilters` from step 2.
2. **Data block** — `asOf` (now), the bound filter values you used, the month each period token stood for, and the recorded calls from step 3.
3. **A global `render(model, context)`** that builds the whole page from what `load` returned: every number, ranking, chart and data-dependent label. Never type a figure into the HTML — after a refresh it would be wrong. Show which months (`context.periods`) and filters (`context.filters`) the page describes.
4. **No commentary or analysis.** The report shows the data; it does not interpret it. No summaries, takeaways, insights, recommendations or sentences that describe what the figures mean ("Brand A leads the market", "sales fell sharply") — not even as templates filled in by `render`. Which facts are worth saying, and how to say them, depends on the data, so text written for today's figures misleads after a refresh. Put your analysis in the conversation instead, alongside the report. What the page may hold is a title, labels and headings, a line stating the filters and months, `meta.warnings`, and empty-state messages.
5. **Look and feel** — a clear headline and the most important figure at the top (the top of the page becomes the gallery thumbnail), then the detail. Leave the bottom-right corner clear: Hoodie places a status label there.

Before saving, check the file against the checklist at the end of `references/report-contract.md`. If you can open a browser (in Claude Code, with Playwright), open the file on its own: it must draw without a "call that was not saved" message, which would mean a recorded call does not match what `load` asks for.

## 5. Save it to Hoodie

> **TEMPORARY (local testing — remove before merge):** call the `savedReports_` tools (`list`, `get`, `prepareUpload`, `save`, `update`, `restoreVersion`) on the **`hoodie-local`** MCP server only (tool names `mcp__hoodie-local__savedReports_save` and so on). Do not use the `savedReports_` tools from any other Hoodie server. If `hoodie-local` is not connected, stop and say so.

Only save when the user asked to keep the report. Saving is not part of answering a question. It is saved private to the user; they can share it with their team, or publish a link, from Hoodie.

**Send the file by upload, not inline.** A report is tens of kilobytes: written out as a tool argument it costs a token for every few characters and takes minutes. Instead, the file goes from your shell straight to Hoodie, and the save call carries only its id:

1. Write the finished report to `report.html` and get its size and SHA-256: run `<this skill's base directory>/scripts/report_digest.sh report.html`, which prints `{"sizeBytes": …, "sha256": "…"}`, or run `wc -c < report.html` and `shasum -a 256 report.html` (`sha256sum` on Linux) yourself.
2. Call `savedReports_prepareUpload` with that `sizeBytes` and `sha256`.
3. Run the `uploadCommand` it returns, exactly as given, from the folder holding `report.html` (or change only `@report.html` to the file's path). It prints JSON naming the `uploadId` when it succeeds.
4. Call `savedReports_save` with the `uploadId`.

If the upload command fails, read its message: an expired or used link needs a new `prepareUpload`; a size or hash mismatch means the file changed after step 1. Only when you have no shell, or the shell cannot reach Hoodie (on claude.ai the sandbox's network settings must allow the Hoodie app's domain), call `savedReports_save` with the whole file as `html` instead.

- **On success**, give the user the returned `url` and tell them: it opens with the saved data, refreshes with their own filters, and Update in Hoodie saves the refreshed data.
- **If it is refused**, the message names what to fix (a missing block, a filter key in neither list, a tool that is not allowed, a malformed call). Fix the file, upload it again (a new `prepareUpload`), and save again — once. If it is refused again, show the user the message rather than retrying.
- **If `savedReports_save` is not available** to you, say that saving to Hoodie is not available on their connection yet, and offer the HTML file itself. Do not try another way of getting it into Hoodie.

## Updating a saved report

When the user wants to change a report they saved before ("add a column to my ACV report", "make the brand report follow county too"):

1. **Find it** with `savedReports_list`. If more than one could match, ask which; give titles, not ids. Only reports with `isOwner: true` can be changed — if the user does not own it, say so, and offer to build a new report from it instead.
2. **Fetch it** with `savedReports_get`, and run its `downloadCommand`, which saves the report as stored — data block included, possibly newer data than when it was first saved — to `report.html`. Note its `version`. (Only without a shell, pass `includeHtml: true` and work from the `html` it returns.)
3. **Change only what was asked**, following the same rules as a new report. If `load` now makes different calls, or calls with different arguments, pull the data again (step 3) so the data block's calls match `load`. If `load` is unchanged, keep the data block as it is.
4. **Save it as a new version**: upload the file as in step 5, then call `savedReports_update` with the `reportId`, the `uploadId`, `baseVersion` set to the version you fetched, and a short `note` on what changed. It keeps the report's link, its name in Hoodie, its sharing and its public link. Before you call it, tell the user that everyone the report is shared with will see the new version; the earlier versions are kept, and can be brought back.

If the update is refused, the saved report is left unchanged. A conflict means the report has a newer version than the one you fetched: tell the user, fetch it again and reapply the change. For anything else, fix what the message names and try once more. Only update when the user asked to change that report; to keep both, save the new one with `savedReports_save` instead.

**Going back to an earlier version** ("undo my last change", "go back to the version from last week"): `savedReports_get` lists the report's versions. Call `savedReports_restoreVersion` with the `reportId` and the `version` to bring back; it becomes the newest version, so nothing is lost. Do not download and re-upload it.
