import { describe, it, expect, vi } from 'vitest'
import { describeWeatherCode, formatTemperature, getLiverpoolWeather } from './weather'

describe('describeWeatherCode', () => {
  it('distinguishes clear day from clear night', () => {
    expect(describeWeatherCode(0, true)).toBe('clear skies')
    expect(describeWeatherCode(0, false)).toBe('a clear night')
  })

  it.each([
    [1, 'a bit cloudy'],
    [2, 'a bit cloudy'],
    [3, 'grey and overcast'],
    [45, 'foggy'],
    [48, 'foggy'],
    [51, 'drizzly'],
    [57, 'drizzly'],
    [61, 'raining'],
    [67, 'raining'],
    [80, 'raining'],
    [82, 'raining'],
    [71, 'snowing'],
    [77, 'snowing'],
    [86, 'snowing'],
    [95, 'stormy'],
    [99, 'stormy'],
  ])('describes code %i as %s', (code, phrase) => {
    expect(describeWeatherCode(code, true)).toBe(phrase)
    expect(describeWeatherCode(code, false)).toBe(phrase)
  })

  it('returns null for codes it does not know', () => {
    expect(describeWeatherCode(4, true)).toBeNull()
    expect(describeWeatherCode(100, true)).toBeNull()
    expect(describeWeatherCode(-1, true)).toBeNull()
  })
})

describe('formatTemperature', () => {
  it('rounds to whole degrees', () => {
    expect(formatTemperature(12.4)).toBe('12')
    expect(formatTemperature(12.5)).toBe('13')
  })

  it('never shows negative zero', () => {
    expect(formatTemperature(-0.4)).toBe('0')
    expect(formatTemperature(0)).toBe('0')
  })

  it('uses a true minus sign (U+2212) below zero', () => {
    expect(formatTemperature(-3)).toBe('\u22123')
    expect(formatTemperature(-2.6)).toBe('\u22123')
  })
})

describe('getLiverpoolWeather', () => {
  const stubFetch = (impl: () => Promise<unknown>) => {
    const fetchMock = vi.fn(impl)
    vi.stubGlobal('fetch', fetchMock)
    return fetchMock
  }
  const ok = (body: unknown) => () => Promise.resolve({ ok: true, json: () => Promise.resolve(body) })

  it('returns the formatted temperature and condition', async () => {
    stubFetch(ok({ current: { temperature_2m: 11.6, weather_code: 61, is_day: 1 } }))
    await expect(getLiverpoolWeather()).resolves.toEqual({ temperature: '12', condition: 'raining' })
  })

  it('treats is_day 0 as night', async () => {
    stubFetch(ok({ current: { temperature_2m: -3, weather_code: 0, is_day: 0 } }))
    await expect(getLiverpoolWeather()).resolves.toEqual({ temperature: '\u22123', condition: 'a clear night' })
  })

  it('assumes daytime when is_day is missing', async () => {
    stubFetch(ok({ current: { temperature_2m: 20, weather_code: 0 } }))
    await expect(getLiverpoolWeather()).resolves.toEqual({ temperature: '20', condition: 'clear skies' })
  })

  it('asks Open-Meteo for Liverpool, cached for 30 minutes, with a timeout', async () => {
    const fetchMock = stubFetch(ok({ current: { temperature_2m: 10, weather_code: 3 } }))
    await getLiverpoolWeather()

    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit & { next: { revalidate: number } }]
    const parsed = new URL(url)
    expect(parsed.origin).toBe('https://api.open-meteo.com')
    expect(parsed.searchParams.get('latitude')).toBe('53.4084')
    expect(parsed.searchParams.get('longitude')).toBe('-2.9916')
    expect(parsed.searchParams.get('timezone')).toBe('Europe/London')
    expect(init.next.revalidate).toBe(1800)
    expect(init.signal).toBeInstanceOf(AbortSignal)
  })

  it('returns null when the response is not ok, even if the body looks like weather', async () => {
    stubFetch(() =>
      Promise.resolve({ ok: false, json: () => Promise.resolve({ current: { temperature_2m: 10, weather_code: 3 } }) }),
    )
    await expect(getLiverpoolWeather()).resolves.toBeNull()
  })

  it.each([
    ['no current block', {}],
    ['a non-object body', null],
    ['a string temperature', { current: { temperature_2m: '12', weather_code: 3 } }],
    ['a missing weather code', { current: { temperature_2m: 12 } }],
  ])('returns null for %s', async (_name, body) => {
    stubFetch(ok(body))
    await expect(getLiverpoolWeather()).resolves.toBeNull()
  })

  it('returns null for an unknown weather code', async () => {
    stubFetch(ok({ current: { temperature_2m: 12, weather_code: 1234, is_day: 1 } }))
    await expect(getLiverpoolWeather()).resolves.toBeNull()
  })

  it('returns null when the body is not valid JSON', async () => {
    stubFetch(() => Promise.resolve({ ok: true, json: () => Promise.reject(new SyntaxError('bad json')) }))
    await expect(getLiverpoolWeather()).resolves.toBeNull()
  })

  it('returns null when the request fails or times out', async () => {
    stubFetch(() => Promise.reject(new DOMException('The operation timed out', 'TimeoutError')))
    await expect(getLiverpoolWeather()).resolves.toBeNull()
  })
})
