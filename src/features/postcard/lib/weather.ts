export type Weather = { temperature: string; condition: string }

const LIVERPOOL_FORECAST =
  'https://api.open-meteo.com/v1/forecast?latitude=53.4084&longitude=-2.9916&current=temperature_2m,weather_code,is_day&timezone=Europe%2FLondon'

const REVALIDATE_SECONDS = 30 * 60
const TIMEOUT_MS = 3000

const CONDITIONS: { codes: number[]; phrase: string }[] = [
  { codes: [1, 2], phrase: 'a bit cloudy' },
  { codes: [3], phrase: 'grey and overcast' },
  { codes: [45, 48], phrase: 'foggy' },
  { codes: [51, 52, 53, 54, 55, 56, 57], phrase: 'drizzly' },
  { codes: [61, 62, 63, 64, 65, 66, 67, 80, 81, 82], phrase: 'raining' },
  { codes: [71, 72, 73, 74, 75, 76, 77, 85, 86], phrase: 'snowing' },
  { codes: [95, 96, 97, 98, 99], phrase: 'stormy' },
]

export function describeWeatherCode(code: number, isDay: boolean) {
  if (code === 0) return isDay ? 'clear skies' : 'a clear night'
  return CONDITIONS.find((entry) => entry.codes.includes(code))?.phrase ?? null
}

export function formatTemperature(celsius: number) {
  const rounded = Math.round(celsius)
  return rounded < 0 ? `\u2212${Math.abs(rounded)}` : `${Math.abs(rounded)}`
}

// Server-to-server, so Open-Meteo never sees the visitor. Any failure returns null and the P.S. drops the weather.
export async function getLiverpoolWeather(): Promise<Weather | null> {
  try {
    const response = await fetch(LIVERPOOL_FORECAST, {
      next: { revalidate: REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!response.ok) return null

    const { current } = (await response.json()) as {
      current?: { temperature_2m?: unknown; weather_code?: unknown; is_day?: unknown }
    }
    if (typeof current?.temperature_2m !== 'number' || typeof current.weather_code !== 'number') return null

    const condition = describeWeatherCode(current.weather_code, current.is_day !== 0)
    if (!condition) return null

    return { temperature: formatTemperature(current.temperature_2m), condition }
  } catch {
    return null
  }
}
