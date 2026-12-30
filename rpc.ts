import { Rpc } from "@opencode/plugin/rpc"

// Wire format of a model row sent to the GUI.
export interface ModelWire {
  id: string
  name: string
  type: string
  // Effective state: enabled in the catalog and not disabled by this plugin.
  enabled: boolean
  // Enabled in the catalog/config before this plugin's toggles.
  baseEnabled: boolean
  // Disabled by this plugin.
  disabled: boolean
  // Disabled in the catalog/config: this plugin cannot turn it on.
  locked: boolean
}

// Wire format of a provider row sent to the GUI.
export interface ProviderWire {
  id: string
  name: string
  // Activation before this plugin's toggles: "auto" | "enabled" | "disabled".
  activation: string
  // Provider is present in the active catalog right now.
  available: boolean
  // Effective state: provider is active (not disabled by this plugin or the catalog).
  enabled: boolean
  // Disabled by this plugin or the catalog.
  disabled: boolean
  // Disabled in the catalog/config: this plugin cannot turn it on.
  locked: boolean
  models: ModelWire[]
}

export interface ListOutput {
  quotes?: PriceWire[]
  providers: ProviderWire[]
  disabledProviders: string[]
  disabledModels: string[]
}

const modelWireSchema = {
  type: "object",
  properties: {
    id: { type: "string" },
    name: { type: "string" },
    type: { type: "string" },
    enabled: { type: "boolean" },
    baseEnabled: { type: "boolean" },
    disabled: { type: "boolean" },
    locked: { type: "boolean" },
  },
  required: ["id", "name", "type", "enabled", "baseEnabled", "disabled", "locked"],
  additionalProperties: false,
} as const

const providerWireSchema = {
  type: "object",
  properties: {
    id: { type: "string" },
    name: { type: "string" },
    activation: { type: "string" },
    available: { type: "boolean" },
    enabled: { type: "boolean" },
    disabled: { type: "boolean" },
    locked: { type: "boolean" },
    models: { type: "array", items: modelWireSchema },
  },
  required: ["id", "name", "activation", "available", "enabled", "disabled", "locked", "models"],
  additionalProperties: false,
} as const

const listOutput = {
  type: "object",
  properties: {
    quotes: { type: "array" },
    providers: { type: "array", items: providerWireSchema },
    disabledProviders: { type: "array", items: { type: "string" } },
    disabledModels: { type: "array", items: { type: "string" } },
  },
  required: ["providers", "disabledProviders", "disabledModels"],
  additionalProperties: false,
} as const

const emptyInput = { type: "object", additionalProperties: false } as const

const providerInput = {
  type: "object",
  properties: {
    providerID: { type: "string" },
    enabled: { type: "boolean" },
  },
  required: ["providerID", "enabled"],
  additionalProperties: false,
} as const

const modelInput = {
  type: "object",
  properties: {
    providerID: { type: "string" },
    modelID: { type: "string" },
    enabled: { type: "boolean" },
  },
  required: ["providerID", "modelID", "enabled"],
  additionalProperties: false,
} as const

// Wire format of a model row sent to the GUI.
export interface PriceWire {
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
  tiers: Array<{ thresholdTokens: number | null; inputMultiplier: number; outputMultiplier: number }>
}

export interface QualitySource {
  name: string
  url: string
}

const qualitySourceSchema = {
  type: "object",
  properties: { name: { type: "string" }, url: { type: "string" } },
  required: ["name", "url"],
  additionalProperties: false,
} as const

const snapshotOutput = {
  type: "object",
  properties: { at: { type: "number" }, prices: { type: "array" }, qualitySource: qualitySourceSchema, version: { type: "string" } },
  required: ["at", "prices"],
  additionalProperties: false,
} as const

export const HubRpc = Rpc.define({
  id: "model-hub",
  methods: {
    // Full catalog with effective on/off state for every provider and model.
    list: {
      input: emptyInput,
      output: listOutput,
    },
    // Turn a whole provider on or off.
    setProvider: {
      input: providerInput,
      output: listOutput,
    },
    // Turn a single model on or off.
    setModel: {
      input: modelInput,
      output: listOutput,
    },
    // Turn every model of a provider on or off at once.
    setProviderModels: {
      input: providerInput,
      output: listOutput,
    },
    // Clear every toggle made by this plugin.
    reset: {
      input: emptyInput,
      output: listOutput,
    },
    // Return the most recent pricing snapshot without hitting the network.
    snapshot: {
      input: { type: "object", additionalProperties: false },
      output: snapshotOutput,
    },
    // Force a fresh fetch from teamorouter.com and store it as a new snapshot.
    refresh: {
      input: { type: "object", additionalProperties: false },
      output: snapshotOutput,
    },
    // Re-fetch the model list, add any new models to the quality map and store a snapshot.
    updateModels: {
      input: { type: "object", additionalProperties: false },
      output: {
        type: "object",
        properties: {
          added: { type: "number" },
          total: { type: "number" },
          at: { type: "number" },
        },
        required: ["added", "total", "at"],
        additionalProperties: false,
      },
    },
    // Models with context-tiered pricing (threshold + input/output multipliers).
    tieredPricing: {
      input: { type: "object", additionalProperties: false },
      output: snapshotOutput,
    },
  },
  events: {},
})
