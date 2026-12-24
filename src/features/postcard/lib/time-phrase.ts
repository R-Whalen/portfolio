const HOURS = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven']
const MINUTES: Record<number, string> = { 5: 'five', 10: 'ten', 15: 'quarter', 20: 'twenty', 25: 'twenty-five' }

const londonClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/London',
  hour: 'numeric',
  minute: 'numeric',
  hourCycle: 'h23',
})

export function londonHourAndMinute(date: Date) {
  const parts = londonClock.formatToParts(date)
  const read = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0)
  return { hour: read('hour') % 24, minute: read('minute') }
}

function hourName(hour: number) {
  if (hour === 0) return 'midnight'
  if (hour === 12) return 'midday'
  const period = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'
  return `${HOURS[hour % 12]} in the ${period}`
}

export function timePhrase(hour: number, minute: number) {
  const here = hourName(hour)
  const next = hourName((hour + 1) % 24)

  if (minute < 5) return `just gone ${here}`
  if (minute >= 55) return `nearly ${next}`
  if (minute >= 25 && minute < 35) return `half past ${here}`

  const rounded = Math.round(minute / 5) * 5
  if (minute < 35) return `${MINUTES[rounded]} past ${here}`
  return `${MINUTES[60 - rounded]} to ${next}`
}

export function londonTimePhrase(date: Date = new Date()) {
  const { hour, minute } = londonHourAndMinute(date)
  return timePhrase(hour, minute)
}

const MINUTE_MS = 60_000

export function msUntilNextMinute(now: number) {
  return MINUTE_MS - (now % MINUTE_MS)
}
