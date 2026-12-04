# hoodie-plugins

A [Claude Code plugin marketplace](https://docs.claude.com/en/docs/claude-code/plugins) for Hoodie Analytics. Currently ships one plugin, **hoodie-analytics**, which connects Claude Code to the Hoodie Analytics MCP server.

## Installing

```
/plugin marketplace add Unifyd-Insights/hoodie-plugins
/plugin install hoodie-analytics@hoodie-plugins
```

## Plugins

### hoodie-analytics

Connects to the Hoodie Analytics MCP server (`https://mcp.hoodieanalytics.com/mcp`), giving Claude access to cannabis retail and wholesale market intelligence tools. It also ships these skills:

- **`acv-decomposition-dashboard`** — two-month ACV decomposition dashboard for one or more brands in a state: won/lost stores, dollar bridge, whitespace, county map and market movers.
- **`shelf-check`** — shelf health report for a dispensary from a POS export plus Hoodie market data: keep, fix or cut verdicts per product line, replacements and a 30-day plan. Needs Python 3 with pandas, numpy and openpyxl (for Excel exports); the email-safe PDF also needs Playwright with Chromium.
- **`weekly-brand-reorder`** — weekly reorder grouped by brand from a POS or inventory export: purchase orders per brand and store, a Hoodie-branded page and a vendor CSV. Needs Python 3 with pandas and openpyxl, and LibreOffice to recalculate the workbook before the page is built (the skill uses the `xlsx` skill's `recalc.py`).

`shelf-check` and `weekly-brand-reorder` are exact copies of the skills the Hoodie MCP gateway serves as `skill://hoodie/shelf-check` and `skill://hoodie/weekly-brand-reorder`. Change them at the gateway's source first, then copy them here unchanged.

## Working with AI agents

Claude Code, Cursor and Codex read the same rules, so an agent works the same way whichever tool you use.

- **Rules:** [`.ai/rules`](.ai/rules) is the source of truth: `shared/` is identical in every Hoodie repo, `project/` is specific to this one. [CLAUDE.md](CLAUDE.md) imports them, and [AGENTS.md](AGENTS.md) and [`.cursor/rules`](.cursor/rules) summarise them. To change a rule, edit it in `.ai/rules`, then update AGENTS.md and the matching `.mdc` file. Change a `shared/` rule in the hoodie repo first and copy it here. See [`.ai/README.md`](.ai/README.md).
- **Commands:** the commit and PR workflows are skills in the `hoodie-dev` plugin: `/hoodie-dev:commit`, `/hoodie-dev:commit-atomic`, `/hoodie-dev:recommit-atomic`, `/hoodie-dev:pr` and `/hoodie-dev:pr-description`. This repo keeps no copies. Hoodie developers: install the internal `hoodie-dev` plugin, which provides the commit and PR skills.
- **Releases:** the commit type decides the version. `feat` releases a minor version, `fix` a patch and a `BREAKING CHANGE:` footer a major. Other types release nothing, so a change to a plugin that users should receive needs `feat` or `fix`. Never edit a `version` field by hand: the release job writes them. See [`.ai/rules/project/git.md`](.ai/rules/project/git.md).
- **Pull requests:** `/hoodie-dev:pr` fills in the [PR template](.github/pull_request_template.md). There is no preview environment: merging to `main` releases the marketplace. To try a change first, run `/plugin marketplace add <path to your checkout>` in Claude Code.

## Hoodie MCP Server tools

The Hoodie MCP gateway exposes the following tools to customer agents:

| Tool | Description |
| --- | --- |
| *Account tools* | |
| List owned (and distributed) brands | Returns the brands the user's account owns and the brands it distributes, as separate lists. |
| List owned dispensaries | Returns a list of dispensaries owned by the user's account. |
| *Market Intelligence tools (gated behind 'Market Intelligence Member' role)* | |
| ACV Volume Driver Analysis | Compares two months and returns monthly retail distribution metrics (ACV %, sales per $MM of ACV, dollars, units, SKU count, store count, weighted average price, days-in-stock %, out-of-stock SKU %) grouped by a single dimension (Brand, Category, Segment, State, Dispensary, etc.), each with the change vs. the comparison month. Scoped to the account's data entitlement. |
| Pivot Market Intelligence data | Aggregates modelled retail sales across the Market Intelligence data set (last 13 months). Choose row/column dimensions (brand, category, segment, state, dispensary, time, etc.) and measures (dollars, units, price, share, month-over-month change) to build a pivot table. |
| *Retail tools* | |
| Pivot Retail POS data | Aggregates actual point-of-sale data for stores the account owns, or stores sharing data with the account's brands via Hoodie Connect. Choose row/column dimensions and rolling-window measures (7/14/28/60/90-day, and 12-month: sales, units, margin, stock-out days, lost revenue, velocity). A current snapshot, not a historical time series. |
| *Menu tools* | |
| Pivot the latest cannabis menu snapshot | Aggregates current dispensary menu listings (assortment, pricing, availability) into a pivot table across chosen row/column dimensions — a live snapshot of what's on menus right now, rather than historical sales. |
| *Wholesale tools* | |
| List wholesale customers | Returns wholesale customers with at least one order on this subscription. |
| List wholesale customer locations | Returns customer–location links for customers with orders on this subscription. |
| List wholesale products | Returns wholesale catalog products for this subscription, each with nested variants and inventory. |
| List wholesale variants | Returns wholesale product variants for this subscription, each with nested product and inventory. |
| List wholesale inventory | Returns inventory rows for this subscription with nested product, variant, and location. |
| List wholesale orders | Returns wholesale ERP orders for this subscription with nested customer and line items. |
| List wholesale order items | Returns wholesale order line items for this subscription with nested order, product, and variant. |
