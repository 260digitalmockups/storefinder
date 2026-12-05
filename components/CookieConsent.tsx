'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'

export default function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false)

  useEffect(() => {
    // Check if user has already made a choice
    const consent = localStorage.getItem('cookie-consent-choice')
    if (!consent) {
      setShowBanner(true)
      // Standard: disable non-essential cookies on initial load
      disableNonEssentialCookies()
    } else if (consent === 'accepted') {
      enableNonEssentialCookies()
    } else {
      disableNonEssentialCookies()
    }
  }, [])

  const handleAccept = () => {
    localStorage.setItem('cookie-consent-choice', 'accepted')
    setShowBanner(false)
    enableNonEssentialCookies()
  }

  const handleDecline = () => {
    localStorage.setItem('cookie-consent-choice', 'declined')
    setShowBanner(false)
    disableNonEssentialCookies()
  }

  const enableNonEssentialCookies = () => {
    if (typeof window !== 'undefined') {
      (window as any).allowCookies = true
      // Trigger consent mode update if Google Analytics is present
      if (typeof (window as any).gtag === 'function') {
        (window as any).gtag('consent', 'update', {
          analytics_storage: 'granted',
          ad_storage: 'granted',
        })
      }
    }
  }

  const disableNonEssentialCookies = () => {
    if (typeof window !== 'undefined') {
      (window as any).allowCookies = false
      if (typeof (window as any).gtag === 'function') {
        (window as any).gtag('consent', 'update', {
          analytics_storage: 'denied',
          ad_storage: 'denied',
        })
      }
      // Clear non-essential cookies
      const cookies = document.cookie.split(';')
      for (let i = 0; i < cookies.length; i++) {
        const cookie = cookies[i]
        const eqPos = cookie.indexOf('=')
        const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim()
        if (name !== 'cookie-consent-choice' && !name.startsWith('ess-')) {
          document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`
        }
      }
    }
  }

  if (!showBanner) return null

  return (
    <div 
      role="dialog"
      aria-labelledby="cookie-title"
      aria-describedby="cookie-desc"
      style={{
        position: 'fixed',
        bottom: '24px',
        left: '24px',
        right: '24px',
        maxWidth: '380px',
        backgroundColor: 'var(--surface-card, #ffffff)',
        color: 'var(--text-primary, #111827)',
        border: '1.5px solid var(--border-subtle, rgba(0,0,0,0.1))',
        borderRadius: 'var(--radius-lg, 12px)',
        padding: '20px',
        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        animation: 'cookieSlideIn 0.35s cubic-bezier(0.16, 1, 0.3, 1)'
      }}
    >
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes cookieSlideIn {
          from { transform: translateY(30px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}} />
      <div>
        <h3 id="cookie-title" style={{
          fontSize: '13px',
          fontWeight: 700,
          letterSpacing: '0.05em',
          textTransform: 'uppercase',
          margin: '0 0 6px 0',
          color: 'var(--text-primary, #111827)'
        }}>
          POLÍTICA DE COOKIES (AEPD / UE)
        </h3>
        <p id="cookie-desc" style={{
          fontSize: '12.5px',
          lineHeight: '1.5',
          margin: 0,
          color: 'var(--text-secondary, #4b5563)'
        }}>
          Utilizamos cookies técnicas necesarias y cookies analíticas para mejorar tu experiencia. Puedes aceptarlas, rechazarlas o consultar los detalles en nuestra <Link href="/legal/politica-cookies" style={{ color: 'var(--color-primary, #0284c7)', textDecoration: 'underline' }}>Política de Cookies</Link>.
        </p>
      </div>

      <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
        <button 
          onClick={handleDecline}
          type="button"
          aria-label="Rechazar cookies no esenciales"
          style={{
            background: 'transparent',
            border: '1.5px solid var(--border-strong, #d1d5db)',
            color: 'var(--text-primary, #374151)',
            borderRadius: '9999px',
            padding: '7px 16px',
            fontSize: '12.5px',
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          Rechazar
        </button>
        <button 
          onClick={handleAccept}
          type="button"
          aria-label="Aceptar todas las cookies"
          style={{
            backgroundColor: 'var(--color-primary, #111827)',
            color: 'var(--color-primary-text, #ffffff)',
            border: 'none',
            borderRadius: '9999px',
            padding: '7px 20px',
            fontSize: '12.5px',
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          Aceptar
        </button>
      </div>
    </div>
  )
}
