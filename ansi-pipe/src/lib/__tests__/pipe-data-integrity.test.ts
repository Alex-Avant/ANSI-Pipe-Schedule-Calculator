import { describe, it, expect } from 'vitest'
import rawData from '@/app/pipe_data.json'
import referenceData from '@/app/pipe-schedule-char01.json'
import {
  findPipeData,
  getAllPipeSizes,
  getAllSchedules,
  getSchedulesForSize,
  getPipeData,
} from '@/lib/pipe-data'
import { computeAllCalculations } from '@/lib/calculations'
import type { PipeEntry } from '@/types'

const data = rawData as unknown as PipeEntry[]

function key(size: string, schedule: string) {
  return `${size}|${schedule}`
}

describe('pipe_data.json integrity', () => {
  it('has entries and no duplicate size/schedule pairs', () => {
    expect(data.length).toBeGreaterThan(0)

    const seen = new Set<string>()
    const duplicates: string[] = []

    for (const entry of data) {
      const k = key(entry.pipeSize, entry.schedule)
      if (seen.has(k)) duplicates.push(k)
      seen.add(k)
    }

    expect(duplicates).toEqual([])
  })

  it('exposes every entry through findPipeData', () => {
    for (const entry of data) {
      expect(findPipeData(entry.pipeSize, entry.schedule)).toEqual(entry)
    }
  })

  it('reports every size and schedule through the lookup helpers', () => {
    expect(getAllPipeSizes().length).toBe(new Set(data.map((e) => e.pipeSize)).size)
    expect(getAllSchedules().sort()).toEqual(
      Array.from(new Set(data.map((e) => e.schedule))).sort()
    )

    for (const size of getAllPipeSizes()) {
      expect(getSchedulesForSize(size)).toEqual(
        data.filter((e) => e.pipeSize === size).map((e) => e.schedule)
      )
    }
  })

  it('returns a positive inside diameter for every entry', () => {
    const failures: string[] = []

    for (const entry of data) {
      if (entry.insideDiameter.inch <= 0) failures.push(key(entry.pipeSize, entry.schedule))
    }

    expect(failures).toEqual([])
  })
})

describe('computed values match pipe_data.json for every entry', () => {
  const insideDiameterMismatches: string[] = []
  const flowAreaMismatches: string[] = []
  const flowAreaMmMismatches: string[] = []
  const nonNumeric: string[] = []

  for (const entry of data) {
    const calc = computeAllCalculations(entry, 1)
    const id = key(entry.pipeSize, entry.schedule)

    if (calc.insideDiameter.inch !== entry.insideDiameter.inch) {
      insideDiameterMismatches.push(
        `${id}: app ${calc.insideDiameter.inch} vs json ${entry.insideDiameter.inch}`
      )
    }

    if (calc.flowArea.squareInch !== entry.flowArea.squareInch) {
      flowAreaMismatches.push(
        `${id}: app ${calc.flowArea.squareInch} vs json ${entry.flowArea.squareInch}`
      )
    }

    // squareMm is derived from squareInch in the app, so compare against the
    // same source value instead of requiring both to round independently.
    const expectedMm = +(entry.flowArea.squareInch * 25.4 * 25.4).toFixed(3)
    if (Math.abs(calc.flowArea.squareMm - expectedMm) > 1) {
      flowAreaMmMismatches.push(
        `${id}: app ${calc.flowArea.squareMm} vs json ${entry.flowArea.squareMm}`
      )
    }

    for (const value of [
      entry.outsideDiameter.inch,
      entry.wallThickness.inch,
      entry.insideDiameter.inch,
      entry.flowArea.squareInch,
      entry.weight.lbPerFt,
    ]) {
      if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
        nonNumeric.push(`${id}: ${value}`)
      }
    }
  }

  it('computes the same inside diameter stored in the JSON', () => {
    expect(insideDiameterMismatches).toEqual([])
  })

  it('computes the same flow area stored in the JSON', () => {
    expect(flowAreaMismatches).toEqual([])
  })

  it('reports a flow area in mm² consistent with the JSON', () => {
    expect(flowAreaMmMismatches).toEqual([])
  })

  it('stores positive finite numbers for every dimension and weight', () => {
    expect(nonNumeric).toEqual([])
  })

  it('scales weight per length from the JSON weight for every entry', () => {
    const mismatches = data
      .map((entry) => {
        const calc = computeAllCalculations(entry, 10)
        const expected = +(entry.weight.lbPerFt * 10).toFixed(2)
        return calc.weightPerLength.lb === expected
          ? null
          : `${key(entry.pipeSize, entry.schedule)}: app ${calc.weightPerLength.lb} vs ${expected}`
      })
      .filter((m): m is string => m !== null)

    expect(mismatches).toEqual([])
  })
})

