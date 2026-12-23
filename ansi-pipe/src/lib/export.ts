import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import * as XLSX from 'xlsx'
import type { PipeEntry, PipeCalculations, TotalCalculations, Locale } from '@/types'
import { getTranslations } from '@/lib/i18n'

const FEET_TO_METERS = 0.3048

export async function copyText(text: string): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return
    } catch {
      // Fall through to execCommand fallback (e.g. sandboxed iframe or non-HTTPS)
    }
  }

  if (typeof document === 'undefined') {
    throw new Error('Clipboard unavailable')
  }

  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.top = '-9999px'
  textarea.style.left = '-9999px'
  document.body.appendChild(textarea)
  textarea.select()

  const ok = document.execCommand('copy')
  document.body.removeChild(textarea)

  if (!ok) {
    throw new Error('Failed to copy text')
  }
}

function buildRows(
  pipe: PipeEntry,
  calculations: PipeCalculations,
  totals?: TotalCalculations | null,
  locale: Locale = 'en'
) {
  const t = getTranslations(locale).exportReport
  const qty = totals?.quantity ?? 1
  const totalFeet = +(calculations.totalLength * qty).toFixed(2)
  const totalMeters = +(totalFeet * FEET_TO_METERS).toFixed(2)
  const totalWeightLb = totals?.weight.lb ?? calculations.weightPerLength.lb
  const totalWeightKg = totals?.weight.kg ?? calculations.weightPerLength.kg

  const rows: [string, string, string][] = [
    [t.outsideDiameter, `${pipe.outsideDiameter.inch}"`, `${pipe.outsideDiameter.mm} mm`],
    [t.wallThickness, `${pipe.wallThickness.inch}"`, `${pipe.wallThickness.mm} mm`],
    [t.insideDiameter, `${calculations.insideDiameter.inch}"`, `${calculations.insideDiameter.mm} mm`],
    [t.flowArea, `${calculations.flowArea.squareInch} in²`, `${calculations.flowArea.squareMm} mm²`],
    [t.weightPerUnit, `${pipe.weight.lbPerFt} lb/ft`, `${pipe.weight.kgPerM} kg/m`],
    [
      t.pipeLength,
      `${calculations.totalLength} ft`,
      `${+(calculations.totalLength * FEET_TO_METERS).toFixed(2)} m`,
    ],
  ]

  if (qty > 1) {
    rows.push([t.quantity, `${qty}`, ''])
    rows.push([t.totalLength, `${totalFeet} ft`, `${totalMeters} m`])
  }

  rows.push([t.totalWeight, `${totalWeightLb} lb`, `${totalWeightKg} kg`])

  if (totals) {
    rows.push([t.totalVolume, `${totals.volume.cubicInch} in³`, `${totals.volume.liters} L`])
  }

  return rows
}

export async function exportToPdf(
  pipe: PipeEntry,
  calculations: PipeCalculations,
  totals?: TotalCalculations | null,
  locale: Locale = 'en'
): Promise<void> {
  const t = getTranslations(locale).exportReport

  const doc = new jsPDF()
  doc.setFontSize(17)
  doc.text(t.title, 14, 20)

  doc.setFontSize(10.5)
  doc.setTextColor(80)
  doc.text(
    `${t.pipeSize}: NPS ${pipe.pipeSize}"   |   ${t.schedule}: ${pipe.schedule}   |   ASME B36.10M / B36.19M`,
    14,
    29
  )
  doc.setTextColor(0)

  const rows = buildRows(pipe, calculations, totals, locale)

  autoTable(doc, {
    startY: 36,
    head: [[t.parameter, t.imperial, t.metric]],
    body: rows,
    theme: 'grid',
    styles: { fontSize: 9.5, font: 'helvetica' },
    headStyles: { fillColor: [29, 78, 216] },
  })

  doc.save(`pipe_${pipe.pipeSize.replace(/\s+/g, '-')}_sch${pipe.schedule}.pdf`)
}

