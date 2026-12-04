# The refreshable report contract

Hoodie checks a report against these rules when it is saved and every time it runs. The structure is the same for every report; `example-report.html` follows all of it.

## The file

- One complete HTML document, at most 4 MB, saved data included.
- Exactly **one** manifest block and exactly **one** data block, both `<script type="application/json">` elements, normally in `<head>`.
- A global `async function load(hoodie, context)` and a global `function render(model, context)`, each declared with the `function` keyword in an ordinary `<script>` (not `type="module"`). A `const load = …` or a module script does not create a global, and the report is refused when it is saved.

## The manifest block

```html
<script type="application/json" id="hoodie-report-manifest">
  {
    "version": 2,
    "title": "Top brands by % ACV",
    "filterBindings": ["brands", "categories", "states", "...every other key the report follows"],
    "unboundFilters": {
      "invalidateKeys": ["medical", "recreational", "actualPrice", "accessoriesTypes"],
      "message": "Market Intelligence ACV data has no medical or recreational split, no prices and no accessory types, so these filters cannot apply to this report."
    }
  }
</script>
```

| Field | Rule |
|---|---|
| `version` | Always `2`. |
| `title` | 1–200 characters. Shown in the Hoodie gallery and as the report's name. |
| `filterBindings` | The filter keys whose value comes from the viewer's filters in Hoodie. |
| `unboundFilters.invalidateKeys` | The filter keys the report does not follow. |
| `unboundFilters.message` | Required when any key is unbound: why, in a sentence or two. Viewers see it on those filters in Hoodie's filter bar. |
| `unboundFilters.invalidateValues` | Optional: specific values of a *bound* key that do not apply, such as `{ "categories": ["Accessories"] }`. The key itself stays bound. |

**Every one of these 41 keys must appear in exactly one of `filterBindings` and `unboundFilters.invalidateKeys`:**

`brands`, `brandIds`, `banners`, `categories`, `segments`, `subsegments`, `countryCodes`, `states`, `cities`, `dispensaryIds`, `dispensaries`, `unit`, `quantity`, `cmIds`, `menuIds`, `medical`, `recreational`, `productPresentations`, `actualPrice`, `infusedPreRoll`, `concentrateTypes`, `flavors`, `flowerTypes`, `flowerPackagings`, `packSizes`, `cannabisTypes`, `accessoriesTypes`, `deliveryOptions`, `storeTypes`, `strains`, `delivery`, `affluency`, `urbanicity`, `ageSkew`, `hoodieSegments`, `countyNames`, `countyCodes`, `parentBrands`, `brandCompanies`, `dispensaryCompanies`, `cannabinoids`

Bind by default. Unbind a key only when a tool the report calls does not accept it, or when following it would defeat what the report shows.

## The data block

```html
<script type="application/json" id="hoodie-report-data">
  {
    "asOf": "2026-11-05T14:05:00.000Z",
    "filters": { "states": ["Ohio"], "categories": ["Flower"] },
    "periods": { "{{latestMonth}}": "2026-09", "{{latestMonth-1}}": "2026-08" },
    "calls": [
      { "tool": "marketIntelligence.acvPivot", "args": { "...": "exactly what load passed" }, "result": { "meta": {}, "payload": {} } }
    ]
  }
</script>
```

