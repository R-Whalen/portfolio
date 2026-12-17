export type PageWeight = {
  bytes: number
  scriptBytes: number
  requests: number
  approximate: boolean
}

const isScript = (entry: PerformanceResourceTiming) =>
  entry.initiatorType === 'script' || /\.js(\?|$)/.test(entry.name)

// Cross-origin resources without Timing-Allow-Origin report every size as 0, so a zero with no body size means
// "hidden", not "free". Those are counted as requests and flagged so the figure is shown as approximate.
const isHidden = (entry: PerformanceResourceTiming) => entry.transferSize === 0 && entry.decodedBodySize === 0

export function measurePageWeight(): PageWeight {
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[]

  let bytes = navigation?.transferSize ?? 0
  let scriptBytes = 0
  let approximate = false

  for (const entry of resources) {
    bytes += entry.transferSize
    if (isScript(entry)) scriptBytes += entry.transferSize
    if (isHidden(entry)) approximate = true
  }

  return { bytes, scriptBytes, requests: resources.length + (navigation ? 1 : 0), approximate }
}
