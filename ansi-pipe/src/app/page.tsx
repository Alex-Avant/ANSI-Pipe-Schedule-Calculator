'use client'

import { useEffect, useRef } from 'react'
import { ParameterConsole } from '@/components/shared/parameter-console'
import { ResultCard } from '@/components/shared/result-card'
import { CalculationPanel } from '@/components/shared/calculation-panel'
import { ScheduleComparison } from '@/components/shared/schedule-comparison'
import { QuickAccessPanel } from '@/components/shared/quick-access-panel'
import { Footer } from '@/components/layout/footer'
import { ServiceWorkerRegister } from '@/components/shared/service-worker-register'
import { usePipeStore } from '@/store'
import { findPipeData } from '@/lib/pipe-data'
import { getTranslations } from '@/lib/i18n'

export default function Home() {
  const locale = usePipeStore((s) => s.locale)
  const initializedRef = useRef(false)
  const t = getTranslations(locale)

  useEffect(() => {
    if (initializedRef.current) return
    initializedRef.current = true

    async function hydrateAndInit() {
      try {
        await usePipeStore.persist.rehydrate()
      } catch {
        // Storage unavailable (e.g. restricted iframe); continue with in-memory defaults
      }

      const state = usePipeStore.getState()

      // Support shared URL links (?size=4&sch=80&len=20&qty=2)
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search)
        const urlSize = params.get('size')
        const urlSch = params.get('sch')
        const urlLen = params.get('len')
        const urlQty = params.get('qty')

        if (urlSize && urlSch && findPipeData(urlSize, urlSch)) {
          if (urlLen) {
            const parsedLen = parseFloat(urlLen)
            if (Number.isFinite(parsedLen) && parsedLen >= 0) {
              state.setTotalLength(parsedLen)
            }
          }
          if (urlQty) {
            const parsedQty = parseInt(urlQty, 10)
            if (Number.isFinite(parsedQty) && parsedQty >= 1) {
              state.setQuantity(parsedQty)
            }
          }
          state.applySelection(urlSize, urlSch)
          return
        }
      }

      if (!state.selectedSize) {
        if (state.history.length > 0) {
          const latest = state.history[0]
          state.applySelection(latest.pipeSize, latest.schedule)
        } else {
          if (state.totalLength === 10) {
            state.setTotalLength(20)
          }
          state.applySelection('4', '40')
        }
      }
    }

    void hydrateAndInit()
  }, [])

  return (
    <>
      <ServiceWorkerRegister />
      <div className="space-y-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              {t.hero.title}
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {t.hero.subtitle}
            </p>
          </div>
          <p className="font-mono text-[11px] text-muted-foreground">
            {t.hero.specReference}
          </p>
        </div>

        <ParameterConsole />

        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          <div className="min-w-0 space-y-6 lg:col-span-8 xl:col-span-9">
            <ResultCard />
            <CalculationPanel />
            <ScheduleComparison />
          </div>

          <aside className="min-w-0 lg:sticky lg:top-20 lg:col-span-4 xl:col-span-3">
            <QuickAccessPanel />
          </aside>
        </div>

        <Footer />
      </div>
    </>
  )
}
