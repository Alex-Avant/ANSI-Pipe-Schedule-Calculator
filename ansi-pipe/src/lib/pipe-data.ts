import type { PipeEntry } from '@/types'
import rawData from '@/app/pipe_data.json'

const data = rawData as unknown as PipeEntry[]

function parsePipeSizeValue(sizeStr: string): number {
  const parts = sizeStr.trim().split(/[\s-]+/)
  let total = 0
  for (const part of parts) {
    if (part.includes('/')) {
      const [num, den] = part.split('/')
      if (num && den && !isNaN(Number(num)) && !isNaN(Number(den)) && Number(den) !== 0) {
        total += Number(num) / Number(den)
      }
    } else if (!isNaN(Number(part))) {
      total += Number(part)
    }
  }
  return total
}

export function getAllPipeSizes(): string[] {
  const sizes = new Set<string>()
  data.forEach((entry) => sizes.add(entry.pipeSize))
  return Array.from(sizes).sort((a, b) => {
    return parsePipeSizeValue(a) - parsePipeSizeValue(b)
  })
}

export function getSchedulesForSize(size: string): string[] {
  const schedules = new Set<string>()
  data.forEach((entry) => {
    if (entry.pipeSize === size) schedules.add(entry.schedule)
  })
  return Array.from(schedules)
}

export function findPipeData(size: string, schedule: string): PipeEntry | undefined {
  return data.find(
    (entry) => entry.pipeSize === size && entry.schedule === schedule
  )
}

export function getAllSchedules(): string[] {
  const schedules = new Set<string>()
  data.forEach((entry) => schedules.add(entry.schedule))
  return Array.from(schedules)
}

export function getPipeData(): PipeEntry[] {
  return data
}

export function getPipeEntriesForSize(size: string): PipeEntry[] {
  return data
    .filter((entry) => entry.pipeSize === size)
    .sort((a, b) => {
      const wtDiff = a.wallThickness.inch - b.wallThickness.inch
      if (wtDiff !== 0) return wtDiff
      return a.schedule.localeCompare(b.schedule, undefined, { numeric: true })
    })
}

const NPS_TO_DN: Record<string, number> = {
  '1/8': 6,
  '1/4': 8,
  '3/8': 10,
  '1/2': 15,
  '3/4': 20,
  '1': 25,
  '1 1/4': 32,
  '1 1/2': 40,
  '2': 50,
  '2 1/2': 65,
  '3': 80,
  '3 1/2': 90,
  '4': 100,
  '4 1/2': 115,
  '5': 125,
  '6': 150,
  '7': 175,
  '8': 200,
  '9': 225,
  '10': 250,
  '11': 275,
  '12': 300,
  '14': 350,
  '16': 400,
  '18': 450,
  '20': 500,
  '22': 550,
  '24': 600,
  '26': 650,
  '28': 700,
  '30': 750,
  '32': 800,
  '34': 850,
  '36': 900,
  '40': 1000,
  '42': 1050,
  '44': 1100,
  '46': 1150,
  '48': 1200,
  '54': 1350,
  '60': 1500,
}

export function getApproxDN(size: string): number {
  const normalized = size.trim().replace(/-/g, ' ').replace(/\s+/g, ' ')
  const exact = NPS_TO_DN[normalized]
  if (exact) return exact
  return Math.round(parsePipeSizeValue(size) * 25)
}

