'use client'

import { useEffect, useRef } from 'react'

export default function CustomCursor() {
  const dotRef  = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Only on pointer: fine devices
    if (!window.matchMedia('(pointer: fine)').matches) return

    const dot  = dotRef.current
    const ring = ringRef.current
    if (!dot || !ring) return

    let mx = 0, my = 0
    let rx = 0, ry = 0
    let raf: number

    const onMove = (e: MouseEvent) => {
      mx = e.clientX
      my = e.clientY
      dot.style.transform = `translate(${mx - 4}px, ${my - 4}px)`
    }

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t

    const animate = () => {
      rx = lerp(rx, mx, 0.1)
      ry = lerp(ry, my, 0.1)
      ring.style.transform = `translate(${rx - 16}px, ${ry - 16}px)`
      raf = requestAnimationFrame(animate)
    }

    const onEnterBtn = () => {
      ring.style.width = '48px'
      ring.style.height = '48px'
      ring.style.borderColor = 'var(--gold-bright)'
      ring.style.boxShadow = '0 0 20px rgba(59,130,246,0.4)'
      ring.style.marginTop = '-24px'
      ring.style.marginLeft = '-24px'
    }

    const onLeaveBtn = () => {
      ring.style.width = '32px'
      ring.style.height = '32px'
      ring.style.borderColor = 'rgba(59,130,246,0.5)'
      ring.style.boxShadow = 'none'
      ring.style.marginTop = ''
      ring.style.marginLeft = ''
    }

    // Activate cursor:none CSS only when this component is running
    document.documentElement.classList.add('custom-cursor-active')

    window.addEventListener('mousemove', onMove)
    raf = requestAnimationFrame(animate)

    // Attach to interactive elements. track with WeakSet to avoid duplicate listeners
    const selectors = 'a, button, [role="button"], label, .answer-card'
    const attached = new WeakSet<HTMLElement>()

    const applyListeners = () => {
      document.querySelectorAll<HTMLElement>(selectors).forEach(el => {
        if (attached.has(el)) return
        attached.add(el)
        el.addEventListener('mouseenter', onEnterBtn)
        el.addEventListener('mouseleave', onLeaveBtn)
      })
    }
    applyListeners()

    // Re-apply when DOM changes. debounced to avoid firing on every keystroke/state update
    let mutationTimer: ReturnType<typeof setTimeout>
    const obs = new MutationObserver(() => {
      clearTimeout(mutationTimer)
      mutationTimer = setTimeout(applyListeners, 120)
    })
    obs.observe(document.body, { childList: true, subtree: true })

    return () => {
      document.documentElement.classList.remove('custom-cursor-active')
      window.removeEventListener('mousemove', onMove)
      cancelAnimationFrame(raf)
      clearTimeout(mutationTimer)
      obs.disconnect()
    }
  }, [])

  return (
    <>
      {/* Dot */}
      <div
        ref={dotRef}
        style={{
          position: 'fixed',
          top: 0, left: 0,
          width: 8, height: 8,
          borderRadius: '50%',
          background: 'var(--gold)',
          pointerEvents: 'none',
          zIndex: 99999,
          willChange: 'transform',
          transition: 'opacity 0.2s',
        }}
      />
      {/* Ring */}
      <div
        ref={ringRef}
        style={{
          position: 'fixed',
          top: 0, left: 0,
          width: 32, height: 32,
          borderRadius: '50%',
          border: '1px solid rgba(59,130,246,0.5)',
          pointerEvents: 'none',
          zIndex: 99998,
          willChange: 'transform',
          transition: 'width 0.25s, height 0.25s, border-color 0.25s, box-shadow 0.25s',
        }}
      />
    </>
  )
}
