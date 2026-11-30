import React from 'react';
import { Link } from 'react-router-dom';

export default function Logo({ size = 'default', showTagline = true, light = false }) {
  const isLarge = size === 'large';

  return (
    <Link to="/" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '12px' }} aria-label="CarTrade Home">
      <div
        style={{
          width: isLarge ? 48 : 38,
          height: isLarge ? 48 : 38,
          borderRadius: '10px',
          background: 'linear-gradient(135deg, #0B1220 0%, #161D2B 100%)',
          border: '1.5px solid var(--color-gold)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 12px rgba(201, 169, 97, 0.2)',
          flexShrink: 0,
        }}
      >
        {/* Car / Shield Crest SVG Mark */}
        <svg
          width={isLarge ? 26 : 20}
          height={isLarge ? 26 : 20}
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--color-gold)"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Shield silhouette */}
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          {/* Internal vehicle styling */}
          <path d="M7 13h10M9 10l1.5-3h3L15 10" />
          <circle cx="9" cy="15" r="1.2" fill="var(--color-gold)" />
          <circle cx="15" cy="15" r="1.2" fill="var(--color-gold)" />
        </svg>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <span
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: isLarge ? '1.8rem' : '1.35rem',
            fontWeight: 700,
            letterSpacing: '-0.02em',
            color: light ? '#FFFFFF' : 'var(--color-white)',
            lineHeight: 1.1,
          }}
        >
          Car<span style={{ color: 'var(--color-gold)' }}>Trade</span>
        </span>
        {showTagline && (
          <span
            style={{
              fontSize: '0.65rem',
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: 'var(--color-gold)',
              fontWeight: 600,
              marginTop: '2px',
            }}
          >
            Drive Trust. Trade Smart.
          </span>
        )}
      </div>
    </Link>
  );
}

