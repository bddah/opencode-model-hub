import plugin from "@opencode/plugin"
import ui from "@opencode/ui"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface Tier {
  thresholdTokens: number | null
  inputMultiplier: number
  outputMultiplier: number
}

interface ModelWire {
  free: boolean
  knownQuality: boolean
  outputWeight: number
  modelID: string
  name: string
  provider: string
  quality: number
  input: number | null
  output: number | null
  cacheIn: number | null
  cacheOut: number | null
  blended: number | null
  value: number | null
  discount: number | null
  context: string
  unit: string
  llm: boolean
  outputModalities: string[]
  tiered: boolean
  tiers: Tier[]
}

interface QualitySource {
  name: string
  url: string
}

interface Snapshot {
  at: number
  prices: ModelWire[]
  qualitySource?: QualitySource
  version?: string
}

type Lang = "en" | "ru"
interface CatalogModel {
  id: string
  name: string
  type: string
  enabled: boolean
  baseEnabled: boolean
  disabled: boolean
  locked: boolean
}

interface ProviderWire {
  id: string
  name: string
  activation: string
  available: boolean
  enabled: boolean
  disabled: boolean
  locked: boolean
  models: CatalogModel[]
}

interface ListOutput {
  quotes?: ModelWire[]
  providers: ProviderWire[]
  disabledProviders: string[]
  disabledModels: string[]
}
const CATALOG = {
  ru: {
    title: "Провайдеры и модели",
    language: "Язык интерфейса",
    summary: (providers: number, enabledModels: number, totalModels: number, offProviders: number) =>
      `Провайдеров: ${providers} (выключено: ${offProviders}) · моделей включено: ${enabledModels} из ${totalModels}`,
    refresh: "Обновить",
    reset: "Сбросить всё",
    resetTitle: "Вернуть провайдеров и модели к состоянию из конфигурации",
    searchPlaceholder: "Поиск провайдера или модели…",
    error: "Ошибка: ",
    loading: "Загрузка…",
    noProviders: "Ничего не найдено",
    providerOff: "выключен",
    disabledInConfig: "выключено в конфигурации",
    modelsCount: (on: number, total: number) => `моделей: ${on}/${total}`,
    showModels: (on: number, total: number) => `Модели (${on}/${total})`,
    enableAll: "Включить все",
    disableAll: "Выключить все",
  },
  en: {
    title: "Providers & models",
    language: "Interface language",
    summary: (providers: number, enabledModels: number, totalModels: number, offProviders: number) =>
      `Providers: ${providers} (off: ${offProviders}) · models enabled: ${enabledModels} of ${totalModels}`,
    refresh: "Refresh",
    reset: "Reset all",
    resetTitle: "Restore providers and models to the configured state",
    searchPlaceholder: "Search provider or model…",
    error: "Error: ",
    loading: "Loading…",
    noProviders: "Nothing found",
    providerOff: "off",
    disabledInConfig: "disabled in config",
    modelsCount: (on: number, total: number) => `models: ${on}/${total}`,
    showModels: (on: number, total: number) => `Models (${on}/${total})`,
    enableAll: "Enable all",
    disableAll: "Disable all",
  },
} as const

type Strings = (typeof CATALOG)[Lang]

// ---------------------------------------------------------------------------
// i18n (EN / RU), выбор сохраняется в Store
// ---------------------------------------------------------------------------

const STRINGS = {
  ru: {
    updateModels: "Синхронизировать модели",
    updateModelsTitle: "Перечитать список моделей с teamorouter.com; новые модели получат базовую оценку качества в quality.json",
    refresh: "Обновить цены",
    refreshTitle: "Загрузить свежие цены с teamorouter.com",
    language: "Язык интерфейса",
    updateDone: (total: number, added: number) =>
      `Моделей: ${total}. Добавлено новых: ${added}${added ? " (им присвоена базовая оценка качества)" : ""}.`,
    snapshotLine: (t: string, n: number, f: number, c: number) =>
      `Снапшот: ${t} · моделей: ${n} · на фронтьере: ${f} · с тарифами по контексту: ${c}`,
    allProviders: "Все провайдеры",
    searchPlaceholder: "Поиск модели…",
    free: "Free-модели (цена ~0)",
    textOnly: "Только текстовые (LLM)",
    textOnlyTitle:
      "Неактивные модели с генерацией изображений/видео и структурированным выводом (Jev): остаются на графике серыми, без выбора",
    excludeTiered: "Без надбавки за длинный контекст",
    excludeTieredTitle: "Скрыть модели с повышенной ценой при длинном контексте",
    legendOff: "выключена",
    legendFrontier: "фронтьер",
    legendTier: "тариф по контексту (цены свыше порога умножаются)",
    legendFree: "free",
    error: "Ошибка: ",
    retry: "Повторить",
    noModels: "Нет моделей под текущие фильтры",
    aria: "Pareto frontier: качество по вертикали, цена по горизонтали",
    qualityAxis: "Качество",
    priceAxis: "Цена $ за 1M токенов (вход + выход, лог. шкала)",
    context: "контекст",
    qualityCol: "Качество:",
    priceCol: "цена:",
    valueCol: "Value:",
    discountCol: "скидка:",
    tierLine: "Тарифы по контексту: ",
    wholeContext: "весь контекст",
    per1M: "за 1M",
    freePrice: "бесплатно",
    clickHint: "ЛКМ по точке: карточка модели. ПКМ: включить или выключить модель.",
    cQuality: "Качество",
    cInput: "Вход $/1M",
    cOutput: "Выход $/1M",
    cTotal: "Сумма $/1M",
    cValue: "Цена/качество",
    cDiscount: "Скидка",
    cContext: "Контекст",
    qualityLinkTitle: (name: string) =>
      `Оценка из локальной карты quality.json (seed: ${name}). Открыть бенчмарк`,
    qualityLinkAria: (score: number, name: string) => `Качество ${score} из 100 – открыть бенчмарк ${name}`,
    closeCard: "Закрыть карточку",
    tierTitle: "Тарифы по длине контекста",
    tierDesc: "Базовые цены действуют до порога; свыше него применяются множители.",
    tierThreshold: "Порог:",
    tierExample: (a: string, b: string) => `Пример: контекст 500K → in ${a} / out ${b} $/1M`,
    frontierTop: (n: number) => `Топ на фронтьере (${n})`,
    pts: "очков",
    tierListTitle: (n: number) => `Тарифы по длине контекста (${n})`,
    tierListEmpty: "Нет моделей с контекстными тарифами.",
    zoomIn: "Приблизить",
    zoomOut: "Отдалить",
    zoomReset: "Сбросить масштаб",
    zoomHint: "Колесо мыши – масштаб, перетаскивание – сдвиг",
    inactiveTitle: "Без сопоставимой цены за 1 млн токенов",
    legendInactive: "неактивные (image / video / structured)",
  },
  en: {
    updateModels: "Sync models",
    updateModelsTitle:
      "Re-read the model list from teamorouter.com; new models get a base quality score in quality.json",
    refresh: "Refresh prices",
    refreshTitle: "Fetch fresh prices from teamorouter.com",
    language: "Interface language",
    updateDone: (total: number, added: number) =>
      `Models: ${total}. Newly added: ${added}${added ? " (base quality score assigned)" : ""}.`,
    snapshotLine: (t: string, n: number, f: number, c: number) =>
      `Snapshot: ${t} · models: ${n} · on frontier: ${f} · context-tiered: ${c}`,
    allProviders: "All providers",
    searchPlaceholder: "Search model…",
    free: "Free models (price ≈ 0)",
    textOnly: "Text-only (LLM)",
    textOnlyTitle:
      "Inactive image/video-generation and structured-output (Jev) models: stay on the chart greyed out and unclickable",
    excludeTiered: "No long-context surcharge",
    excludeTieredTitle: "Hide models that cost more at longer context lengths",
    legendOff: "disabled",
    legendFrontier: "frontier",
    legendTier: "context tier (prices above the threshold are multiplied)",
    legendFree: "free",
    error: "Error: ",
    retry: "Retry",
    noModels: "No models match the current filters",
    aria: "Pareto frontier: quality vertical, price horizontal",
    qualityAxis: "Quality",
    priceAxis: "Price $ per 1M tokens (input + output, log scale)",
    context: "context",
    qualityCol: "Quality:",
    priceCol: "price:",
    valueCol: "Value:",
    discountCol: "discount:",
    tierLine: "Context tiers: ",
    wholeContext: "whole context",
    per1M: "per 1M",
    freePrice: "free",
    clickHint: "Click a point for details. Right-click to enable or disable the model.",
    cQuality: "Quality",
    cInput: "Input $/1M",
    cOutput: "Output $/1M",
    cTotal: "Total $/1M",
    cValue: "Price/quality",
    cDiscount: "Discount",
    cContext: "Context",
    qualityLinkTitle: (name: string) =>
      `Score from the local quality.json map (seeded from ${name}). Open benchmark`,
    qualityLinkAria: (score: number, name: string) => `Quality ${score} out of 100 – open ${name} benchmark`,
    closeCard: "Close details",
    tierTitle: "Context-tiered pricing",
    tierDesc: "Base prices apply below the threshold; above it, multipliers are applied.",
    tierThreshold: "Threshold:",
    tierExample: (a: string, b: string) => `Example: 500K context → in ${a} / out ${b} $/1M`,
    frontierTop: (n: number) => `Frontier top (${n})`,
    pts: "pts",
    tierListTitle: (n: number) => `Context-tiered pricing (${n})`,
    tierListEmpty: "No context-tiered models.",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    zoomReset: "Reset zoom",
    zoomHint: "Mouse wheel – zoom, drag – pan",
    inactiveTitle: "No comparable price per 1M tokens",
    legendInactive: "inactive (image / video / structured)",
  },
} as const

