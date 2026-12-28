/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { useState } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { CookingPot } from 'lucide-react'

interface CookEasterEggProps {
  onCook: () => void
}

export function CookEasterEgg({ onCook }: CookEasterEggProps) {
  const { t } = useTranslation()
  const [flashing, setFlashing] = useState(false)

  function flash() {
    setFlashing(true)
    onCook()
    window.setTimeout(() => setFlashing(false), 2100)
  }

  return (
    <>
      <button
        type="button"
        aria-label={t('shell.cook')}
        onClick={flash}
        className="text-brand transition-transform hover:scale-110 motion-reduce:transition-none motion-reduce:hover:scale-100"
      >
        <CookingPot aria-hidden className="size-5" />
      </button>
      {flashing &&
        createPortal(
          <div
            aria-hidden
            className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center"
          >
            <span className="animate-in fade-in zoom-in-50 flash-extrude -rotate-2 bg-[image:var(--flash-gradient)] bg-clip-text text-7xl font-black tracking-[0.25em] text-transparent uppercase italic duration-300 motion-reduce:animate-none sm:text-9xl">
              {t('shell.cookFlash')}
            </span>
          </div>,
          document.body,
        )}
    </>
  )
}