export async function exportToExcel(
  pipe: PipeEntry,
  calculations: PipeCalculations,
  totals?: TotalCalculations | null,
  locale: Locale = 'en'
): Promise<void> {
  const t = getTranslations(locale).exportReport

  const rows = buildRows(pipe, calculations, totals, locale)
  const data = [
    { [t.parameter]: t.pipeSize, [t.imperial]: `NPS ${pipe.pipeSize}"`, [t.metric]: '' },
    { [t.parameter]: t.schedule, [t.imperial]: pipe.schedule, [t.metric]: '' },
    ...rows.map(([param, imp, met]) => ({
      [t.parameter]: param,
      [t.imperial]: imp,
      [t.metric]: met,
    })),
  ]

  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.json_to_sheet(data)
  XLSX.utils.book_append_sheet(wb, ws, 'Pipe Data')
  XLSX.writeFile(wb, `pipe_${pipe.pipeSize.replace(/\s+/g, '-')}_sch${pipe.schedule}.xlsx`)
}

export async function copyResultsToClipboard(
  pipe: PipeEntry,
  calculations: PipeCalculations,
  totals?: TotalCalculations | null,
  locale: Locale = 'en'
): Promise<void> {
  const t = getTranslations(locale).exportReport
  const rows = buildRows(pipe, calculations, totals, locale)
  const lines = [
    `${t.title} — NPS ${pipe.pipeSize}" SCH ${pipe.schedule}`,
    ...rows.map(([label, imp, met]) => (met ? `${label}: ${imp} (${met})` : `${label}: ${imp}`)),
  ]
  await copyText(lines.join('\n'))
}

export async function shareAsImage(
  elementId: string,
  filename: string = 'pipe-result.png'
): Promise<void> {
  const html2canvas = (await import('html2canvas')).default
  const element = document.getElementById(elementId)
  if (!element) return

  const canvas = await html2canvas(element, {
    backgroundColor: null,
    scale: 2,
    useCORS: true,
  })

  const link = document.createElement('a')
  link.download = filename
  link.href = canvas.toDataURL('image/png')
  link.click()
}

export function buildShareUrl(
  pipe: PipeEntry,
  calculations: PipeCalculations,
  totals?: TotalCalculations | null
): string | null {
  if (typeof window === 'undefined') return null
  try {
    const url = new URL(window.location.href)
    url.searchParams.set('size', pipe.pipeSize)
    url.searchParams.set('sch', pipe.schedule)
    url.searchParams.set('len', String(+calculations.totalLength.toFixed(2)))
    if (totals && totals.quantity > 1) {
      url.searchParams.set('qty', String(totals.quantity))
    } else {
      url.searchParams.delete('qty')
    }
    return url.toString()
  } catch {
    return null
  }
}

export async function shareResults(
  pipe: PipeEntry,
  calculations: PipeCalculations,
  totals?: TotalCalculations | null,
  locale: Locale = 'en'
): Promise<'shared' | 'copied' | 'cancelled'> {
  const t = getTranslations(locale).exportReport
  const shareUrl = buildShareUrl(pipe, calculations, totals)
  const text = `ANSI Pipe: NPS ${pipe.pipeSize}" SCH ${pipe.schedule}
OD: ${pipe.outsideDiameter.inch}" (${pipe.outsideDiameter.mm} mm) | WT: ${pipe.wallThickness.inch}" (${pipe.wallThickness.mm} mm)
ID: ${calculations.insideDiameter.inch}" (${calculations.insideDiameter.mm} mm) | Weight: ${pipe.weight.lbPerFt} lb/ft (${pipe.weight.kgPerM} kg/m)${shareUrl ? `\n${shareUrl}` : ''}`

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: t.title,
        text,
        ...(shareUrl ? { url: shareUrl } : {}),
      })
      return 'shared'
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return 'cancelled'
      }
      // Fall through to clipboard copy when Web Share is blocked (e.g. iframe)
    }
  }

  await copyText(text)
  return 'copied'
}
