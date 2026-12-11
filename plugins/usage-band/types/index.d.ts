export type UsageSnapshot = {
  limits: { kind: string; percentUsed: number; resetsAt?: string }[]
  contextPercent?: number
  usd?: number
}

declare module 'claude-code' {
  interface PluginState {
    'usage-band': { snapshot: UsageSnapshot | null }
  }
}
