'use client'

import { usePipeStore } from '@/store'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/tooltip'
import {
  Copy,
  Share2,
  FileDown,
  FileSpreadsheet,
  Bookmark,
  BookmarkCheck,
} from 'lucide-react'
import { toast } from 'sonner'
import {
  copyResultsToClipboard,
  exportToPdf,
  exportToExcel,
  shareResults,
} from '@/lib/export'
import { getTranslations } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { PipeEntry, PipeCalculations } from '@/types'

export function ExportActions({ compact = false }: { compact?: boolean }) {
  const store = usePipeStore()
  const t = getTranslations(store.locale).actions

  if (!store.result || !store.calculations) return null

  const pipe: PipeEntry = store.result
  const calculations: PipeCalculations = store.calculations
  const totals = store.totals
  const locale = store.locale
  const isFavorite = store.favorites.some(
    (f) => f.pipeSize === pipe.pipeSize && f.schedule === pipe.schedule
  )

  async function handleCopy() {
    try {
      await copyResultsToClipboard(pipe, calculations, totals, locale)
      toast.success(t.toastCopied)
    } catch {
      toast.error(t.toastCopyError)
    }
  }

  function handlePdf() {
    toast.promise(exportToPdf(pipe, calculations, totals, locale), {
      loading: t.toastPdfLoading,
      success: t.toastPdfSuccess,
      error: t.toastPdfError,
    })
  }

  function handleExcel() {
    toast.promise(exportToExcel(pipe, calculations, totals, locale), {
      loading: t.toastExcelLoading,
      success: t.toastExcelSuccess,
      error: t.toastExcelError,
    })
  }

  async function handleShare() {
    try {
      const outcome = await shareResults(pipe, calculations, totals, locale)
      if (outcome === 'shared') {
        toast.success(t.toastShared)
      } else if (outcome === 'copied') {
        toast.success(t.toastCopied)
      }
    } catch {
      toast.error(t.toastShareError)
    }
  }

  function handleFavorite() {
    store.toggleFavorite(pipe.pipeSize, pipe.schedule)
    toast.success(isFavorite ? t.toastFavRemoved : t.toastFavAdded)
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Tooltip content={t.copyTooltip}>
        <Button variant="outline" size="sm" onClick={handleCopy} className="h-8 gap-1.5 px-2.5 font-mono text-[11px]">
          <Copy className="h-3.5 w-3.5" />
          <span className={compact ? 'hidden sm:inline' : ''}>{t.copy}</span>
        </Button>
      </Tooltip>

      <Tooltip content={t.pdfTooltip}>
        <Button variant="outline" size="sm" onClick={handlePdf} className="h-8 gap-1.5 px-2.5 font-mono text-[11px]">
          <FileDown className="h-3.5 w-3.5" />
          <span>{t.pdf}</span>
        </Button>
      </Tooltip>

      <Tooltip content={t.excelTooltip}>
        <Button variant="outline" size="sm" onClick={handleExcel} className="h-8 gap-1.5 px-2.5 font-mono text-[11px]">
          <FileSpreadsheet className="h-3.5 w-3.5" />
          <span>{t.excel}</span>
        </Button>
      </Tooltip>

      <Tooltip content={t.shareTooltip}>
        <Button
          variant="outline"
          size="sm"
          onClick={handleShare}
          aria-label={t.share}
          className="h-8 w-8 px-0 sm:w-auto sm:px-2.5 font-mono text-[11px]"
        >
          <Share2 className="h-3.5 w-3.5" />
          <span className="hidden xl:inline">{t.share}</span>
        </Button>
      </Tooltip>

      <Tooltip content={isFavorite ? t.removeFavoriteTooltip : t.addFavoriteTooltip}>
        <Button
          variant="outline"
          size="sm"
          onClick={handleFavorite}
          aria-pressed={isFavorite}
          className={cn(
            'h-8 gap-1.5 px-2.5 font-mono text-[11px]',
            isFavorite
              ? 'border-primary/40 bg-primary/10 text-primary hover:bg-primary/15'
              : ''
          )}
        >
          {isFavorite ? (
            <BookmarkCheck className="h-3.5 w-3.5" />
          ) : (
            <Bookmark className="h-3.5 w-3.5" />
          )}
          <span className="hidden sm:inline">{isFavorite ? t.saved : t.save}</span>
        </Button>
      </Tooltip>
    </div>
  )
}
