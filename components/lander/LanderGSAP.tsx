'use client'

import { useEffect, useRef } from 'react'

/**
 * GSAP ScrollTrigger animations for the lander.
 * Uses SplitType for word-by-word headline reveals and
 * ScrollTrigger for scroll-linked section transitions.
 * Renders null. all work is done via DOM refs.
 */
export default function LanderGSAP() {
  const ready = useRef(false)

  useEffect(() => {
    if (ready.current) return
    ready.current = true

    // Dynamic imports so GSAP never runs server-side
    Promise.all([
      import('gsap'),
      import('gsap/ScrollTrigger'),
      import('split-type'),
    ]).then(([gsapModule, { ScrollTrigger }, SplitTypeModule]) => {
      const gsap = gsapModule.gsap || gsapModule.default
      const SplitType = SplitTypeModule.default || SplitTypeModule

      gsap.registerPlugin(ScrollTrigger)

      // Respect reduced motion
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

      // ── 1. Hero headline. staggered word reveal ─────────────────────
      const heroH1 = document.querySelector('[data-gsap="hero-headline"]')
      if (heroH1) {
        const split = new SplitType(heroH1 as HTMLElement, { types: 'words' })
        gsap.from(split.words, {
          opacity: 0,
          y: 18,
          stagger: 0.06,
          duration: 0.5,
          ease: 'power2.out',
          delay: 0.3,
        })
      }

      // ── 2. Section headlines. scroll reveal with SplitType ──────────
      document.querySelectorAll('[data-gsap="section-headline"]').forEach(el => {
        const split = new SplitType(el as HTMLElement, { types: 'words' })
        gsap.from(split.words, {
          scrollTrigger: {
            trigger: el,
            start: 'top 82%',
            once: true,
          },
          opacity: 0,
          y: 14,
          stagger: 0.04,
          duration: 0.4,
          ease: 'power2.out',
        })
      })

      // ── 3. Glass cards. staggered float-in ──────────────────────────
      document.querySelectorAll('[data-gsap="card-stagger"]').forEach(container => {
        const cards = container.querySelectorAll('[data-gsap-card]')
        if (!cards.length) return
        gsap.from(cards, {
          scrollTrigger: {
            trigger: container,
            start: 'top 80%',
            once: true,
          },
          opacity: 0,
          y: 24,
          rotateX: 4,
          stagger: 0.1,
          duration: 0.55,
          ease: 'power3.out',
        })
      })

      // ── 4. Brand image parallax ───────────────────────────────────────
      document.querySelectorAll('[data-gsap="parallax"]').forEach(el => {
        const speed = parseFloat((el as HTMLElement).dataset.speed || '0.15')
        gsap.to(el, {
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.2,
          },
          y: () => -window.innerHeight * speed,
          ease: 'none',
        })
      })

      // ── 5. CTA button. attention pulse after 3s ─────────────────────
      document.querySelectorAll('[data-gsap="cta-pulse"]').forEach(btn => {
        gsap.to(btn, {
          boxShadow: '0 0 50px rgba(59,130,246,0.55), 0 0 80px rgba(59,130,246,0.2)',
          scale: 1.015,
          yoyo: true,
          repeat: -1,
          duration: 1.6,
          ease: 'power2.inOut',
          delay: 3,
        })
      })

      // ── 6. Divider lines. draw in ────────────────────────────────────
      document.querySelectorAll('[data-gsap="line-draw"]').forEach(el => {
        gsap.from(el, {
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          scaleX: 0,
          transformOrigin: 'left',
          duration: 0.8,
          ease: 'power2.out',
        })
      })
    }).catch(e => console.warn('[GSAP]', e))

    return () => {
      import('gsap/ScrollTrigger').then(({ ScrollTrigger }) => {
        ScrollTrigger.getAll().forEach(t => t.kill())
      }).catch(() => {})
    }
  }, [])

  return null
}
