import type { EChartsCoreOption } from 'echarts/core'
import { resolveColor } from './resolveColor'

type AnyRecord = Record<string, unknown>

const COLOR_KEYS = new Set([
  'color',
  'color0',
  'borderColor',
  'borderColor0',
  'textBorderColor',
  'textShadowColor',
  'backgroundColor',
  'areaColor',
  'fillerColor',
  'shadowColor',
])

export interface ResolveOptionColorTokensOptions {
  /**
   * Resolve all supported color strings, not only CSS-token-like values.
   *
   * Defaults to `false` to keep behavior minimally invasive.
   */
  resolveNonTokenColors?: boolean
}

function isPlainObject(value: unknown): value is AnyRecord {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false
  }
  const proto = Object.getPrototypeOf(value)
  return proto === Object.prototype || proto === null
}

function shouldResolveColor(input: string, resolveNonTokenColors: boolean): boolean {
  if (resolveNonTokenColors) {
    return true
  }

  const normalized = input.toLowerCase()
  return (
    normalized.includes('var(') ||
    normalized.includes('oklch(') ||
    normalized.includes('oklab(') ||
    normalized.includes('color-mix(')
  )
}

function resolveColorString(input: string, resolveNonTokenColors: boolean): string {
  if (!shouldResolveColor(input, resolveNonTokenColors)) {
    return input
  }

  // Keep the original value as fallback so unresolved colors remain untouched.
  return resolveColor(input, { fallback: input })
}

function isGradientObject(value: unknown): value is AnyRecord & { colorStops: unknown[] } {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    Array.isArray((value as AnyRecord).colorStops)
  )
}

function resolveColorStops(stops: unknown[], resolveNonTokenColors: boolean): unknown[] {
  return stops.map((stop) => {
    if (!isPlainObject(stop)) {
      return stop
    }
    return {
      ...stop,
      color:
        typeof stop.color === 'string'
          ? resolveColorString(stop.color, resolveNonTokenColors)
          : transformColorValue(stop.color, resolveNonTokenColors),
    }
  })
}

function transformColorValue(value: unknown, resolveNonTokenColors: boolean): unknown {
  if (typeof value === 'string') {
    return resolveColorString(value, resolveNonTokenColors)
  }

  if (Array.isArray(value)) {
    return value.map((item) => transformColorValue(item, resolveNonTokenColors))
  }

  if (!isPlainObject(value)) {
    // Preserve ECharts gradient class instances (e.g. LinearGradient / RadialGradient)
    // while still resolving token colors in their colorStops.
    if (isGradientObject(value)) {
      const cloned = Object.create(Object.getPrototypeOf(value)) as AnyRecord
      Object.assign(cloned, value, {
        colorStops: resolveColorStops(value.colorStops, resolveNonTokenColors),
      })
      return cloned
    }
    return value
  }

  const out: AnyRecord = {}
  for (const [key, nested] of Object.entries(value)) {
    if (key === 'colorStops' && Array.isArray(nested)) {
      out[key] = resolveColorStops(nested, resolveNonTokenColors)
      continue
    }

    if (COLOR_KEYS.has(key)) {
      out[key] = transformColorValue(nested, resolveNonTokenColors)
      continue
    }

    out[key] = walkNode(nested, resolveNonTokenColors)
  }

  return out
}

function walkNode(node: unknown, resolveNonTokenColors: boolean): unknown {
  if (Array.isArray(node)) {
    return node.map((item) => walkNode(item, resolveNonTokenColors))
  }

  if (!isPlainObject(node)) {
    return node
  }

  const out: AnyRecord = {}
  for (const [key, value] of Object.entries(node)) {
    if (COLOR_KEYS.has(key)) {
      out[key] = transformColorValue(value, resolveNonTokenColors)
      continue
    }
    out[key] = walkNode(value, resolveNonTokenColors)
  }
  return out
}

/**
 * Resolve known color fields in an ECharts option tree.
 *
 * This utility is intentionally opt-in so consumers can choose when to pay the
 * extra processing cost for deeply customized options.
 */
export function resolveOptionColorTokens<T extends EChartsCoreOption>(
  option: T,
  options: ResolveOptionColorTokensOptions = {},
): T {
  const resolveNonTokenColors = options.resolveNonTokenColors ?? false
  return walkNode(option, resolveNonTokenColors) as T
}

