import React, { useEffect, useState } from 'react';

/**
 * IntroSequence Component
 * First-visit-per-session cinematic title opening (max ~1.5s).
 * Skippable by click or any keypress.
 * Automatically bypassed if prefers-reduced-motion is detected.
 */
export default function IntroSequence({ onComplete }) {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    // Check reduced motion or previous session flag
    if (typeof window !== 'undefined') {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const seen = sessionStorage.getItem('cartrade_intro_seen');

      if (reduced || seen) {
        if (onComplete) onComplete();
        return;
      }

      // Mark as seen for this session
      sessionStorage.setItem('cartrade_intro_seen', 'true');
      setVisible(true);

      // Auto dismiss after 1.5s
      const timer = setTimeout(() => {
        handleDismiss();
      }, 1500);

      // Dismiss on click or any keypress
      const handleKeyDown = () => handleDismiss();
      window.addEventListener('keydown', handleKeyDown);

      return () => {
        clearTimeout(timer);
        window.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    setTimeout(() => {
      setVisible(false);
      if (onComplete) onComplete();
    }, 850);
  };

  if (!visible) return null;

  return (
    <div
      className={`intro-sequence-overlay ${dismissed ? 'dismissed' : ''}`}
      onClick={handleDismiss}
      role="dialog"
      aria-modal="true"
      aria-label="Cinematic intro sequence (click anywhere to skip)"
    >
      <div style={{ textAlign: 'center', maxWidth: '420px', padding: '20px' }}>
        <div
          style={{
            width: '60px',
            height: '1px',
            background: 'var(--gold-primary)',
            margin: '0 auto 20px',
            boxShadow: '0 0 12px var(--gold-primary)',
            animation: 'drawLine 1s cubic-bezier(0.16, 1, 0.3, 1) forwards',
          }}
        />

        <div
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '2.4rem',
            color: '#FFFFFF',
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            fontWeight: 600,
            marginBottom: '8px',
            animation: 'maskSlideUp 1s cubic-bezier(0.16, 1, 0.3, 1) forwards',
          }}
        >
          Car<span style={{ color: 'var(--gold-primary)' }}>Trade</span>
        </div>

        <p
          style={{
            fontSize: '0.75rem',
            letterSpacing: '0.32em',
            textTransform: 'uppercase',
            color: 'var(--gold-primary)',
            opacity: 0.85,
          }}
        >
          Hyperledger Fabric Provenance
        </p>
      </div>

      <span
        style={{
          position: 'absolute',
          bottom: '32px',
          fontSize: '0.72rem',
          letterSpacing: '0.14em',
          color: '#64748B',
          textTransform: 'uppercase',
        }}
      >
        Click anywhere to enter
      </span>
    </div>
  );
}

