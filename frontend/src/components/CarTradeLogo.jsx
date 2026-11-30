import React from 'react';
import { Link } from 'react-router-dom';

/**
 * CarTradeLogo
 * Orange/amber square icon + "CarTrade" text with tagline.
 * Matching the warm amber reference image design.
 */
export default function CarTradeLogo({ showTagline = true, size = 'default' }) {
  const isLarge = size === 'large';
  const sz = isLarge ? 42 : 36;

  return (
    <Link
      to="/"
      style={{
        textDecoration: 'none',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '10px',
      }}
      aria-label="CarTrade Home"
    >
      {/* Orange Square Icon with Car Silhouette */}
      <div
        style={{
          width: sz,
          height: sz,
          borderRadius: '8px',
          background: 'linear-gradient(135deg, #E8720C 0%, #F59E0B 100%)',
          boxShadow: '0 0 14px rgba(245, 158, 11, 0.55)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <svg
          width={sz * 0.65}
          height={sz * 0.65}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Simple car silhouette */}
          <path
            d="M5 11L6.5 7H17.5L19 11M5 11H19M5 11L3 12V15H5M19 11L21 12V15H19M5 15H19M7 15V16M17 15V16M6 11.5H9L10 8.5H7L6 11.5ZM15 11.5H18L17 8.5H14L15 11.5Z"
            stroke="rgba(255,255,255,0.9)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="7.5" cy="15.5" r="1.5" fill="rgba(255,255,255,0.9)" />
          <circle cx="16.5" cy="15.5" r="1.5" fill="rgba(255,255,255,0.9)" />
        </svg>
      </div>

      {/* Brand Text */}
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <span
          style={{
            fontSize: isLarge ? '1.45rem' : '1.2rem',
            fontWeight: 800,
            letterSpacing: '-0.01em',
            color: '#FFFFFF',
            lineHeight: 1.1,
            fontFamily: 'var(--font-sans)',
          }}
        >
          CarTrade
        </span>

        {showTagline && (
          <span
            style={{
              fontSize: '0.52rem',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: 'rgba(255,255,255,0.55)',
              fontWeight: 600,
              marginTop: '2px',
            }}
          >
            DRIVE TRUST. TRADE SMART.
          </span>
        )}
      </div>
    </Link>
  );
}