const DEFAULT_QUALITY_SOURCE: QualitySource = {
  name: "Arena Agent Leaderboard",
  url: "https://arena.ai/leaderboard/agent",
}


const NON_TEXT_MODEL_RE =
  /image|imagine|upscale|video|seedream|nano[\s_-]?banana|flux|imagen|dall-?e|midjourney|\bmj\b|^jev\b|sora|\bveo\b|kling|runway/i

// Активная (LLM) модель: признак llm с сервера, для старых снапшотов – по unit и имени/id.
function isTextModel(m: ModelWire): boolean {
  if (typeof m.llm === "boolean") return m.llm
  if (m.unit && m.unit !== "tokens") return false
  return !NON_TEXT_MODEL_RE.test(m.modelID) && !NON_TEXT_MODEL_RE.test(m.name)
}

function isTeamoRouterProvider(p: { id?: string; name?: string | null }): boolean {
  return p.id === "teamorouter" || p.id === "teamo" || /teamorouter/i.test(p.name ?? "")
}

// TeamoRouter model IDs may carry a context suffix in OpenCode config (e.g. `kimi-k3.1-pro[1M]`).
function priceModelID(id: string): string {
  return id.replace(/\[[^\]]+\]\s*$/, "")
}

// ---------------------------------------------------------------------------
// Pareto frontier computation & formatting
// ---------------------------------------------------------------------------

function paretoFrontier(models: ModelWire[]): ModelWire[] {
  const sorted = [...models]
    .filter((m) => m.blended !== null && m.blended > 0)
    .sort((a, b) => (a.blended ?? 0) - (b.blended ?? 0) || b.quality - a.quality)
  const frontier: ModelWire[] = []
  let bestQuality = -Infinity
  for (const m of sorted) {
    if (m.quality > bestQuality) {
      frontier.push(m)
      bestQuality = m.quality
    }
  }
  return frontier
}

const fmt = (v: number | null) => {
  if (v === null) return "–"
  // Округляем, чтобы произведения множителей тарифов не давали 1.2000000000000002.
  const r = Math.round(v * 1e6) / 1e6
  if (r >= 1) return `$${Number(r.toFixed(4))}`
  return `$${r.toFixed(r < 0.01 ? 4 : 2)}`
}

const fmtCtx = (tokens: number | null) => {
  if (!tokens) return "–"
  return tokens >= 1_000_000 ? `${Number((tokens / 1_000_000).toFixed(1))}M` : `${Math.round(tokens / 1000)}K`
}

const fmtMul = (n: number) => `×${String(n).replace(/\.0+$/, "")}`

const tierLabel = (m: ModelWire, wholeContext: string): string => {
  return m.tiers.map(t => {
    const th = t.thresholdTokens ? `>${fmtCtx(t.thresholdTokens)}` : wholeContext
    return `${th}: in ${fmtMul(t.inputMultiplier)}, out ${fmtMul(t.outputMultiplier)}`
  }).join(' · ')
}

// Множители для примера с контекстом 500K (совпадает с карточкой модели).
const tierExample = (m: ModelWire, template: (a: string, b: string) => string): string => {
  const t = m.tiers.filter(t => (t.thresholdTokens ?? 0) < 500_000).pop()
  const inV = m.input !== null ? fmt(m.input * (t?.inputMultiplier ?? 1)) : "–"
  const outV = m.output !== null ? fmt(m.output * (t?.outputMultiplier ?? 1)) : "–"
  return template(inV, outV)
}

// ---------------------------------------------------------------------------
// Chart geometry (viewBox units)
// ---------------------------------------------------------------------------

const W = 640
const H = 420
const PAD = { l: 44, r: 12, t: 14, b: 34 }
const PLOT_W = W - PAD.l - PAD.r
const PLOT_H = H - PAD.t - PAD.b
const CHART_ASPECT = W / H

interface ChartBounds {
  logMin: number
  logMax: number
  qMin: number
  qMax: number
}

interface ChartPoint {
  m: ModelWire
  x: number
  y: number
  frontier: boolean
  inactive: boolean
}

interface ChartScale extends ChartBounds {
  px(price: number): number
  py(quality: number): number
  logAt(x: number): number
  qAt(y: number): number
}

interface ChartData {
  displayed: ModelWire[]
  frontier: ModelWire[]
  bounds: ChartBounds | null
  scale: ChartScale | null
  minSpanX: number
  minSpanY: number
  points: ChartPoint[]
  priceTicks: number[]
  priceGrid: number[]
  qTicks: number[]
  freeInView: boolean
}

function clampAxis(min: number, max: number, baseMin: number, baseMax: number, minSpan: number): [number, number] {
  const baseSpan = baseMax - baseMin
  const span = Math.min(Math.max(max - min, Math.min(minSpan, baseSpan)), baseSpan)
  let lo = min
  if (lo < baseMin) lo = baseMin
  if (lo + span > baseMax) lo = baseMax - span
  return [lo, lo + span]
}

// ---------------------------------------------------------------------------
// Plugin
// ---------------------------------------------------------------------------