| Field | Rule |
|---|---|
| `asOf` | When you made the calls, as an ISO timestamp. Shown as "Data as of …". |
| `filters` | The values you used for **bound** keys only. Leave out a bound key you did not filter on. `load` and `render` receive this as `context.filters`. |
| `periods` | Each period token you used and the month (`YYYY-MM`) it stood for. `load` and `render` receive this as `context.periods`. |
| `calls` | 1–25 entries, one for every call `load` makes with those filters: `tool` (dotted), `args` exactly as `load` passes them to `hoodie.call` (period tokens kept, Hoodie's filters not added; key order does not matter), and `result`, the tool's complete, unmodified response `{ "meta": …, "payload": … }`. If the response reaches you wrapped (as `{ "result": { "data": { "meta", "payload" } } }`), store only the inner `{ meta, payload }`. |

Opened on its own or from a public link, the report runs `load` against these calls: each `hoodie.call` returns the saved `result` whose `tool` and `args` match. A call `load` asks for that is not saved fails with "This report asked for a … call that was not saved with it".

## `load(hoodie, context)`

Hoodie runs `load` when the page opens, and in the app again whenever the viewer's bound filters change. It receives:

- `hoodie.call(tool, args)` — returns a promise of the tool's `{ meta, payload }`, or rejects with the tool's error.
- `context.filters` — the bound filter values in effect (the viewer's, or the saved ones).
- `context.periods` — filled in as calls with period tokens return.
- `context.asOf` — when this run's data was fetched.

How Hoodie makes each call:

- **Allowlisted tools only**, at most 25 calls per run, with the viewer's own access.
- **Filters:** for each bound key the call's `args.filterset.filterBy` does not set, Hoodie adds the viewer's value. A bound key the call sets — because its value came from an earlier result — is kept. So don't copy `context.filters` into `args` yourself.
- **Period tokens** — `{{latestMonth}}` or `{{latestMonth-N}}` (N up to 99) as a whole string value — become the tool's newest month, or N months before it. Market-intelligence tools only.
- Only `filterBy`, `keywordSearch`, `should` and `mustNot` are kept in a call's `filterset`.

`load` must be **deterministic**: given the same `context` and the same call results it must ask for the same calls with the same arguments. Don't read the clock, `Math.random`, or anything else. Return whatever `render` needs (usually an object of results).

If `load` throws or a call fails, the report shows the error and keeps what it drew last.

## `render(model, context)`

Called with what `load` returned and the same `context`. Write it so that:

- **It draws everything that depends on data**: KPIs, tables, charts, and headings that name a brand or a state. Static HTML holds only layout and labels that never change.
- **It shows data, not commentary.** No summaries, takeaways, insights, recommendations or sentences interpreting the figures, written out or templated: what is worth saying changes with the data, and a refresh cannot rewrite it. Text on the page is limited to the title, labels and headings, a line stating the filters and months, `meta.warnings`, and empty-state messages.
- **It can run more than once.** Clear what it drew before (`element.innerHTML = ''`, destroy and recreate a chart) instead of appending.
- **It finds columns by id, not position.** Pivot results list their `columns`; look up the index of the column you need. A run with other filters can return a different number of rows, or none: show an empty state, never throw.
- **It shows the months and filters it describes** (`context.periods`, `context.filters`) and **reports `meta.warnings`** where they apply.

## What the page can and cannot load

The report runs in a sandbox with a Content Security Policy. It cannot read the Hoodie session, and:

| Allowed | Not allowed |
|---|---|
| Inline `<script>` and `<style>` | `fetch`, XHR, WebSockets — any network call of its own |
| Scripts from `cdnjs.cloudflare.com`, `cdn.jsdelivr.net` and `unpkg.com`, pinned to an exact version | Scripts from anywhere else; libraries that need `eval` or `new Function` |
| Stylesheets from those hosts and Google Fonts; fonts from Google Fonts | Images from URLs — use inline SVG, `data:` URIs or `<canvas>` |
| `<canvas>`, SVG, Chart.js, D3 | Forms that submit, `<iframe>`, `<base>` |

Everything the report shows has to come from its calls.

## How it appears in Hoodie

- The **top of the page**, at a 16:10 proportion, becomes the gallery thumbnail. Put the title and the headline figure there. The thumbnail uses system fonts.
- Hoodie adds a small status label in the **bottom-right corner** ("Data as of …", "Live", "Refreshing…"). Keep about 48px of bottom padding so it covers nothing.
- The report fills the width of the viewer. Use a fluid layout.

## Checklist before saving

- [ ] One manifest block and one data block, both valid JSON; manifest `version` is `2`.
- [ ] Each of the 41 filter keys is in exactly one of `filterBindings` and `unboundFilters.invalidateKeys`, and unbound keys have a `message`.
- [ ] `load` is a global `async function`, makes every call through `hoodie.call`, sets bound filter keys only from earlier results, and is deterministic.
- [ ] Every call `load` makes with the saved `filters` is in `calls`, with `args` exactly as `load` passes them and the complete response as `result`; every `tool` is dotted and allowed; at most 25.
- [ ] Every month in `args` is a whole-string period token, and only in `marketIntelligence.*` calls.
- [ ] `render` is a global `function`, draws every data-dependent figure and label, and survives being called twice and an empty result.
- [ ] No commentary or analysis anywhere on the page, written out or templated.
- [ ] No network calls, no images from URLs, and every external script has a pinned version.
- [ ] Headline at the top; bottom-right corner clear.