describe('getPipeData exposes the parsed dataset', () => {
  it('returns the same number of entries as the JSON file', () => {
    expect(getPipeData().length).toBe(data.length)
  })
})

describe('pipe-schedule-char01.json is covered by the app dataset', () => {
  const reference = referenceData as unknown as PipeEntry[]
  const normalize = (schedule: string) => schedule.trim().replace(/\.$/, '')

  const findAppEntry = (entry: PipeEntry) =>
    findPipeData(entry.pipeSize, normalize(entry.schedule))

  // Both files label some schedules differently (e.g. the reference calls a
  // 0.718" wall on 6" "XXH", the app calls it "140"), so only the entries that
  // describe the very same pipe (identical OD and wall) can be compared
  // value by value.
  const sharedPipes = reference.filter((entry) => {
    const pipe = findAppEntry(entry)
    return (
      !!pipe &&
      pipe.wallThickness.inch === entry.wallThickness.inch &&
      pipe.outsideDiameter.inch === entry.outsideDiameter.inch
    )
  })

  it('has no size/schedule pair missing from the app', () => {
    const missing = reference
      .filter((entry) => !findAppEntry(entry))
      .map((entry) => `${entry.pipeSize} Schedule ${entry.schedule}`)

    expect(missing).toEqual([])
  })

  it('computes the same inside diameter as the reference for shared pipes', () => {
    const mismatches = sharedPipes
      .map((entry) => {
        const calc = computeAllCalculations(findAppEntry(entry)!, 1)
        return calc.insideDiameter.inch === entry.insideDiameter.inch
          ? null
          : `${entry.pipeSize} Schedule ${entry.schedule}: app ${calc.insideDiameter.inch} vs reference ${entry.insideDiameter.inch}`
      })
      .filter((m): m is string => m !== null)

    expect(mismatches).toEqual([])
  })

  it('computes the same flow area as the reference for shared pipes', () => {
    const mismatches = sharedPipes
      .map((entry) => {
        const calc = computeAllCalculations(findAppEntry(entry)!, 1)
        return calc.flowArea.squareInch === entry.flowArea.squareInch
          ? null
          : `${entry.pipeSize} Schedule ${entry.schedule}: app ${calc.flowArea.squareInch} vs reference ${entry.flowArea.squareInch}`
      })
      .filter((m): m is string => m !== null)

    expect(mismatches).toEqual([])
  })

  it('serves a schedule entry for every reference label, even when the tables disagree on thickness', () => {
    const unserved = reference
      .filter((entry) => !findAppEntry(entry))
      .map((entry) => `${entry.pipeSize} Schedule ${entry.schedule}`)

    expect(unserved).toEqual([])
  })
})

describe('pipe size sorting and DN conversion', () => {
  it('sorts hyphenated fractional pipe sizes in true numeric order', () => {
    const sizes = getAllPipeSizes()
    expect(sizes[0]).toBe('1/8')
    expect(sizes.indexOf('1')).toBeLessThan(sizes.indexOf('1-1/4'))
    expect(sizes.indexOf('1-1/4')).toBeLessThan(sizes.indexOf('1-1/2'))
    expect(sizes.indexOf('1-1/2')).toBeLessThan(sizes.indexOf('2'))
    expect(sizes.indexOf('4')).toBeLessThan(sizes.indexOf('4-1/2'))
    expect(sizes.indexOf('4-1/2')).toBeLessThan(sizes.indexOf('5'))
  })

  it('maps every pipe size including hyphenated fractions to a positive DN', async () => {
    const { getApproxDN } = await import('@/lib/pipe-data')
    expect(getApproxDN('1-1/4')).toBe(32)
    expect(getApproxDN('1-1/2')).toBe(40)
    expect(getApproxDN('2-1/2')).toBe(65)
    expect(getApproxDN('4-1/2')).toBe(115)
    expect(getApproxDN('60')).toBe(1500)
    for (const size of getAllPipeSizes()) {
      expect(getApproxDN(size)).toBeGreaterThan(0)
    }
  })
})