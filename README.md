# Model Hub for OpenCode V2

**English** | [Русский](README.ru.md)

Manage providers and models, track TeamoRouter prices, and compare price and quality on an interactive Pareto chart in OpenCode Desktop. Model Hub combines [teamo-monitor](https://github.com/bddah/opencode-teamo-monitor) and [model-toggles](https://github.com/bddah/opencode-model-toggles).

## Installation

```sh
git clone https://github.com/bddah/opencode-model-hub.git ~/.config/opencode/model-hub
cd ~/.config/opencode/model-hub
npm install
```

Add the package to the existing `plugins` array in `~/.config/opencode/opencode.jsonc`:

```jsonc
{
  "plugins": [
    { "package": "./model-hub", "options": { "intervalMinutes": 20, "notify": "file" } }
  ]
}
```

Remove `teamo-monitor`, `teamo-pareto` and `model-toggles` from the plugin list and move their folders outside any auto-loaded `plugins` directory. This prevents duplicate polling and conflicting model settings. Model Hub uses separate storage and does not import history or switches. Copy custom scores into `quality.json` if needed.

Approve `server-rpc` in Desktop. Open the panel with `/model-hub` or `Mod+Shift+H`. The panel supports English and Russian.

## Catalog

Search by name or ID, switch providers or individual models on and off, or change all models of one provider at once. Bulk actions are disabled during search. Reset clears only Model Hub overrides, not your configuration or price history.

The chart includes every provider in your OpenCode catalog. Prices come from OpenCode's per-model costs, with live TeamoRouter prices taking precedence only for matching IDs under `teamorouter`. Models without comparable token prices appear as a separate grid of interactive points below the graph. They are not treated as free or ranked on the frontier. The same model from different providers has independent controls.

## Prices & Pareto

- Uncheck **Free models** to hide models marked Free in their name or ID, and offers with a weighted price below $0.01. Unknown prices are not zero.
- **Known token prices only** hides the unpriced grid. **Known quality only** excludes fallback scores marked `≈`. A numeric score in `quality.json` counts as explicit, even if it equals the fallback. Older auto-filled numeric scores cannot be distinguished from manual scores. New unrated entries use `null` until edited.
- Sync checks the existing JSON before replacing it and saves the previous file as `quality.json.bak`.

- Left-click a point to open its details. Right-click to toggle an editable model for its provider. You can also use the switch in its card.
- Disabled points dim and no longer contribute to the frontier. Right-click again to restore a model. Turn off **Available in OpenCode only** to see disabled points and compare models not listed locally.
- Solid red points without outlines indicate long-context surcharges. Select **No long-context surcharge** to exclude them.
- Scroll to zoom and drag to pan. Quality scores come from `quality.json`, not live benchmarks. Unknown models use the fallback score. Syncing adds missing scores, not OpenCode models.

## Monitoring and tools

Model Hub checks [TeamoRouter prices](https://teamorouter.com/models) at startup and every 20 minutes by default. It records price changes above 5%, all discount changes, and new or removed models. Set `notify` to `log` (default), `file` (`report.md`) or `off`. The catalog remains usable if pricing is unavailable.

Use `hub.best_value({availableOnly:true})` to rank available models with comparable prices across all OpenCode providers. In this mode `provider` is an OpenCode provider ID. Without `availableOnly`, the tool uses the live TeamoRouter list and `provider` refers to the vendor. Models are ranked by `quality / (input + outputWeight * output)`. Other `hub` tools: `list`, `set_provider`, `set_model`, `set_provider_models`, `reset`, `prices`, `tiered`, `discounts`, `changes`, `status`.

The `model-hub` RPC contract in `rpc.ts` exposes `list`, `setProvider`, `setModel`, `setProviderModels`, `reset`, `snapshot`, `refresh`, `updateModels` and `tieredPricing`.

## Development

Use Node.js 24. Run `npm run check` and `npm test`. The integration test uses simulated Desktop services and sample prices without changing your live catalog.
