'use client'

import { useEffect } from 'react'

// Vercel redeployment trigger
export default function SiteScript() {
  useEffect(() => {
    // -------- Handle scroll restoration and hash anchors --------
    if (window.history.scrollRestoration) {
      window.history.scrollRestoration = 'auto'
    }

    // If page loaded with a hash, let browser scroll to it naturally
    if (window.location.hash) {
      const id = window.location.hash.slice(1)
      const element = document.getElementById(id)
      if (element) {
        setTimeout(() => element.scrollIntoView({ behavior: 'smooth' }), 100)
      }
    }

    // -------- Reveal on scroll --------
    const revealOpts = { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
    const revealObs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in')
        } else if (e.boundingClientRect.top < 0) {
          // Scrolled past (down) - keep revealed
        } else {
          // Scrolled back up past - remove reveal
          e.target.classList.remove('in')
        }
      })
    }, revealOpts)
    document.querySelectorAll('.reveal').forEach((el) => revealObs.observe(el))

    // -------- Slicer dividers --------
    const slicerObs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in')
          slicerObs.unobserve(e.target)
        }
      })
    }, { threshold: 0.3 })
    document.querySelectorAll('.slicer').forEach((el) => slicerObs.observe(el))

    // -------- Nav scrollspy and page detection --------
    const spyLinks = document.querySelectorAll<HTMLElement>('[data-scrollspy]')
    const navLinks = document.querySelectorAll<HTMLElement>('.nav__link')

    // Handle page-based selection for Portfolio and About
    const pathname = window.location.pathname
    navLinks.forEach((link) => {
      const href = link.getAttribute('href') || ''
      const isCurrentPage = href === pathname || (pathname === '/' && href === '/')
      if (isCurrentPage) {
        link.classList.add('is-active')
      } else {
        link.classList.remove('is-active')
      }
    })

    // Scrollspy for homepage sections
    if (spyLinks.length) {
      const ids = Array.from(spyLinks).map((a) => a.getAttribute('data-scrollspy')!)
      const secMap = new Map<string, Element>()
      ids.forEach((id) => {
        const sec = document.getElementById(id)
        if (sec) secMap.set(id, sec)
      })
      const spyObs = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const id = e.target.id
            spyLinks.forEach((a) => {
              a.classList.toggle('is-active', a.getAttribute('data-scrollspy') === id)
            })
          } else if (e.boundingClientRect.top > 0) {
            // Section has scrolled above the threshold, remove active state
            const id = e.target.id
            spyLinks.forEach((a) => {
              if (a.getAttribute('data-scrollspy') === id) {
                a.classList.remove('is-active')
              }
            })
          }
        })
      }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 })
      secMap.forEach((sec) => spyObs.observe(sec))
    }

    // -------- Smooth scroll for nav anchors --------
    document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const href = a.getAttribute('href')!
        if (href.length < 2) return
        const target = document.querySelector(href)
        if (!target) return
        e.preventDefault()
        const y = target.getBoundingClientRect().top + window.scrollY - 90
        window.scrollTo({ top: y, behavior: 'smooth' })
      })
    })

    // -------- Rugged / textured hover on the 260 bignum --------
    const bignum260 = document.getElementById('bignum-260')
    const ruggedTurb = document.getElementById('rugged-turb')
    const ruggedColor = document.getElementById('rugged-color')
    if (bignum260 && ruggedTurb && ruggedColor) {
      // 8 texture profiles: [bfBaseX, bfBaseY, bfRangeX, bfRangeY, bfSpeedX, bfSpeedY, colorMatrix]
      const textures = [
        // 1. Sand texture — warm, grainy, desert-like
        { bx: 0.75, by: 0.55, rx: 0.08, ry: 0.06, sx: 1.1, sy: 0.9, c: '0.30 0 0 0 0.65  0.25 0 0 0 0.58  0.15 0 0 0 0.45  0 0 0 1 0' },
        // 2. Fine sand — delicate grain pattern
        { bx: 0.88, by: 0.68, rx: 0.05, ry: 0.04, sx: 1.3, sy: 1.1, c: '0.28 0 0 0 0.68  0.23 0 0 0 0.61  0.14 0 0 0 0.48  0 0 0 1 0' },
        // 3. Cream texture — smooth, rich, luxurious
        { bx: 0.45, by: 0.32, rx: 0.09, ry: 0.07, sx: 0.95, sy: 0.85, c: '0.18 0 0 0 0.80  0.16 0 0 0 0.78  0.12 0 0 0 0.72  0 0 0 1 0' },
        // 4. Butter texture — warm cream with subtle waves
        { bx: 0.52, by: 0.38, rx: 0.10, ry: 0.06, sx: 1.05, sy: 0.92, c: '0.20 0 0 0 0.78  0.17 0 0 0 0.74  0.13 0 0 0 0.68  0 0 0 1 0' },
        // 5. Clear water with foam — ripples and bubbles
        { bx: 0.42, by: 0.28, rx: 0.12, ry: 0.08, sx: 1.4, sy: 1.1, c: '0.05 0 0 0 0.92  0.08 0 0 0 0.95  0.10 0 0 0 0.96  0 0 0 1 0' },
        // 6. Ocean wave — deeper ripples with foam
        { bx: 0.56, by: 0.38, rx: 0.14, ry: 0.10, sx: 1.3, sy: 0.95, c: '0.06 0 0 0 0.90  0.09 0 0 0 0.93  0.12 0 0 0 0.94  0 0 0 1 0' },
        // 7. Water surface — fine detail, light
        { bx: 0.68, by: 0.45, rx: 0.08, ry: 0.05, sx: 1.5, sy: 1.2, c: '0.04 0 0 0 0.94  0.07 0 0 0 0.96  0.08 0 0 0 0.97  0 0 0 1 0' },
        // 8. Coastal foam — bright, airy, bubbly
        { bx: 0.50, by: 0.30, rx: 0.11, ry: 0.08, sx: 1.2, sy: 1.0, c: '0.02 0 0 0 0.97  0.04 0 0 0 0.98  0.06 0 0 0 0.99  0 0 0 1 0' },
      ]
      let activeTexture = textures[0]
      let ruggedRaf: number | null = null
      let ruggedTime = 0

      const animateRug = () => {
        ruggedTime += 0.012
        const t = activeTexture
        const bfX = (t.bx + Math.sin(ruggedTime * t.sx) * t.rx).toFixed(4)
        const bfY = (t.by + Math.cos(ruggedTime * t.sy) * t.ry).toFixed(4)
        ruggedTurb.setAttribute('baseFrequency', `${bfX} ${bfY}`)
        ruggedRaf = requestAnimationFrame(animateRug)
      }

      bignum260.addEventListener('mouseenter', () => {
        activeTexture = textures[Math.floor(Math.random() * textures.length)]
        ruggedColor.setAttribute('values', activeTexture.c)
        bignum260.classList.add('is-rugged')
        setTimeout(() => {
          if (!ruggedRaf) animateRug()
        }, 100)
      })

      bignum260.addEventListener('mouseleave', () => {
        if (ruggedRaf) { cancelAnimationFrame(ruggedRaf); ruggedRaf = null }
        ruggedTime = 0
        ruggedTurb.setAttribute('baseFrequency', '0.65 0.35')
        setTimeout(() => {
          bignum260.classList.remove('is-rugged')
        }, 50)
      })
    }

    // -------- "digital" colour cycle on hover --------
    const digitalWord = document.getElementById('digital-word')
    if (digitalWord) {
      const dsColors = ['#3D6BFF', '#FF3D8E', '#1CC7A6', '#7C99FF', '#B81F5F', '#36E8C5']
      let colorTimer: ReturnType<typeof setInterval> | null = null
      let colorIdx = 0

      setTimeout(() => {
        digitalWord.style.animation = 'none'
        digitalWord.style.opacity = '1'
      }, 2200)

      digitalWord.addEventListener('mouseenter', () => {
        digitalWord.style.animation = 'none'
        digitalWord.style.opacity = '1'
        digitalWord.classList.add('is-raised')
        colorIdx = 0
        digitalWord.style.color = dsColors[colorIdx]
        if (colorTimer) clearInterval(colorTimer)
        colorTimer = setInterval(() => {
          colorIdx = (colorIdx + 1) % dsColors.length
          digitalWord.style.color = dsColors[colorIdx]
        }, 800)
      })

      digitalWord.addEventListener('mouseleave', () => {
        if (colorTimer) { clearInterval(colorTimer); colorTimer = null }
        digitalWord.classList.remove('is-raised')
        digitalWord.style.color = ''
      })
    }

    // -------- Quote phrase colour cycle --------
    function makeQuoteHover(id: string) {
      const el = document.getElementById(id)
      if (!el) return
      const dsColors = ['#3D6BFF', '#FF3D8E', '#1CC7A6', '#7C99FF', '#B81F5F', '#36E8C5']
      let timer: ReturnType<typeof setInterval> | null = null
      let idx = 0
      el.style.cursor = 'default'
      el.addEventListener('mouseenter', () => {
        idx = 0
        el.style.color = dsColors[idx]
        timer = setInterval(() => { idx = (idx + 1) % dsColors.length; el.style.color = dsColors[idx] }, 280)
      })
      el.addEventListener('mouseleave', () => {
        if (timer) { clearInterval(timer); timer = null }
        el.style.color = ''
      })
    }
    makeQuoteHover('quote-forward')
    makeQuoteHover('quote-now')

    // -------- Word cycling — "Recent handoffs." --------
    const wordCycleEl = document.getElementById('word-cycle')
    if (wordCycleEl) {
      const words = ['shipments', 'handoffs', 'turnovers', 'launches', 'deliveries', 'milestones']
      const colors = ['#3D6BFF', '#FF3D8E', '#1CC7A6', '#7C99FF', '#B81F5F', '#36E8C5']
      let idx = 0
      wordCycleEl.style.color = colors[0]
      setInterval(() => {
        wordCycleEl.classList.add('exit')
        setTimeout(() => {
          idx = (idx + 1) % words.length
          wordCycleEl.textContent = words[idx]
          wordCycleEl.style.color = colors[Math.floor(Math.random() * colors.length)]
          wordCycleEl.classList.remove('exit')
          wordCycleEl.classList.add('enter')
          void (wordCycleEl as HTMLElement).offsetWidth
          wordCycleEl.classList.remove('enter')
        }, 290)
      }, 2400)
    }

    // -------- Subtle 3D tilt on bignum --------
    const bignum = document.querySelector<HTMLElement>('.bignum')
    if (bignum && window.matchMedia('(pointer:fine)').matches) {
      const hero = bignum.closest<HTMLElement>('.hero')
      if (hero) {
        hero.addEventListener('mousemove', (e) => {
          const r = hero.getBoundingClientRect()
          const x = (e.clientX - r.left) / r.width - 0.5
          const y = (e.clientY - r.top) / r.height - 0.5
          bignum.style.transform = `perspective(1200px) rotateY(${x * 4}deg) rotateX(${-y * 3}deg)`
        })
        hero.addEventListener('mouseleave', () => { bignum.style.transform = '' })
      }
    }

    // -------- Neumorphism mouse shader effect (animated blob via clip-path) --------
    const interactiveSelector = 'button, a, input, textarea, select, label, img, svg, iframe, [role="button"], [role="link"], .pf-card, .tm, .val, .tier, .faq__q, .alc, .chip-float, .hero__chips'

    let shaderEl = document.getElementById('neumorphism-shader') as HTMLDivElement | null
    if (!shaderEl) {
      shaderEl = document.createElement('div')
      shaderEl.id = 'neumorphism-shader'
      shaderEl.style.cssText = `
        position: fixed;
        width: 36px;
        height: 36px;
        border-radius: 50%;
        pointer-events: none;
        background: transparent;
        box-shadow:
          inset 2.5px 2.5px 6px rgba(110,85,45,0.40),
          inset -2.5px -2.5px 6px rgba(255,250,238,0.80),
          0 0 0 0.5px rgba(110,85,45,0.10);
        opacity: 0;
        transition: opacity 0.15s ease-out;
        z-index: 9999;
        transform: translate(-50%, -50%) scale(1);
        will-change: transform, opacity, clip-path;
      `
      document.body.appendChild(shaderEl)
    }

    // JS-driven blob morphing via SVG-style polygon clip-path
    // Continuously morphs: circle → organic blob → circle → blob → ...
    let blobTime = 0
    const animateBlob = () => {
      blobTime += 0.025
      // Morph factor cycles 0 (circle) → 1 (full blob) → 0 (circle) smoothly
      const morphFactor = (Math.sin(blobTime * 0.70) + 1) / 2
      const points: string[] = []
      const sides = 24
      for (let i = 0; i < sides; i++) {
        const angle = (i / sides) * Math.PI * 2
        // Multi-frequency noise scaled by morphFactor so it collapses to perfect circle at factor 0
        const wobble = (
          Math.sin(blobTime * 1.3 + angle * 3) * 8 +
          Math.cos(blobTime * 0.9 + angle * 2) * 6 +
          Math.sin(blobTime * 1.7 + angle * 5) * 3
        ) * morphFactor
        const radius = 42 + wobble
        const x = 50 + Math.cos(angle) * radius
        const y = 50 + Math.sin(angle) * radius
        points.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`)
      }
      shaderEl!.style.clipPath = `polygon(${points.join(', ')})`
      requestAnimationFrame(animateBlob)
    }
    requestAnimationFrame(animateBlob)

    document.addEventListener('mousemove', (e) => {
      const target = e.target as HTMLElement
      const isInteractive = target.closest(interactiveSelector)

      shaderEl!.style.left = `${e.clientX}px`
      shaderEl!.style.top = `${e.clientY}px`

      if (isInteractive) {
        shaderEl!.style.opacity = '0'
        document.documentElement.style.cursor = ''
      } else {
        shaderEl!.style.opacity = '1'
        document.documentElement.style.cursor = 'none'
      }
    })

    document.addEventListener('mouseleave', () => {
      shaderEl!.style.opacity = '0'
      document.documentElement.style.cursor = ''
    })

    // -------- Portfolio filter pills --------
    const filters = document.querySelectorAll<HTMLElement>('.pf-filter')
    const pfCards = document.querySelectorAll<HTMLElement>('.pf-card')
    if (filters.length) {
      filters.forEach((f) => {
        f.addEventListener('click', () => {
          filters.forEach((x) => x.classList.remove('is-active'))
          f.classList.add('is-active')
          const cat = f.getAttribute('data-filter') || 'all'
          pfCards.forEach((c) => {
            const cats = (c.getAttribute('data-cat') || '').split(/\s+/)
            c.style.display = cat === 'all' || cats.includes(cat) ? '' : 'none'
          })
        })
      })
    }

    // -------- Pricing carousel dots --------
    const pricingCarousel = document.querySelector<HTMLElement>('[data-carousel="pricing"]')
    const pricingDotsWrap = document.querySelector<HTMLElement>('[data-carousel-dots="pricing"]')
    if (pricingCarousel && pricingDotsWrap) {
      const dots = Array.from(pricingDotsWrap.querySelectorAll<HTMLButtonElement>('.carousel-dots__dot'))
      const tiers = Array.from(pricingCarousel.querySelectorAll<HTMLElement>('.tier'))

      dots.forEach((dot, i) => {
        dot.addEventListener('click', () => {
          const tier = tiers[i]
          if (!tier) return
          const left = tier.offsetLeft - (pricingCarousel.clientWidth - tier.clientWidth) / 2
          pricingCarousel.scrollTo({ left, behavior: 'smooth' })
        })
      })

      const syncDots = () => {
        const center = pricingCarousel.scrollLeft + pricingCarousel.clientWidth / 2
        let nearest = 0
        let best = Infinity
        tiers.forEach((tier, i) => {
          const tierCenter = tier.offsetLeft + tier.clientWidth / 2
          const dist = Math.abs(tierCenter - center)
          if (dist < best) { best = dist; nearest = i }
        })
        dots.forEach((d, i) => d.classList.toggle('is-active', i === nearest))
      }
      let scrollRaf = 0
      pricingCarousel.addEventListener('scroll', () => {
        if (scrollRaf) cancelAnimationFrame(scrollRaf)
        scrollRaf = requestAnimationFrame(syncDots)
      })
    }

    // -------- FAQ carousel arrow --------
    const faqCarousel = document.querySelector<HTMLElement>('[data-carousel="faq"]')
    const faqArrow = document.querySelector<HTMLButtonElement>('[data-carousel-arrow="faq"]')
    if (faqCarousel && faqArrow) {
      faqArrow.addEventListener('click', () => {
        const items = Array.from(faqCarousel.querySelectorAll<HTMLElement>('.faq__q'))
        if (!items.length) return
        const current = faqCarousel.scrollLeft
        // find the first item whose left is meaningfully past the current scroll
        const next = items.find((it) => it.offsetLeft > current + 8)
        const atEnd = faqCarousel.scrollLeft + faqCarousel.clientWidth >= faqCarousel.scrollWidth - 8
        if (next && !atEnd) {
          faqCarousel.scrollTo({ left: next.offsetLeft, behavior: 'smooth' })
        } else {
          faqCarousel.scrollTo({ left: 0, behavior: 'smooth' })
        }
      })
    }

    // -------- Prevent iframe load from hijacking scroll position --------
    document.querySelectorAll<HTMLIFrameElement>('iframe').forEach((iframe) => {
      iframe.addEventListener('load', () => {
        const savedY = window.scrollY
        requestAnimationFrame(() => window.scrollTo(0, savedY))
      })
    })

    // -------- Hamburger menu toggle --------
    const ham = document.querySelector<HTMLButtonElement>('.nav__ham')
    const pill = document.querySelector<HTMLElement>('.nav__pill')
    if (ham && pill) {
      ham.addEventListener('click', (e) => {
        e.stopPropagation()
        const open = pill.classList.toggle('nav--open')
        ham.setAttribute('aria-expanded', String(open))
      })
      document.addEventListener('click', (e) => {
        if (!(e.target as HTMLElement).closest('.nav__pill')) {
          pill.classList.remove('nav--open')
          ham.setAttribute('aria-expanded', 'false')
        }
      })
    }
  }, [])

  return null
}
