import React from 'react';

/**
 * HologramCrest
 * Floating Web3 geometric holographic cube matching the reference image.
 * Features glowing purple/cyan neon wireframe with subtle pulsing animation.
 */
export default function HologramCrest() {
  return (
    <div
      className="web3-hologram-wrapper"
      style={{
        position: 'relative',
        width: '160px',
        height: '160px',
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        filter: 'drop-shadow(0 0 20px rgba(168, 85, 247, 0.6)) drop-shadow(0 0 35px rgba(56, 189, 248, 0.4))',
      }}
    >
      <svg
        width="160"
        height="160"
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          animation: 'hologramFloat 5s ease-in-out infinite',
        }}
      >
        <defs>
          <linearGradient id="holoPurpleCyan" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#818CF8" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#C084FC" stopOpacity="0.95" />
          </linearGradient>

          <linearGradient id="holoFaceGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(56, 189, 248, 0.12)" />
            <stop offset="100%" stopColor="rgba(192, 132, 252, 0.08)" />
          </linearGradient>

          <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* 3D Isometric Cube Facets */}
        <polygon
          points="100,20 170,60 100,100 30,60"
          fill="url(#holoFaceGrad)"
          stroke="url(#holoPurpleCyan)"
          strokeWidth="1.5"
          filter="url(#neonGlow)"
        />

        <polygon
          points="30,60 100,100 100,180 30,140"
          fill="url(#holoFaceGrad)"
          stroke="url(#holoPurpleCyan)"
          strokeWidth="1.5"
          filter="url(#neonGlow)"
        />

        <polygon
          points="170,60 100,100 100,180 170,140"
          fill="url(#holoFaceGrad)"
          stroke="url(#holoPurpleCyan)"
          strokeWidth="1.5"
          filter="url(#neonGlow)"
        />

        {/* Interior Wireframe Axes */}
        <line
          x1="100"
          y1="20"
          x2="100"
          y2="100"
          stroke="rgba(56, 189, 248, 0.6)"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />

        {/* Vehicle Wireframe Silhouette Inside the Hologram */}
        <g transform="translate(64, 86) scale(0.7)" stroke="url(#holoPurpleCyan)" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" filter="url(#neonGlow)">
          <path d="M5 24 C10 24 16 23 22 18 L32 8 C35 5 40 4 48 4 L64 4 C72 4 78 7 82 12 L88 18 C94 21 98 24 100 24 L102 24 C104 24 106 26 106 28 L106 32 C106 34 104 36 102 36 L98 36" />
          <circle cx="28" cy="36" r="8" stroke="url(#holoPurpleCyan)" strokeWidth="2" />
          <circle cx="82" cy="36" r="8" stroke="url(#holoPurpleCyan)" strokeWidth="2" />
          <path d="M36 36 L74 36" />
          <path d="M4 36 L20 36" />
          <path d="M38 10 L62 10 C68 10 72 12 74 16 L76 18 L36 18 Z" fill="rgba(56, 189, 248, 0.2)" />
        </g>

        {/* Corner glowing vertices */}
        <circle cx="100" cy="20" r="3.5" fill="#38BDF8" filter="url(#neonGlow)" />
        <circle cx="170" cy="60" r="3.5" fill="#C084FC" filter="url(#neonGlow)" />
        <circle cx="30" cy="60" r="3.5" fill="#38BDF8" filter="url(#neonGlow)" />
        <circle cx="100" cy="180" r="3.5" fill="#C084FC" filter="url(#neonGlow)" />
      </svg>
    </div>
  );
}

