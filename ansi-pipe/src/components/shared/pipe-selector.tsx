'use client'

import { usePipeStore } from '@/store'
import { Select, type SelectOption } from '@/components/ui/select'
import { getApproxDN } from '@/lib/pipe-data'
import { getTranslations } from '@/lib/i18n'

export function PipeSelector() {
  const { availableSizes, selectedSize, setPipeSize, locale, unitSystem } =
    usePipeStore()
  const t = getTranslations(locale)

  const options: SelectOption[] = availableSizes.map((size) => {
    const dn = getApproxDN(size)
    const label =
      unitSystem === 'metric'
        ? `DN ${dn} (NPS ${size}")`
        : unitSystem === 'imperial'
          ? `NPS ${size}"`
          : `NPS ${size}" · DN ${dn}`
    return {
      label,
      value: size,
    }
  })

  return (
    <div className="space-y-1.5">
      <div className="flex h-5 items-center">
        <label
          htmlFor="pipe-size-select"
          className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
        >
          {t.controls.pipeSize}
        </label>
      </div>
      <Select
        id="pipe-size-select"
        options={options}
        placeholder={t.controls.pipeSizePlaceholder}
        value={selectedSize || ''}
        onChange={setPipeSize}
      />
    </div>
  )
}
