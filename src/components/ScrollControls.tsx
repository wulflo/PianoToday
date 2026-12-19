/**
 * F8-008 — Atajos de desplazamiento al inicio y al final de la página.
 *
 * Solo se muestran si la página puede desplazarse. En móvil van al final del
 * flujo; en escritorio son fijos abajo a la derecha y el shell reserva su
 * carril para que no tapen contenido. No cambian la ruta ni el estado de la
 * app: solo llaman a `window.scrollTo` con el comportamiento suave salvo que
 * el sistema pida movimiento reducido.
 */
import { useEffect, useState } from 'react'
import { useSettings } from '../state/settings'

function prefersReducedMotion(): boolean {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export function ScrollControls() {
  const { t } = useSettings()
  const [canScroll, setCanScroll] = useState(true)

  useEffect(() => {
    const check = () => {
      setCanScroll(document.documentElement.scrollHeight > window.innerHeight + 1)
    }

    check()
    window.addEventListener('resize', check)

    let observer: ResizeObserver | undefined
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(check)
      observer.observe(document.body)
    }

    return () => {
      window.removeEventListener('resize', check)
      observer?.disconnect()
    }
  }, [])

  const goTo = (bottom: boolean) => {
    window.scrollTo({
      top: bottom ? document.documentElement.scrollHeight : 0,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    })
  }

  if (!canScroll) return null

  return (
    <div className="scroll-controls" role="group" aria-label={t('scroll.group')}>
      <button
        type="button"
        className="scroll-control"
        aria-label={t('scroll.top')}
        title={t('scroll.top')}
        onClick={() => goTo(false)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path
            d="M6 14l6-6 6 6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      <button
        type="button"
        className="scroll-control"
        aria-label={t('scroll.bottom')}
        title={t('scroll.bottom')}
        onClick={() => goTo(true)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path
            d="M6 10l6 6 6-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  )
}
