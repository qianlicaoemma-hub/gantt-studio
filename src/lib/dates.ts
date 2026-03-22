export function parseDay(s: string): Date {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function formatDay(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function addDays(d: Date, n: number): Date {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}

/** Inclusive day count between a and b (same calendar day = 1). */
export function diffDaysInclusive(a: Date, b: Date): number {
  const ms = 24 * 60 * 60 * 1000
  const ua = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())
  const ub = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())
  return Math.floor((ub - ua) / ms) + 1
}

export function eachDay(from: Date, to: Date): Date[] {
  const out: Date[] = []
  let cur = new Date(from)
  const end = new Date(to)
  while (cur <= end) {
    out.push(new Date(cur))
    cur = addDays(cur, 1)
  }
  return out
}

export function startOfToday(): Date {
  const t = new Date()
  return new Date(t.getFullYear(), t.getMonth(), t.getDate())
}
