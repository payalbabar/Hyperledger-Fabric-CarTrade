import React from 'react';

/**
 * CeilingNeonRings
 * Renders the circular ceiling neon lights (purple & cyan rings) matching the reference image.
 */
export default function CeilingNeonRings() {
  return (
    <div
      style={{
        position: 'absolute',
        top: '0',
        right: '5%',
        width: '520px',
        height: '220px',
        pointerEvents: 'none',
        zIndex: 1,
        opacity: 0.9,
      }}
    >
      <svg width="100%" height="100%" viewBox="0 0 600 250" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <filter id="ringGlowPurple" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="ringGlowCyan" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Outer Ring - Purple / Violet */}
        <ellipse
          cx="300"
          cy="75"
          rx="250"
          ry="65"
          stroke="#A855F7"
          strokeWidth="3.5"
          strokeDasharray="450 60"
          filter="url(#ringGlowPurple)"
          opacity="0.9"
        />

        {/* Middle Ring - Electric Blue */}
        <ellipse
          cx="300"
          cy="75"
          rx="200"
          ry="50"
          stroke="#38BDF8"
          strokeWidth="3"
          strokeDasharray="340 50"
          filter="url(#ringGlowCyan)"
          opacity="0.85"
        />

        {/* Inner Ring - Deep Violet Accent */}
        <ellipse
          cx="300"
          cy="75"
          rx="150"
          ry="38"
          stroke="#818CF8"
          strokeWidth="2"
          opacity="0.75"
        />

        {/* Ambient Downward Light Pillars */}
        <line x1="120" y1="85" x2="120" y2="250" stroke="rgba(168, 85, 247, 0.15)" strokeWidth="4" />
        <line x1="480" y1="85" x2="480" y2="250" stroke="rgba(56, 189, 248, 0.15)" strokeWidth="4" />
      </svg>
    </div>
  );
}

