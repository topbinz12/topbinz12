import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { UsageSnapshot } from '../types'

const snapshot = atom({ plugin: 'usage-band', key: 'snapshot' } as const, null)

const LABELS: Record<string, string> = {
  five_hour: '5h',
  seven_day: 'Week',
  spend_limit: 'Spend',
}

function resetIn(iso: string | undefined, now: number): string {
  if (!iso) return ''
  const ms = Date.parse(iso) - now
  if (!(ms > 0)) return ''
  const h = Math.floor(ms / 3_600_000)
  const m = Math.floor((ms % 3_600_000) / 60_000)
  if (h >= 24) return ` (resets ${Math.floor(h / 24)}d ${h % 24}h)`
  return ` (resets ${h}h ${m}m)`
}

type Usage = {
  rateLimits: UsageSnapshot['limits']
  context: { percent?: number }
  cost?: { usd: number }
}

function toSnapshot(u: Usage): UsageSnapshot {
  return {
    limits: u.rateLimits.map(r => ({ kind: r.kind, percentUsed: r.percentUsed, resetsAt: r.resetsAt })),
    contextPercent: u.context.percent,
    usd: u.cost?.usd,
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const result = await next(e)
    const u = await $.session.usage()
    await update($, snapshot, () => toSnapshot(u))
    return result
  })

  on('session.measure', async ($, e, next) => {
    await update($, snapshot, () => toSnapshot(e))
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const s = await read($, snapshot)
    if (e.props.hasSurvey || s === null) return next(e)

    const { Box, Text } = $.ui.resolve(e)
    const now = await $.clock.now()
    const parts: { text: string; color?: string }[] = []

    for (const l of s.limits) {
      const color = l.percentUsed >= 90 ? 'red' : l.percentUsed >= 70 ? 'yellow' : undefined
      parts.push({ text: `${LABELS[l.kind] ?? l.kind}: ${l.percentUsed}%${resetIn(l.resetsAt, now)}`, color })
    }
    if (s.limits.length === 0) parts.push({ text: 'Plan limits: no reading yet' })
    if (s.contextPercent !== undefined) parts.push({ text: `Context: ${s.contextPercent}%` })
    if (s.usd !== undefined) parts.push({ text: `~$${s.usd.toFixed(2)} est.` })

    return (
      <Box>
        {parts.map((p, i) => (
          <Text key={String(i)} dimColor={!p.color} color={p.color}>
            {i > 0 ? '  ·  ' : ''}{p.text}
          </Text>
        ))}
      </Box>
    )
  })
}
