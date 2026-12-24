import type { Rating } from '../hooks/useTelemetry'

export const RATING_LABEL: Record<Rating, string> = {
  good: 'Good',
  'needs-improvement': 'Needs work',
  poor: 'Poor',
}

export const formatSeconds = (ms: number) => (ms / 1000).toFixed(2)
export const formatMilliseconds = (ms: number) => Math.round(ms).toString()
export const formatShift = (value: number) => value.toFixed(3)

export function formatBytes(bytes: number) {
  return bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(2)} MB` : `${(bytes / 1024).toFixed(1)} kB`
}