export default plugin.defineWindow((ctx) => {
  const Server = ctx.GetService("Server")
  const Store = ctx.GetService("Store")
  const Layout = ctx.GetService("Layout")
  const System = ctx.GetService("System")

  const changed = ctx.CreateSignal()
  const langStore = Store.Value<Lang>("lang", "ru")
  const searchEditor = ctx.CreateEditor("")

  const CYAN = ui.hex("#22d3ee")
  const SURCHARGE = ui.hex("#ef4444")
  const DIM = ui.hex("#8994a668")
  const DIM_RED = ui.hex("#ef444455")
  const AMBER = ui.hex("#f59e0b")
  const DARK_STROKE = ui.hex("#0f172a")

  // --- state -----------------------------------------------------------------

  let lang: Lang = langStore.Get() === "en" ? "en" : "ru"
  let models: ModelWire[] = []
  let at: number | null = null
  let qualitySource: QualitySource | null = null
  let loading = true
  let updating = false
  let updateInfo: { total: number; added: number } | null = null
  let pluginVersion: string | null = null
  let error: string | null = null
  let selectedID: string | null = null
  let hoverID: string | null = null
  let showFree = true
  let knownQualityOnly = false
  let pricedOnly = false
  let hasToggles = false
  let textOnly = false
  let excludeTiered = false
  let provider = ""
  let query = searchEditor.Text()
  let chartView: ChartBounds | null = null
  let showFrontier = false
  let showTiered = false
  let showInactive = false
  let lastLoadedAt = 0
  let drag: { x: number; y: number; v: ChartBounds } | null = null
  let dragging = false

  const L = () => STRINGS[lang]

  searchEditor.Changed.Connect((text) => {
    query = text
    chartView = null
    changed.Fire()
  })
  langStore.Changed.Connect((v) => {
    lang = v === "en" ? "en" : "ru"
    changed.Fire()
  })

  function setLang(v: Lang) {
    lang = v
    langStore.Set(v)
    changed.Fire()
  }

  function errorText(e: unknown): string {
    if (e && typeof e === "object" && "message" in e) return String((e as { message: unknown }).message)
    return String(e)
  }

  // --- RPC -------------------------------------------------------------------

  async function callRpc<T = any>(method: string, input: Record<string, unknown> = {}): Promise<T> {
    const res = await Server.RpcAsync("model-hub", method, input)
    if (!res.ok) {
      const detail = res.error || (res.text ? res.text.slice(0, 300) : `HTTP ${res.status}`)
      throw new Error(detail)
    }
    const body = res.json as any
    return (body && typeof body === "object" && "output" in body ? body.output : body) as T
  }

  function applySnapshot(data: Snapshot | undefined | null) {
    if (!data || !Array.isArray(data.prices)) return
    remote = data.prices
    mergePrices()
    at = typeof data.at === "number" ? data.at : null
    if (typeof data.version === "string" && data.version) pluginVersion = data.version
    const src = data.qualitySource
    if (src && src.url) qualitySource = src
    lastLoadedAt = Date.now()
  }

  async function load() {
    loading = true
    error = null
    changed.Fire()
    try {
      applySnapshot(await callRpc<Snapshot>("snapshot"))
    } catch (e) {
      error = errorText(e)
    } finally {
      loading = false
      changed.Fire()
    }
  }

  async function refresh() {
    if (loading || updating) return
    loading = true
    error = null
    updateInfo = null
    changed.Fire()
    try {
      applySnapshot(await callRpc<Snapshot>("refresh"))
      await loadCatalog()
    } catch (e) {
      error = errorText(e)
    } finally {
      loading = false
      changed.Fire()
    }
  }

  async function updateModels() {
    if (loading || updating) return
    updating = true
    error = null
    updateInfo = null
    changed.Fire()
    try {
      const result = await callRpc<{ added: number; total: number; at: number }>("updateModels")
      updateInfo = { total: result.total, added: result.added }
      applySnapshot(await callRpc<Snapshot>("snapshot"))
      await loadCatalog()
    } catch (e) {
      error = errorText(e)
    } finally {
      updating = false
      changed.Fire()
    }
  }

  const catalogSearch = ctx.CreateEditor("")

  const ACCENT = ui.hex("#22d3ee")
  const DANGER = ui.hex("#f87171")

  let providers: ProviderWire[] = []
  let catalogLoading = false
  let busy = false
  let catalogError: string | null = null
  let catalogQuery = catalogSearch.Text()
  let catalogAt = 0
  let openProviders: Record<string, boolean> = {}
  catalogSearch.Changed.Connect((text) => {
    catalogQuery = text
    changed.Fire()
  })
  function applyCatalog(data: ListOutput | undefined | null) {
    if (!data || !Array.isArray(data.providers)) return
    providers = data.providers
    hasToggles = data.disabledProviders.length > 0 || data.disabledModels.length > 0
    linked.clear()
    for (const p of providers) {
      for (const m of p.models) linked.set(`${p.id}/${m.id}`, { ...m, available: p.available })
    }
    local = data.quotes ?? []
    mergePrices()
    if (availableOnly) resetFilterView()
    catalogAt = Date.now()
  }

  async function loadCatalog() {
    if (busy || catalogLoading) return
    catalogLoading = true
    catalogError = null
    changed.Fire()
    try {
      applyCatalog(await callRpc<ListOutput>("list", {}))
    } catch (e) {
      catalogError = errorText(e)
    } finally {
      catalogLoading = false
      changed.Fire()
    }
  }

  async function mutate(method: string, input: Record<string, unknown>) {
    if (busy || catalogLoading) return
    busy = true
    catalogError = null
    changed.Fire()
    try {
      applyCatalog(await callRpc<ListOutput>(method, input))
    } catch (e) {
      catalogError = errorText(e)
    } finally {
      busy = false
      changed.Fire()
    }
  }

  function toggleProvider(id: string, enabled: boolean) {
    void mutate("setProvider", { providerID: id, enabled })
  }

  function toggleModel(providerID: string, modelID: string, enabled: boolean) {
    void mutate("setModel", { providerID, modelID, enabled })
  }

  function toggleAllModels(providerID: string, enabled: boolean) {
    void mutate("setProviderModels", { providerID, enabled })
  }

  function resetAll() {
    void mutate("reset", {})
  }

  // --- panel UI --------------------------------------------------------------

  function modelRow(p: ProviderWire, m: CatalogModel, l: Strings): UiNode {
    const price = prices.get(`${p.id}/${m.id}`)
    return ui.row(
      {
        key: `m:${p.id}/${m.id}`,
        w: "full",
        gap: 8,
        align: "center",
        px: 4,
        py: 3,
        radius: 4,
        hover: "surface-hover",
      },
      [
        ui.switch({
          checked: m.enabled,
          disabled: m.locked || busy || catalogLoading,
          label: m.name,
          onChange: (e) => toggleModel(p.id, m.id, !!e.checked),
        }),
        ui.col({ gap: 0, grow: 1, minW: 0 }, [
          ui.text(m.name, {
            size: 12,
            weight: "medium",
            color: m.enabled ? "text-base" : "text-weak",
            wrap: true,
          }),
          ...(price ? [ui.text(priceLabel(price), { size: 11, color: "text-interactive", tabular: true, wrap: true })] : []),
          ui.text(`${m.id}${m.type ? " · " + m.type : ""}${m.locked ? " · " + l.disabledInConfig : ""}`, {
            size: 10,
            color: "text-weaker",
            tabular: true,
            wrap: true,
          }),
        ]),
      ],
    )
  }

  function buildCatalog(view: View, props: PanelProps): UiNode {
    const l = CATALOG[lang]
    const children: UiNode[] = []
    const totalModels = providers.reduce((n, p) => n + p.models.length, 0)
    const enabledModels = providers.reduce((n, p) => n + (p.available ? p.models.filter((m) => m.enabled).length : 0), 0)
    const offProviders = providers.filter((p) => p.disabled).length

    children.push(
      ui.col({ w: "full", gap: 6 }, [
        ui.text(l.summary(providers.length, enabledModels, totalModels, offProviders), {
          size: 12,
          color: "text-weak",
          tabular: true,
          wrap: true,
        }),
        ui.row({ w: "full", gap: 6, align: "center", wrap: true }, [
          ui.button({
            text: l.refresh,
            size: "small",
            disabled: catalogLoading || busy,
            loading: catalogLoading,
            onPress: () => {
              void loadCatalog()
            },
          }),
          ui.button({
            text: l.reset,
            size: "small",
            variant: "ghost",
            disabled: catalogLoading || busy || !hasToggles,
            help: l.resetTitle,
            onPress: () => resetAll(),
          }),
        ]),
      ]),
    )

    if (catalogError) {
      children.push(
        ui.box({ w: "full", pad: 6, radius: 8, fill: "status-danger-bg" }, [
          ui.text(l.error + catalogError, { size: 12, color: "status-danger", wrap: true }),
        ]),
      )
    }

    children.push(
      ui.field({
        editor: catalogSearch,
        placeholder: l.searchPlaceholder,
        size: "small",
        clearable: catalogSearch.Text().length > 0,
      }),
    )

    const q = catalogQuery.trim().toLowerCase()
    const visible = providers.filter((p) => {
      if (!q) return true
      if (p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q)) return true
      return p.models.some((m) => m.name.toLowerCase().includes(q) || m.id.toLowerCase().includes(q))
    })

    if (catalogLoading && providers.length === 0) {
      children.push(
        ui.box({ w: "full", pad: 10, radius: 8, fill: "bg-weak", center: true }, [
          ui.text(l.loading, { size: 12, color: "text-weak" }),
        ]),
      )
    } else if (!catalogLoading && visible.length === 0) {
      children.push(
        ui.box({ w: "full", pad: 10, radius: 8, fill: "bg-weak", center: true }, [
          ui.text(l.noProviders, { size: 12, color: "text-weak" }),
        ]),
      )
    }

    for (const p of visible) {
      const providerMatches = !q || p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q)
      const models = providerMatches
        ? p.models
        : p.models.filter((m) => m.name.toLowerCase().includes(q) || m.id.toLowerCase().includes(q))
      const on = p.models.filter((m) => m.enabled).length
      const open = openProviders[p.id] ?? (q.length > 0 || isTeamoRouterProvider(p) || p.models.length <= 20)
      const toggleable = p.models.filter((m) => !m.locked)
      const allEnabled = toggleable.length > 0 && toggleable.every((m) => m.enabled)

      children.push(
        ui.col(
          {
            key: `p:${p.id}`,
            w: "full",
            gap: 4,
            pad: 8,
            radius: 10,
            fill: "surface-1",
            border: p.disabled ? DANGER : ACCENT,
            borderWidth: 1,
          },
          [
            ui.row({ w: "full", gap: 8, align: "center" }, [
              ui.switch({
                checked: p.enabled,
                disabled: p.locked || busy || catalogLoading,
                label: p.name,
                onChange: (e) => toggleProvider(p.id, !!e.checked),
              }),
              ui.col({ gap: 0, grow: 1, minW: 0 }, [
                ui.text(p.name, { size: 13, weight: "semibold", wrap: true }),
                ui.text(
                  `${p.id} · ${l.modelsCount(on, p.models.length)}${p.disabled ? " · " + l.providerOff : ""}${
                    p.locked ? " · " + l.disabledInConfig : ""
                  }`,
                  { size: 11, color: "text-weak", tabular: true, wrap: true },
                ),
              ]),
              ui.button({
                text: allEnabled ? l.disableAll : l.enableAll,
                size: "small",
                variant: "ghost",
                disabled: !!q || busy || catalogLoading || p.locked || toggleable.length === 0,
                onPress: () => toggleAllModels(p.id, !allEnabled),
              }),
            ]),
            ui.collapsible(
              {
                title: l.showModels(on, p.models.length),
                open,
                size: "small",
                onToggle: (e) => {
                  openProviders[p.id] = !!e.open
                  changed.Fire()
                },
              },
              [ui.col({ w: "full", gap: 2, pt: 4 }, models.map((m) => modelRow(p, m, l)))],
            ),
          ],
        ),
      )
    }

    return ui.col({ w: "full", h: "full", pad: 12, gap: 10, scrollY: true }, children)
  }
  let tab = "catalog"
  let availableOnly = false
  let prices = new Map<string, ModelWire>()
  const linked = new Map<string, CatalogModel & { available: boolean }>()
  let local: ModelWire[] = []
  let remote: ModelWire[] = []

  // Chart IDs are provider-qualified. Keep the original ID in linked for RPC.
  function mergePrices() {
    prices.clear()
    const teamoProviders = providers.filter((p) => isTeamoRouterProvider(p))
    const remoteMapped: ModelWire[] = []
    if (teamoProviders.length > 0) {
      for (const p of teamoProviders) {
        const exact = new Set(p.models.map((m) => m.id))
        const byNorm = new Map(p.models.map((m) => [priceModelID(m.id).toLowerCase(), m.id]))
        for (const m of remote) {
          const targetID = exact.has(m.modelID)
            ? m.modelID
            : (byNorm.get(priceModelID(m.modelID).toLowerCase()) ?? m.modelID)
          remoteMapped.push({ ...m, provider: p.id, modelID: targetID, name: `${m.name} · ${m.provider}` })
        }
      }
    } else {
      for (const m of remote) {
        remoteMapped.push({ ...m, provider: "teamorouter", name: `${m.name} · ${m.provider}` })
      }
    }
    for (const quote of [...local, ...remoteMapped]) {
      const key = `${quote.provider}/${quote.modelID}`
      const existing = prices.get(key)
      const merged: ModelWire = existing
        ? { ...quote, modelID: key, quality: existing.quality, knownQuality: existing.knownQuality }
        : { ...quote, modelID: key }
      merged.value = merged.blended !== null && merged.blended > 0 && merged.quality > 0 ? merged.quality / merged.blended : null
      prices.set(key, merged)
    }
    models = Array.from(prices.values())
  }

  function scoreLabel(m: ModelWire) {
    return m.knownQuality ? String(m.quality) : `≈${m.quality}`
  }

  function priceLabel(m: ModelWire) {
    const unit = m.unit === "tokens" ? (lang === "ru" ? "1 млн токенов" : "1M tokens") : m.unit
    const discount = m.discount ? " · -" + m.discount + "%" : ""
    return "↑ " + fmt(m.input) + "  ↓ " + fmt(m.output) + " / " + unit + " · " + scoreLabel(m) + "/100" + discount
  }

  function availability(m: ModelWire): UiNode {
    const entry = linked.get(m.modelID)
    if (!entry?.available) {
      const message = entry
        ? (lang === "ru" ? "Провайдер недоступен" : "Provider unavailable")
        : (lang === "ru" ? "Нет в каталоге OpenCode" : "Not in OpenCode catalog")
      return ui.text(message, { size: 12, color: "text-weak" })
    }
    const label = entry.locked ? CATALOG[lang].disabledInConfig : (lang === "ru" ? "Включено в OpenCode" : "Enabled in OpenCode")
    return ui.row({ gap: 8, align: "center" }, [
      ui.switch({ checked: entry.enabled, disabled: busy || catalogLoading || entry.locked,
        label: label + ": " + m.name, onChange: e => toggleModel(m.provider, entry.id, !!e.checked) }),
      ui.text(label, { size: 12 }),
    ])
  }

  // --- filters ---------------------------------------------------------------

  function provKey(p: string | undefined): string {
    return (p ?? "").trim().toLowerCase() || "-"
  }

  function baseModels(): ModelWire[] {
    let list = availableOnly ? models.filter(m => linked.has(m.modelID) && !isOff(m)) : models
    if (!showFree) list = list.filter(m => !m.free)
    if (knownQualityOnly) list = list.filter(m => m.knownQuality)
    if (pricedOnly) list = list.filter(m => m.blended !== null && m.blended >= 0 && m.unit === 'tokens')
    if (excludeTiered) list = list.filter((m) => !m.tiered)
    return list
  }

  function providerList(): string[] {
    return [
      ...new Set(
        models.map(m => provKey(m.provider)),
      ),
    ].sort()
  }

  function activeProvider(): string {
    const provs = providerList()
    return provs.includes(provider) ? provider : ""
  }

  function visibleModels(): ModelWire[] {
    let list = baseModels()
    const prov = activeProvider()
    if (prov) list = list.filter((m) => provKey(m.provider) === prov)
    const q = query.trim().toLowerCase()
    if (q) list = list.filter((m) => m.name.toLowerCase().includes(q) || m.modelID.toLowerCase().includes(q))
    return list
  }

  function isOff(m: ModelWire) {
    const entry = linked.get(m.modelID)
    return !!entry && (!entry.available || !entry.enabled)
  }

  function frontierModels(visible: ModelWire[]): ModelWire[] {
    return paretoFrontier(visible.filter(m => m.unit === 'tokens' && isTextModel(m) && !isOff(m)))
  }

  function selectModel(id: string | null) {
    selectedID = id
    changed.Fire()
  }

  function resetFilterView() {
    chartView = null
    hoverID = null
  }

  // --- chart data ------------------------------------------------------------

  function chartData(): ChartData {
    const visible = visibleModels()
    const frontier = frontierModels(visible)
    const frontierIDs = new Set(frontier.map((m) => m.modelID))
    const displayed = visible.filter(
      (m) => m.blended !== null && m.blended >= 0 && m.unit === "tokens" && m.quality > 0,
    )

    const empty: ChartData = {
      displayed,
      frontier,
      bounds: null,
      scale: null,
      minSpanX: 0.05,
      minSpanY: 4,
      points: [],
      priceTicks: [],
      priceGrid: [],
      qTicks: [],
      freeInView: false,
    }
    if (!displayed.length) return empty

    const prices = displayed.map((m) => m.blended ?? 0).filter((v) => v > 0)
    const qMax = 100
    const qMin = Math.max(
      0,
      Math.floor(Math.min(...displayed.map((m) => m.quality)) / 10) * 10 - 10,
    )
    let logMin = prices.length ? Math.log10(Math.min(...prices)) : 0
    let logMax = prices.length ? Math.log10(Math.max(...prices)) : 1
    if (logMax - logMin < 0.5) {
      const mid = (logMin + logMax) / 2
      logMin = mid - 0.25
      logMax = mid + 0.25
    }
    // Небольшой отступ по краям, чтобы крайние точки целиком помещались в области построения.
    const logPad = Math.max(0.03, (logMax - logMin) * 0.04)
    logMin -= logPad
    logMax += logPad
    const bounds: ChartBounds = { logMin, logMax, qMin, qMax }

    const minSpanX = Math.max(0.05, (bounds.logMax - bounds.logMin) / 40)
    const minSpanY = Math.max(4, (bounds.qMax - bounds.qMin) / 25)

    let v: ChartBounds
    if (chartView) {
      const [lmin, lmax] = clampAxis(chartView.logMin, chartView.logMax, bounds.logMin, bounds.logMax, minSpanX)
      const [qmin, qmax] = clampAxis(chartView.qMin, chartView.qMax, bounds.qMin, bounds.qMax, minSpanY)
      v = { logMin: lmin, logMax: lmax, qMin: qmin, qMax: qmax }
    } else {
      v = bounds
    }

    const spanX = v.logMax - v.logMin || 1
    const spanY = v.qMax - v.qMin || 1
    const px = (price: number) => {
      const lp = price > 0 ? Math.log10(price) : bounds.logMin
      return PAD.l + ((lp - v.logMin) / spanX) * PLOT_W
    }
    const py = (quality: number) => H - PAD.b - ((quality - v.qMin) / spanY) * PLOT_H
    const logAt = (x: number) => v.logMin + ((x - PAD.l) / PLOT_W) * spanX
    const qAt = (y: number) => v.qMin + ((H - PAD.b - y) / PLOT_H) * spanY
    const scale: ChartScale = { ...v, px, py, logAt, qAt }

    const raw = displayed
      .map((m) => {
        const x = px(m.blended ?? 0)
        const y = py(m.quality)
        // За пределами области построения точки не рисуем (canvas не поддерживает clip).
        if (x < PAD.l || x > W - PAD.r || y < PAD.t || y > H - PAD.b) return null
        return {
          m,
          x0: x,
          y0: y,
          frontier: frontierIDs.has(m.modelID),
          inactive: textOnly && !isTextModel(m),
        }
      })
      .filter((p): p is NonNullable<typeof p> => p !== null)

    // Неактивные рисуем первыми, чтобы активные точки были поверх.
    raw.sort((a, b) => Number(b.inactive) - Number(a.inactive))
    const points: ChartPoint[] = []
    // Keep distinct hit targets across neighbouring groups, not just exact ties.
    for (const p of raw) {
      let x = p.x0, y = p.y0
      for (let i = 0; i < 128; i++) {
        const radius = 13 * Math.sqrt(i)
        const cx = p.x0 + radius * Math.cos(i * 2.4)
        const cy = p.y0 + radius * Math.sin(i * 2.4)
        if (!inPlot(cx, cy) || points.some(q => (q.x - cx) ** 2 + (q.y - cy) ** 2 < 144)) continue
        x = cx
        y = cy
        break
      }
      points.push({ m: p.m, x, y, frontier: p.frontier, inactive: p.inactive })
    }

    const span = v.logMax - v.logMin
    const tickMults = span < 1.3 ? [1, 2, 5] : span < 2.5 ? [1, 2] : [1]
    const tickSet: number[] = []
    for (let e = Math.floor(v.logMin) - 1; e <= Math.ceil(v.logMax) + 1; e++) {
      for (const mul of tickMults) {
        const val = mul * Math.pow(10, e)
        const lx = Math.log10(val)
        if (lx < v.logMin - 1e-9 || lx > v.logMax + 1e-9) continue
        const x = px(val)
        if (x < PAD.l - 1 || x > W - PAD.r + 1) continue
        tickSet.push(val)
      }
    }
    const priceTicks = [...new Set(tickSet)].sort((a, b) => a - b)

    const gridMults = span < 0.7 ? [1, 1.5, 2, 3, 4, 5, 6, 8] : [1, 2, 5]
    const gridSet: number[] = []
    for (let e = Math.floor(v.logMin) - 1; e <= Math.ceil(v.logMax) + 1; e++) {
      for (const mul of gridMults) {
        const val = mul * Math.pow(10, e)
        const lx = Math.log10(val)
        if (lx < v.logMin - 1e-9 || lx > v.logMax + 1e-9) continue
        const x = px(val)
        if (x < PAD.l - 0.5 || x > W - PAD.r + 0.5) continue
        gridSet.push(val)
      }
    }
    const priceGrid = [...new Set(gridSet)].sort((a, b) => a - b)

    const qSpan = v.qMax - v.qMin
    const qStep = qSpan > 60 ? 25 : qSpan > 30 ? 10 : qSpan > 14 ? 5 : qSpan > 6 ? 2 : 1
    const qTicks: number[] = []
    const qStart = Math.ceil((v.qMin - 1e-9) / qStep) * qStep
    for (let q = qStart; q <= v.qMax + 1e-9; q += qStep) qTicks.push(Math.round(q * 10) / 10)

    const hasFree = displayed.some((m) => (m.blended ?? 1) <= 0)
    const freeX = px(0)
    const freeInView = hasFree && freeX >= PAD.l - 1 && freeX <= W - PAD.r + 1

    return {
      displayed,
      frontier,
      bounds,
      scale,
      minSpanX,
      minSpanY,
      points,
      priceTicks,
      priceGrid,
      qTicks,
      freeInView,
    }
  }

  function isLabeledPrice(val: number, ticks: number[]): boolean {
    return ticks.some((t) => Math.abs(t - val) <= Math.abs(val) * 1e-6)
  }

  // Liang–Barsky: обрезает отрезок прямоугольником области построения.
  function clipSegment(
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    xmin: number,
    xmax: number,
    ymin: number,
    ymax: number,
  ): number[] | null {
    let t0 = 0
    let t1 = 1
    const dx = x1 - x0
    const dy = y1 - y0
    const accept = (p: number, q: number): boolean => {
      if (p === 0) return q >= 0
      const r = q / p
      if (p < 0) {
        if (r > t1) return false
        if (r > t0) t0 = r
      } else {
        if (r < t0) return false
        if (r < t1) t1 = r
      }
      return true
    }
    if (!accept(-dx, x0 - xmin)) return null
    if (!accept(dx, xmax - x0)) return null
    if (!accept(-dy, y0 - ymin)) return null
    if (!accept(dy, ymax - y0)) return null
    return [x0 + t0 * dx, y0 + t0 * dy, x0 + t1 * dx, y0 + t1 * dy]
  }

  // Линия фронтьера, обрезанная по прямоугольнику графика (в координатах log10(цена) × качество).
  function frontierRuns(g: ChartData): number[][][] {
    const s = g.scale
    if (!s) return []
    const f = [...g.frontier]
      .filter((m) => m.blended !== null && m.blended > 0)
      .sort((a, b) => (a.blended ?? 0) - (b.blended ?? 0))
    if (f.length < 2) return []
    const spanX = s.logMax - s.logMin || 1
    const spanY = s.qMax - s.qMin || 1
    const xAt = (lx: number) => PAD.l + ((lx - s.logMin) / spanX) * PLOT_W
    const yAt = (q: number) => H - PAD.b - ((q - s.qMin) / spanY) * PLOT_H
    const runs: number[][][] = []
    let current: number[][] = []
    const flush = () => {
      if (current.length >= 2) runs.push(current)
      current = []
    }
    for (let i = 0; i < f.length - 1; i++) {
      const a = f[i]
      const b = f[i + 1]
      const seg = clipSegment(
        Math.log10(a.blended as number),
        a.quality,
        Math.log10(b.blended as number),
        b.quality,
        s.logMin,
        s.logMax,
        s.qMin,
        s.qMax,
      )
      if (!seg) {
        flush()
        continue
      }
      const p0 = [xAt(seg[0]), yAt(seg[1])]
      const p1 = [xAt(seg[2]), yAt(seg[3])]
      const last = current[current.length - 1]
      if (!last || Math.abs(last[0] - p0[0]) > 0.5 || Math.abs(last[1] - p0[1]) > 0.5) {
        flush()
        current.push(p0)
      }
      current.push(p1)
    }
    flush()
    return runs
  }

  function buildShapes(g: ChartData): CanvasOp[] {
    const shapes: CanvasOp[] = []
    if (!g.scale) return shapes
    const s = g.scale

    shapes.push({
      kind: "rect",
      rect: [PAD.l, PAD.t, PLOT_W, PLOT_H],
      radius: 6,
      fill: "bg-weak",
      stroke: "border-weak",
      strokeWidth: 1,
    })

    for (const val of g.priceGrid) {
      const x = s.px(val)
      shapes.push({
        kind: "line",
        from: [x, PAD.t],
        to: [x, H - PAD.b],
        color: isLabeledPrice(val, g.priceTicks) ? "border-base" : "border-weak",
        width: 1,
      })
    }
    for (const q of g.qTicks) {
      const y = s.py(q)
      shapes.push({ kind: "line", from: [PAD.l, y], to: [W - PAD.r, y], color: "border-weak", width: 1 })
    }

    for (const run of frontierRuns(g)) {
      shapes.push({
        kind: "polyline",
        points: run,
        color: CYAN,
        width: 2.5,
        join: "round",
        cap: "round",
      })
    }

    for (const p of g.points) {
      const isSelected = selectedID === p.m.modelID
      const isHover = hoverID === p.m.modelID
      const off = isOff(p.m)
      const outline = !off && !p.inactive && !p.m.tiered
      let color: Color = (p.m.blended ?? 1) <= 0 ? "text-weaker" : "text-weak"
      if (p.frontier) color = CYAN
      if (isSelected) color = AMBER
      if (p.m.tiered) color = SURCHARGE
      if (off) color = p.m.tiered ? DIM_RED : DIM
      if (p.inactive) color = DIM
      const r = off || p.inactive ? 5 : isSelected ? 9 : p.frontier ? 7.5 : 6
      shapes.push({
        kind: "circle",
        center: [p.x, p.y],
        radius: r,
        fill: color,
        stroke: outline && p.frontier ? DARK_STROKE : undefined,
        strokeWidth: 1.5,
      })
      if (isHover && outline) {
        shapes.push({ kind: "circle", center: [p.x, p.y], radius: r + 5, stroke: "text-strong", strokeWidth: 1.5 })
      }
    }
    return shapes
  }

  // --- chart interaction -----------------------------------------------------

  function eventPoint(e: UiEvent): { x: number; y: number } {
    const nx = typeof e.nx === "number" ? e.nx : e.width ? (e.x ?? 0) / e.width : 0
    const ny = typeof e.ny === "number" ? e.ny : e.height ? (e.y ?? 0) / e.height : 0
    return { x: nx * W, y: ny * H }
  }

  function inPlot(x: number, y: number): boolean {
    return x >= PAD.l && x <= W - PAD.r && y >= PAD.t && y <= H - PAD.b
  }

  function findPoint(g: ChartData, x: number, y: number): ChartPoint | null {
    let best: ChartPoint | null = null
    let bestD = 10 * 10
    for (const p of g.points) {
      const dx = p.x - x
      const dy = p.y - y
      const d = dx * dx + dy * dy
      if (d <= bestD) {
        bestD = d
        best = p
      }
    }
    return best?.inactive ? null : best
  }

  function zoomAt(factor: number, vx: number, vy: number) {
    const g = chartData()
    if (!g.scale || !g.bounds) return
    const s = g.scale
    const b = g.bounds
    const fx = Math.min(1, Math.max(0, (vx - PAD.l) / PLOT_W))
    const fy = Math.min(1, Math.max(0, (vy - PAD.t) / PLOT_H))
    const logAt = s.logAt(vx)
    const qAt = s.qAt(vy)
    const spanX = Math.min(b.logMax - b.logMin, Math.max(g.minSpanX, (s.logMax - s.logMin) * factor))
    const spanY = Math.min(b.qMax - b.qMin, Math.max(g.minSpanY, (s.qMax - s.qMin) * factor))
    const [logMin, logMax] = clampAxis(
      logAt - fx * spanX,
      logAt - fx * spanX + spanX,
      b.logMin,
      b.logMax,
      g.minSpanX,
    )
    const [qMin, qMax] = clampAxis(qAt - (1 - fy) * spanY, qAt + fy * spanY, b.qMin, b.qMax, g.minSpanY)
    hoverID = null
    chartView = { logMin, logMax, qMin, qMax }
    changed.Fire()
  }

  function zoomBy(factor: number) {
    zoomAt(factor, PAD.l + PLOT_W / 2, PAD.t + PLOT_H / 2)
  }

  function togglePoint(m: ModelWire) {
    const entry = linked.get(m.modelID)
    if (entry?.available && !entry.locked) toggleModel(m.provider, entry.id, !entry.enabled)
  }

  function onPointerDown(e: UiEvent) {
    if (e.button !== undefined && e.button !== "left" && e.button !== "right") return
    const g = chartData()
    if (!g.scale || !g.bounds) return
    const { x, y } = eventPoint(e)
    const hit = findPoint(g, x, y)
    if (e.button === "right") {
      if (hit && e.inside !== false) togglePoint(hit.m)
      return
    }
    if (hit) {
      selectedID = hit.m.modelID
      changed.Fire()
      return
    }
    if (!inPlot(x, y)) return
    drag = {
      x,
      y,
      v: { logMin: g.scale.logMin, logMax: g.scale.logMax, qMin: g.scale.qMin, qMax: g.scale.qMax },
    }
    dragging = true
    hoverID = null
    changed.Fire()
  }

  function onPointerMove(e: UiEvent) {
    const g = chartData()
    if (!g.scale || !g.bounds) return
    const { x, y } = eventPoint(e)
    if (drag) {
      const dx = x - drag.x
      const dy = y - drag.y
      const spanX = drag.v.logMax - drag.v.logMin
      const spanY = drag.v.qMax - drag.v.qMin
      const dLog = -(dx / PLOT_W) * spanX
      const dQ = (dy / PLOT_H) * spanY
      const b = g.bounds
      const [logMin, logMax] = clampAxis(
        drag.v.logMin + dLog,
        drag.v.logMax + dLog,
        b.logMin,
        b.logMax,
        g.minSpanX,
      )
      const [qMin, qMax] = clampAxis(drag.v.qMin + dQ, drag.v.qMax + dQ, b.qMin, b.qMax, g.minSpanY)
      chartView = { logMin, logMax, qMin, qMax }
      changed.Fire()
      return
    }
    const hit = inPlot(x, y) ? findPoint(g, x, y) : null
    const next = hit ? hit.m.modelID : null
    if (next !== hoverID) {
      hoverID = next
      changed.Fire()
    }
  }

  function onPointerUp(_e: UiEvent) {
    if (!drag) return
    drag = null
    dragging = false
    changed.Fire()
  }

  function onScroll(e: UiEvent) {
    const g = chartData()
    if (!g.scale) return
    const { x, y } = eventPoint(e)
    if (!inPlot(x, y)) return
    const dy = e.dy ?? 0
    if (!dy) return
    zoomAt(dy > 0 ? 1.15 : 1 / 1.15, x, y)
  }

  // --- panel UI --------------------------------------------------------------

  function fmtTime(t: number | null): string {
    if (!t) return "–"
    return new Date(t).toLocaleString(lang === "ru" ? "ru-RU" : "en-US")
  }

  function legendItem(color: Color, text: string, opacity?: number): UiNode {
    return ui.row({ gap: 4, align: "center" }, [
      ui.text("●", { size: 11, color, opacity }),
      ui.text(text, { size: 11, color: "text-weak" }),
    ])
  }

  function buildAnalysis(view: View, props: PanelProps): UiNode {
    const l = L()
    const width = Math.max(280, props.width || 400)
    const contentW = Math.max(240, width - 24)
    const yAxisW = 28
    const chartW = Math.max(160, contentW - yAxisW - 4)
    // Высота canvas считается из ширины, чтобы viewBox масштабировался равномерно
    // и круглые точки не превращались в эллипсы при изменении ширины окна.
    const chartH = Math.max(120, Math.round((chartW * H) / W))

    const visible = visibleModels()
    const frontier = frontierModels(visible)
    const provs = providerList()
    const activeProv = provs.includes(provider) ? provider : ""
    const inactiveUnplottable = visible.filter(
      mm => mm.unit !== 'tokens' || mm.blended === null || mm.blended < 0 || mm.quality <= 0,
    )
    const hasInactive = visible.some((mm) => !isTextModel(mm))
    const tieredCount = visible.filter(m => m.tiered && (!textOnly || isTextModel(m))).length
    const weight = models[0]?.outputWeight ?? 1
    const formula = lang === 'ru' ? `вход + ${weight} × выход` : `input + ${weight} × output`
    const selected = visible.find((m) => m.modelID === selectedID) ?? null
    const hovered = hoverID ? (visible.find((m) => m.modelID === hoverID) ?? null) : null
    const qs = qualitySource ?? DEFAULT_QUALITY_SOURCE

    const g = chartData()
    const shapes = buildShapes(g)

    const children: UiNode[] = []

    const onlyLabel = lang === "ru" ? "Только доступные в OpenCode" : "Available in OpenCode only"
    children.push(ui.row({ gap: 8, align: "center" }, [
      ui.switch({ checked: availableOnly, label: onlyLabel, onChange: e => {
        availableOnly = !!e.checked
        resetFilterView()
        selectedID = null
        changed.Fire()
      }}),
      ui.text(onlyLabel, { size: 12 }),
    ]))
    if (catalogError) children.push(ui.text(catalogError, { color: "status-danger", wrap: true }))
    // Data block: the snapshot timestamp plus the two actions that fetch site data
    // ("Refresh prices" updates prices only; "Sync models" also adds new models to quality.json).
    children.push(
      ui.col({ w: "full", gap: 6 }, [
        ui.text(l.snapshotLine(fmtTime(at), visible.length, frontier.length, tieredCount), {
          size: 12,
          color: "text-weak",
          tabular: true,
          wrap: true,
        }),
        ui.row({ w: "full", gap: 6, align: "center", wrap: true }, [
          ui.button({
            text: l.refresh,
            size: "small",
            disabled: loading || updating,
            loading: loading,
            help: l.refreshTitle,
            onPress: () => {
              void refresh()
            },
          }),
          ui.button({
            text: l.updateModels,
            size: "small",
            variant: "ghost",
            disabled: loading || updating,
            loading: updating,
            help: l.updateModelsTitle,
            onPress: () => {
              void updateModels()
            },
          }),
        ]),
      ]),
    )

    if (updateInfo) {
      children.push(
        ui.box({ w: "full", pad: 6, radius: 8, fill: "status-success-bg" }, [
          ui.text(l.updateDone(updateInfo.total, updateInfo.added), { size: 12, color: "status-success", wrap: true }),
        ]),
      )
    }

    // Filters
    children.push(
      ui.row({ w: "full", gap: 6, align: "center" }, [
        ui.select({
          value: activeProv,
          options: [{ value: "", label: l.allProviders }, ...provs.map((p) => ({ value: p, label: p }))],
          w: 150,
          help: l.allProviders,
          onChange: (e) => {
            provider = e.value ?? ""
            resetFilterView()
            changed.Fire()
          },
        }),
        ui.field({
          editor: searchEditor,
          placeholder: l.searchPlaceholder,
          size: "small",
          grow: 1,
          minW: 110,
          clearable: searchEditor.Text().length > 0,
        }),
      ]),
    )

    children.push(
      ui.row({ w: "full", gap: 12, wrap: true, align: "center" }, [
        ui.checkbox({
          text: lang === 'ru' ? 'Только с известной оценкой' : 'Known quality only',
          checked: knownQualityOnly,
          onChange: e => { knownQualityOnly = !!e.checked; resetFilterView(); changed.Fire() },
        }),
        ui.checkbox({
          text: lang === 'ru' ? 'Только с ценой за токены' : 'Known token prices only',
          checked: pricedOnly,
          onChange: e => { pricedOnly = !!e.checked; resetFilterView(); changed.Fire() },
        }),
        ui.checkbox({
          text: l.free,
          checked: showFree,
          onChange: (e) => {
            showFree = !!e.checked
            resetFilterView()
            changed.Fire()
          },
        }),
        ui.checkbox({
          text: l.textOnly,
          checked: textOnly,
          help: l.textOnlyTitle,
          onChange: (e) => {
            textOnly = !!e.checked
            if (textOnly && selected && !isTextModel(selected)) selectedID = null
            resetFilterView()
            changed.Fire()
          },
        }),
        ui.checkbox({
          text: l.excludeTiered,
          checked: excludeTiered,
          help: l.excludeTieredTitle,
          onChange: (e) => {
            excludeTiered = !!e.checked
            resetFilterView()
            changed.Fire()
          },
        }),
      ]),
    )

    // Legend
    children.push(
      ui.row({ w: "full", gap: 12, wrap: true, align: "center" }, [
        legendItem(CYAN, l.legendFrontier),
        !excludeTiered ? legendItem(SURCHARGE, l.legendTier) : null,
        visible.some(isOff) ? legendItem(DIM, l.legendOff) : null,
        legendItem("text-weaker", l.legendFree),
        textOnly && hasInactive ? legendItem("text-weaker", l.legendInactive, 0.6) : null,
      ]),
    )

    // Error
    if (error) {
      children.push(
        ui.row({ w: "full", gap: 8, align: "center", pad: 6, radius: 8, fill: "status-danger-bg" }, [
          ui.text(l.error + error, { size: 12, color: "status-danger", grow: 1, wrap: true }),
          ui.button({
            text: l.retry,
            size: "small",
            onPress: () => {
              void load()
            },
          }),
        ]),
      )
    }

    // Chart toolbar
    children.push(
      ui.row({ w: "full", gap: 4, align: "center" }, [
        ui.text(l.zoomHint, { size: 10, color: "text-weaker", grow: 1, wrap: true }),
        ui.iconButton({
          icon: "plus",
          label: l.zoomIn,
          size: "small",
          disabled: !g.scale,
          onPress: () => zoomBy(1 / 1.4),
        }),
        ui.iconButton({
          icon: "minus",
          label: l.zoomOut,
          size: "small",
          disabled: !g.scale,
          onPress: () => zoomBy(1.4),
        }),
        ui.iconButton({
          icon: "rotate-ccw",
          label: l.zoomReset,
          size: "small",
          disabled: chartView === null,
          onPress: () => {
            chartView = null
            changed.Fire()
          },
        }),
      ]),
    )

    // Chart
    if (g.scale) {
      const s = g.scale
      const yPadTop = Math.max(0, (PAD.t / H) * chartH - 6)
      const yPadBottom = Math.max(0, (PAD.b / H) * chartH - 6)
      const qDesc = [...g.qTicks].reverse()
      const xLabels: UiNode[] = g.priceTicks.map((t) => {
        const left = Math.max(0, Math.min(chartW - 28, (s.px(t) / W) * chartW - 12))
        return ui.text(fmt(t), { size: 10, color: "text-weaker", tabular: true, pin: { left, top: 0 } })
      })
      if (g.freeInView) {
        const left = Math.max(0, Math.min(chartW - 28, (s.px(0) / W) * chartW - 12))
        xLabels.push(ui.text("Free", { size: 10, color: "text-weaker", pin: { left, top: 0 } }))
      }
      children.push(
        ui.col({ w: "full", gap: 2 }, [
          ui.text(l.qualityAxis, { size: 10, color: "text-weaker", pl: 2 }),
          ui.row({ w: "full", gap: 4, align: "start" }, [
            ui.col(
              { w: yAxisW, h: chartH, pt: yPadTop, pb: yPadBottom, justify: "between", align: "end" },
              qDesc.map((q) => ui.text(String(q), { size: 10, color: "text-weaker", tabular: true })),
            ),
            ui.col({ gap: 2, grow: 1, minW: 0 }, [
              ui.canvas({
                w: "full",
                h: chartH,
                aspect: CHART_ASPECT,
                viewBox: [W, H],
                shapes,
                cursor: dragging ? "grabbing" : "crosshair",
                label: l.aria,
                onPointerDown,
                onPointerMove,
                onPointerUp,
                onScroll,
              }),
              ui.box({ w: "full", h: 14 }, xLabels),
              ui.text(l.priceAxis.replace(/вход \+ выход|input \+ output/, formula), { size: 10, color: "text-weaker", textAlign: "center", w: "full" }),
            ]),
          ]),
        ]),
      )
    } else if (!inactiveUnplottable.length) {
      children.push(
        ui.box({ w: "full", h: chartH, center: true, fill: "bg-weak", radius: 6 }, [
          ui.text(l.noModels, { size: 12, color: "text-weak" }),
        ]),
      )
    }

    // No numeric X coordinate: keep these points separate from the price scale.
    if (inactiveUnplottable.length) {
      const cols = Math.max(1, Math.floor(contentW / 18))
      const rows = Math.ceil(inactiveUnplottable.length / cols)
      const width = cols * 18
      const height = rows * 18
      const hit = (e: UiEvent) => {
        const x = e.nx ?? -1
        const y = e.ny ?? -1
        if (x < 0 || y < 0 || x >= 1 || y >= 1 || e.inside === false) return
        const m = inactiveUnplottable[Math.floor(y * rows) * cols + Math.floor(x * cols)]
        return m && (!textOnly || isTextModel(m)) ? m : undefined
      }
      children.push(ui.text(`${l.inactiveTitle}: ${inactiveUnplottable.length}`, { size: 11, color: 'text-weak' }))
      children.push(ui.canvas({
        w: 'full', h: height, viewBox: [width, height], label: l.inactiveTitle,
        shapes: inactiveUnplottable.map((m, i) => ({
          kind: 'circle', center: [(i % cols) * 18 + 9, Math.floor(i / cols) * 18 + 9],
          radius: isOff(m) ? 4 : m.modelID === hoverID || m.modelID === selectedID ? 8 : 6,
          fill: textOnly && !isTextModel(m) ? DIM : isOff(m) ? (m.tiered ? DIM_RED : DIM) : m.tiered ? SURCHARGE : m.modelID === selectedID ? AMBER : 'text-weak',
        })),
        onPointerMove: e => {
          const next = hit(e)?.modelID ?? null
          if (next !== hoverID) { hoverID = next; changed.Fire() }
        },
        onPointerDown: e => {
          const m = hit(e)
          if (!m) return
          if (e.button === 'right') togglePoint(m)
          else if (!e.button || e.button === 'left') selectModel(m.modelID)
        },
      }))
    }

    // Hover info / hint
    if (hovered) {
      const hm = hovered
      children.push(
        ui.row({ w: "full", gap: 6, align: "center", wrap: true, pad: 6, radius: 6, fill: "surface-2" }, [
          ui.text(hm.name, { size: 12, weight: "semibold", color: hm.tiered ? SURCHARGE : CYAN, wrap: true }),
          ui.text(
            `${hm.provider} · ${l.context} ${hm.context} · ${l.qualityCol} ${scoreLabel(hm)}/100 · ${l.priceCol} ${
              hm.unit !== 'tokens' ? '–' : hm.blended === 0 ? l.freePrice : fmt(hm.blended)
            } · ${l.valueCol} ${hm.value !== null ? hm.value.toFixed(1) : "–"} · ${l.discountCol} ${
              hm.discount !== null ? `${hm.discount}%` : "–"
            }`,
            { size: 11, color: "text-weak", tabular: true, wrap: true },
          ),
        ]),
      )
    } else if (g.scale || inactiveUnplottable.length) {
      children.push(ui.text(l.clickHint, { size: 11, color: "text-weaker", wrap: true }))
    }

    // Selected model card
    if (selected) {
      const m = selected
      const card: UiNode[] = []
      card.push(
        ui.row({ w: "full", gap: 8, align: "start" }, [
          ui.col({ gap: 2, grow: 1, minW: 0 }, [
            ui.text(m.name, { size: 14, weight: "semibold", wrap: true }),
            ui.text(m.provider, { size: 12, color: "text-weak" }),
          ]),
          ui.iconButton({
            icon: "x",
            label: l.closeCard,
            size: "small",
            variant: "ghost",
            onPress: () => selectModel(null),
          }),
        ]),
      )

      card.push(availability(m))
      const metricRows: Array<[string, UiNode]> = [
        [
          l.cQuality,
          !m.knownQuality ? ui.text(`${scoreLabel(m)} / 100 · ${lang === 'ru' ? 'базовая оценка' : 'fallback'}`, { size: 12 }) :
          ui.rich([{ text: `${m.quality} / 100`, href: qs.url, underline: true, color: "text-interactive" }], {
            size: 12,
            tabular: true,
            help: l.qualityLinkTitle(qs.name),
            label: l.qualityLinkAria(m.quality, qs.name),
            onLink: (e) => {
              if (e.href) System.OpenExternal(e.href)
            },
          }),
        ],
        [l.cInput, ui.text(fmt(m.input), { size: 12, tabular: true })],
        [l.cOutput, ui.text(fmt(m.output), { size: 12, tabular: true })],
        [weight === 1 ? l.cTotal : formula, ui.text(fmt(m.blended), { size: 12, tabular: true })],
        [l.cValue, ui.text(m.value !== null ? m.value.toFixed(1) : "–", { size: 12, tabular: true })],
        [l.cDiscount, ui.text(m.discount !== null ? `${m.discount}%` : "–", { size: 12, tabular: true })],
        [l.cContext, ui.text(m.context, { size: 12, tabular: true })],
      ]
      for (const [label, node] of metricRows) {
        card.push(
          ui.row({ w: "full", gap: 8, align: "center" }, [
            ui.text(label, { size: 12, color: "text-weak", w: 110 }),
            node,
          ]),
        )
      }

      if (m.tiered) {
        card.push(
          ui.col({ w: "full", gap: 2, pad: 8, radius: 6, fill: "surface-2", border: SURCHARGE, borderWidth: 1 }, [
            ui.text(l.tierTitle, { size: 12, weight: "semibold", color: SURCHARGE }),
            ui.text(l.tierDesc, { size: 11, color: "text-base", wrap: true }),
            ui.text(
              `${l.tierThreshold} ${tierLabel(m, l.wholeContext)}`,
              { size: 11, tabular: true, wrap: true },
            ),
            ui.text(tierExample(m, l.tierExample), { size: 11, color: "text-weak", wrap: true }),
          ]),
        )
      }

      children.push(
        ui.col(
          {
            w: "full",
            gap: 6,
            pad: 10,
            radius: 12,
            fill: "surface-1",
            border: m.tiered ? SURCHARGE : CYAN,
            borderWidth: 1,
          },
          card,
        ),
      )
    }

    // Frontier top list
    const frontierSorted = [...frontier].sort((a, b) => (a.blended ?? 0) - (b.blended ?? 0))
    children.push(
      ui.collapsible(
        {
          title: l.frontierTop(frontierSorted.length),
          open: showFrontier,
          size: "small",
          onToggle: (e) => {
            showFrontier = !!e.open
            changed.Fire()
          },
        },
        [
          ui.col(
            { gap: 2, pt: 4 },
            frontierSorted.map((fm) =>
              ui.row(
                {
                  key: `f:${fm.modelID}`,
                  w: "full",
                  gap: 6,
                  align: "center",
                  wrap: true,
                  px: 4,
                  py: 2,
                  radius: 4,
                  hover: "surface-hover",
                  cursor: "pointer",
                  onPress: () => selectModel(fm.modelID),
                },
                [
                  ui.text(fm.name, {
                    size: 12,
                    weight: selectedID === fm.modelID ? "semibold" : "medium",
                    color: selectedID === fm.modelID ? AMBER : "text-base",
                    wrap: true,
                    grow: 1,
                  }),
                  ui.text(
                    `${scoreLabel(fm)} ${l.pts} · ${fmt(fm.blended)} ${l.per1M}${
                      fm.tiered ? " · " + tierLabel(fm, l.wholeContext) : ""
                    }`,
                    { size: 11, color: fm.tiered ? SURCHARGE : "text-weak", tabular: true, wrap: true },
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    )

    // Context-tiered list
    const tieredModels = visible
      .filter(mm => mm.tiered && (!textOnly || isTextModel(mm)))
      .sort((a, b) => (a.blended ?? Infinity) - (b.blended ?? Infinity))
    children.push(
      ui.collapsible(
        {
          title: l.tierListTitle(tieredCount),
          open: showTiered,
          size: "small",
          onToggle: (e) => {
            showTiered = !!e.open
            changed.Fire()
          },
        },
        [
          tieredModels.length === 0
            ? ui.text(l.tierListEmpty, { size: 11, color: "text-weak", pt: 4 })
            : ui.col(
                { gap: 2, pt: 4 },
                tieredModels.map((tm) =>
                  ui.row(
                    {
                      key: `t:${tm.modelID}`,
                      w: "full",
                      gap: 6,
                      align: "center",
                      wrap: true,
                      px: 4,
                      py: 2,
                      radius: 4,
                      hover: "surface-hover",
                      cursor: "pointer",
                      onPress: () => selectModel(tm.modelID),
                    },
                    [
                      ui.text(tm.name, {
                        size: 12,
                        weight: "semibold",
                        color: selectedID === tm.modelID ? AMBER : "text-base",
                        wrap: true,
                      }),
                      ui.text(
                        `${fmt(tm.input)} / ${fmt(tm.output)} $/1M · ${tierLabel(tm, l.wholeContext)}`,
                        { size: 11, color: "text-weak", tabular: true, wrap: true },
                      ),
                    ],
                  ),
                ),
              ),
        ],
      ),
    )

    // Inactive models list
    if (inactiveUnplottable.length > 0) {
      const inactiveSorted = [...inactiveUnplottable].sort((a, b) => a.name.localeCompare(b.name))
      children.push(
        ui.collapsible(
          {
            title: `${l.inactiveTitle} ${inactiveSorted.length}`,
            open: showInactive,
            size: "small",
            onToggle: (e) => {
              showInactive = !!e.open
              changed.Fire()
            },
          },
          [
            ui.col(
              { gap: 2, pt: 4 },
              inactiveSorted.map((im) =>
                ui.row({ key: `i:${im.modelID}`, w: "full", gap: 6, wrap: true, align: "center" }, [
                  ui.text(im.name, { size: 12, color: "text-weak", wrap: true }),
                  ui.text(`${im.provider} · ${im.unit}`, { size: 11, color: "text-weaker", tabular: true }),
                ]),
              ),
            ),
          ],
        ),
      )
    }

    return ui.col({ w: "full", h: "full", pad: 12, gap: 10, scrollY: true }, children)
  }
  function buildPanel(view: View, props: PanelProps): UiNode {
    const ru = lang === "ru"
    const children = [ui.row({ w: "full", gap: 6, align: "center", wrap: true }, [
      ui.segmented({ items: [
        { id: "catalog", label: ru ? "Каталог" : "Catalog" },
        { id: "analysis", label: ru ? "Цены и Парето" : "Prices & Pareto" },
      ], value: tab, showLabels: true, label: "Model Hub", onChange: e => {
        tab = e.value === "analysis" ? "analysis" : "catalog"
        if (Date.now() - catalogAt > 15000) void loadCatalog()
        changed.Fire()
      }}),
        ui.segmented({
          items: [
            { id: "en", label: "EN" },
            { id: "ru", label: "RU" },
          ],
          value: lang,
          showLabels: true,
          label: L().language,
          onChange: (e) => setLang(e.value === "en" ? "en" : "ru"),
        }),
      ]),
    ]
    if (tab === "catalog" && error) children.push(ui.text("TeamoRouter: " + error, { size: 11, color: "status-danger", wrap: true }))
    const body = tab === "catalog" ? buildCatalog(view, props) : buildAnalysis(view, props)
    return ui.col({ w: "full", h: "full" }, [
      ui.col({ w: "full", pad: 10, gap: 4 }, children),
      ui.col({ key: tab, grow: 1, minH: 0, w: "full" }, [body]),
    ])
  }

  function renderPanel(view: View, props: PanelProps): UiNode | null {
    const version = `${changed.Version()}:${langStore.Version()}:${searchEditor.Version()}:${catalogSearch.Version()}:${Math.round(
      props.width,
    )}:${view.dark ? 1 : 0}`
    return view.Memo("model-hub-panel", version, () => buildPanel(view, props))
  }

  // --- contributions ---------------------------------------------------------

  ctx.AddPanel({
    id: "hub",
    title: "Model Hub",
    description: "Catalog and TeamoRouter Pareto frontier",
    icon: "server",
    order: 45,
    width: 440,
    first: false,
    fallback: false,
    mobile: { title: "Model Hub", order: 45, kind: "menu", icon: "server" },
    render: renderPanel,
    onFocus: () => {
      void loadCatalog()
      if (!lastLoadedAt || Date.now() - lastLoadedAt > 15_000) void load()
    },
  })

  ctx.AddMenuItem({
    menu: "session.panel",
    id: "open",
    title: "Model Hub",
    icon: "server",
    order: 45,
    description: "Catalog and TeamoRouter Pareto frontier",
    keybind: `${ctx.id}.open-hub`,
    opened: (sessionId) => Layout.PanelState("hub", sessionId) !== "closed",
    run: (target) => {
      Layout.OpenPanel("hub", target ? { sessionId: target } : undefined)
    },
  })

  ctx.AddCommand({
    id: "open-hub",
    title: "Model Hub – enable/disable",
    description: "Open the panel that hub OpenCode providers and models",
    keywords: "models providers toggle disable enable hide",
    section: "model",
    slash: { name: "model-hub" },
    bind: "mod+shift+h",
    run: () => {
      Layout.OpenPanel("hub")
    },
  })

  // --- initial load ----------------------------------------------------------

  void loadCatalog()
  void load()
  Server.Connected.Connect(connected => {
    if (!connected) return
    void loadCatalog()
    void load()
  })
})
