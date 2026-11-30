import React from 'react';

// Auto-detect user-provided high-res car photo if present in src/assets/hero/
const heroImages = import.meta.glob('/src/assets/hero/*.{jpg,jpeg,png,webp,avif}', {
  eager: true,
  import: 'default',
});
const uploadedHeroPhoto = Object.values(heroImages)[0] || null;

/**
 * HeroCar Component
 * High-end cinematic generic sports coupe stage with rear 3/4 & profile muscular styling.
 * Supports:
 * - Drop-in custom photo with dark vignettes and slow cinematic scale
 * - Photographic-quality SVG coupe with metallic graphite body, cool rim light, warm tail streaks, and wet floor reflection at 14% opacity
 * - Dynamic lighting mood adaptation (cool, warm, neutral)
 */
export default function HeroCar({ mood = 'cool', className = '', style = {} }) {
  const rimStroke = mood === 'warm' 
    ? 'rgba(224, 169, 43, 0.75)' 
    : mood === 'neutral' 
    ? 'rgba(255, 255, 255, 0.65)' 
    : 'rgba(120, 190, 230, 0.75)';

  const rimGlow = mood === 'warm'
    ? 'rgba(224, 169, 43, 0.25)'
    : mood === 'neutral'
    ? 'rgba(255, 255, 255, 0.15)'
    : 'rgba(120, 190, 230, 0.28)';

  return (
    <div
      className={`hero-car-wrapper ${className}`}
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: '920px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        animation: 'floatCar 18s ease-in-out infinite',
        ...style,
      }}
      role="img"
      aria-label="Cinematic sports coupe presentation"
    >
      {/* Floor Amber / Cool Ambient Lighting Pool */}
      <div
        style={{
          position: 'absolute',
          bottom: '14%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '92%',
          height: '80px',
          background: `radial-gradient(ellipse 65% 50% at 50% 50%, ${rimGlow} 0%, rgba(0, 0, 0, 0) 75%)`,
          filter: 'blur(22px)',
          pointerEvents: 'none',
        }}
      />

      {/* Main Vehicle: User Photo OR Bespoke Photorealistic SVG Coupe */}
      {uploadedHeroPhoto ? (
        <div
          style={{
            position: 'relative',
            width: '100%',
            overflow: 'hidden',
            borderRadius: '16px',
            zIndex: 2,
          }}
        >
          <img
            src={uploadedHeroPhoto}
            alt="Hero Sports Car"
            style={{
              width: '100%',
              height: 'auto',
              display: 'block',
              animation: 'slowScale 8s cubic-bezier(0.16, 1, 0.3, 1) forwards',
              maskImage: 'radial-gradient(ellipse 90% 85% at 50% 50%, black 60%, transparent 100%)',
              WebkitMaskImage: 'radial-gradient(ellipse 90% 85% at 50% 50%, black 60%, transparent 100%)',
            }}
          />
          <style>{`
            @keyframes slowScale {
              from { transform: scale(1.08); }
              to { transform: scale(1.0); }
            }
          `}</style>
        </div>
      ) : (
        <div style={{ position: 'relative', width: '100%', zIndex: 2 }}>
          <svg
            viewBox="0 0 920 290"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{ width: '100%', height: 'auto', display: 'block' }}
          >
            <defs>
              {/* Deep Obsidian Metallic Shell Gradient */}
              <linearGradient id="bodyMetallic" x1="100" y1="60" x2="840" y2="240" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#252D3B" />
                <stop offset="28%" stopColor="#141923" />
                <stop offset="68%" stopColor="#0B0E14" />
                <stop offset="100%" stopColor="#040608" />
              </linearGradient>

              {/* Shoulder Highlight Surface Sheen */}
              <linearGradient id="shoulderSheen" x1="240" y1="120" x2="720" y2="170" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#3E4C62" stopOpacity="0.8" />
                <stop offset="50%" stopColor="#1C2430" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#0A0D12" stopOpacity="0.1" />
              </linearGradient>

              {/* Tinted Flush Aerodynamic Glasshouse */}
              <linearGradient id="cabinGlass" x1="330" y1="75" x2="620" y2="155" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#37485E" stopOpacity="0.92" />
                <stop offset="55%" stopColor="#16202C" stopOpacity="0.96" />
                <stop offset="100%" stopColor="#06090D" stopOpacity="0.98" />
              </linearGradient>

              {/* Tail-light Streak Glow */}
              <linearGradient id="tailStreak" x1="110" y1="172" x2="30" y2="172" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FF3333" stopOpacity="0.9" />
                <stop offset="40%" stopColor="#FF7733" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#FF3333" stopOpacity="0" />
              </linearGradient>

              {/* Laser DRL Beam Throw */}
              <linearGradient id="drlBeam" x1="770" y1="190" x2="920" y2="200" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                <stop offset="35%" stopColor="#FDE047" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#E0A92B" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Rear Warm Tail-Light Streak Trail (Drifting left) */}
            <path
              d="M 115 174 L 20 174"
              stroke="url(#tailStreak)"
              strokeWidth="5"
              strokeLinecap="round"
              opacity="0.85"
            />
            <path
              d="M 120 178 L 45 178"
              stroke="url(#tailStreak)"
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity="0.6"
            />

            {/* Laser DRL Forward Beam Cone */}
            <polygon
              points="772,190 920,158 910,226 778,206"
              fill="url(#drlBeam)"
              className="drl-pulse"
            />

            {/* Main Muscular Sports Coupe Body Shell */}
            <path
              d="M 112 210
                 L 128 165
                 Q 170 156 235 156
                 L 325 98
                 Q 415 56 580 56
                 L 700 92
                 Q 778 118 815 172
                 L 832 210
                 Q 822 222 800 222
                 L 750 222
                 A 55 55 0 0 0 640 222
                 L 350 222
                 A 55 55 0 0 0 240 222
                 L 140 222
                 Q 116 222 112 210 Z"
              fill="url(#bodyMetallic)"
              stroke={rimStroke}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />

            {/* Muscular Shoulder Contour Underlay */}
            <path
              d="M 235 156 Q 440 150 812 174"
              fill="none"
              stroke="url(#shoulderSheen)"
              strokeWidth="8"
            />
            <path
              d="M 235 156 Q 440 150 812 174"
              fill="none"
              stroke={rimStroke}
              strokeWidth="1.1"
              opacity="0.55"
            />

            {/* Aerodynamic Fastback Canopy Glasshouse */}
            <path
              d="M 345 102
                 Q 425 72 562 72
                 L 675 96
                 Q 710 124 726 154
                 L 300 154
                 Z"
              fill="url(#cabinGlass)"
              stroke={rimStroke}
              strokeWidth="1.4"
            />

            {/* Flush Glass B-Pillar */}
            <line x1="520" y1="72" x2="510" y2="154" stroke={rimStroke} strokeWidth="2" strokeOpacity="0.6" />

            {/* Precision Roofline Rim-Light Sweep (Animated Specular Runner) */}
            <path
              d="M 325 98 Q 415 56 580 56 L 700 92"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
              className="specular-runner"
              strokeDasharray="95 400"
            />

            {/* Front Headlamp Projector & LED Accent */}
            <circle cx="810" cy="186" r="4.5" fill="#FFFFFF" className="drl-pulse" />
            <path d="M 800 180 Q 822 184 812 196" stroke="#FFE7A3" strokeWidth="2.6" strokeLinecap="round" />

            {/* Rear Precision Red Taillight Ribbon */}
            <line x1="112" y1="174" x2="132" y2="174" stroke="#FF3333" strokeWidth="4" strokeLinecap="round" />
            <line x1="114" y1="178" x2="128" y2="178" stroke="#FF6644" strokeWidth="2" strokeLinecap="round" />

            {/* Front Wheel: Multi-Spoke Dark Alloy Assembly */}
            <g transform="translate(695, 220)">
              {/* Outer Tyre with Sidewall Depth */}
              <circle cx="0" cy="0" r="48" fill="#070A0E" stroke="#1E2632" strokeWidth="3" />
              <circle cx="0" cy="0" r="43" fill="#0C1017" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
              {/* Rim Lip Accent */}
              <circle cx="0" cy="0" r="39" fill="#040609" stroke={rimStroke} strokeWidth="1.5" />
              {/* Inner Brake Rotor Disc */}
              <circle cx="0" cy="0" r="22" fill="#13171F" stroke="#2B3444" strokeWidth="1" />
              {/* 5-Pair Turbine Spokes */}
              <line x1="0" y1="0" x2="0" y2="-37" stroke={rimStroke} strokeWidth="2.4" strokeLinecap="round" />
              <line x1="0" y1="0" x2="35" y2="-12" stroke={rimStroke} strokeWidth="2.4" strokeLinecap="round" />
              <line x1="0" y1="0" x2="22" y2="30" stroke={rimStroke} strokeWidth="2.4" strokeLinecap="round" />
              <line x1="0" y1="0" x2="-22" y2="30" stroke={rimStroke} strokeWidth="2.4" strokeLinecap="round" />
              <line x1="0" y1="0" x2="-35" y2="-12" stroke={rimStroke} strokeWidth="2.4" strokeLinecap="round" />
              {/* Center Hub */}
              <circle cx="0" cy="0" r="6" fill="var(--accent-gold)" />
            </g>

            {/* Rear Wheel: Multi-Spoke Dark Alloy Assembly */}
            <g transform="translate(295, 220)">
              {/* Outer Tyre with Sidewall Depth */}
              <circle cx="0" cy="0" r="48" fill="#070A0E" stroke="#1E2632" strokeWidth="3" />
              <circle cx="0" cy="0" r="43" fill="#0C1017" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
              {/* Rim Lip Accent */}
              <circle cx="0" cy="0" r="39" fill="#040609" stroke={rimStroke} strokeWidth="1.5" />
              {/* Inner Brake Rotor Disc */}
              <circle cx="0" cy="0" r="22" fill="#13171F" stroke="#2B3444" strokeWidth="1" />
              {/* 5-Pair Turbine Spokes */}
              <line x1="0" y1="0" x2="0" y2="-37" stroke={rimStroke} strokeWidth="2.4" strokeLinecap="round" />
              <line x1="0" y1="0" x2="35" y2="-12" stroke={rimStroke} strokeWidth="2.4" strokeLinecap="round" />
              <line x1="0" y1="0" x2="22" y2="30" stroke={rimStroke} strokeWidth="2.4" strokeLinecap="round" />
              <line x1="0" y1="0" x2="-22" y2="30" stroke={rimStroke} strokeWidth="2.4" strokeLinecap="round" />
              <line x1="0" y1="0" x2="-35" y2="-12" stroke={rimStroke} strokeWidth="2.4" strokeLinecap="round" />
              {/* Center Hub */}
              <circle cx="0" cy="0" r="6" fill="var(--accent-gold)" />
            </g>
          </svg>
        </div>
      )}

      {/* Flipped Masked Floor Reflection at 14% Opacity */}
      <div
        style={{
          width: '100%',
          marginTop: '-8px',
          transform: 'scaleY(-1)',
          opacity: 0.14,
          filter: 'blur(3.5px)',
          maskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 60%)',
          WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 60%)',
          pointerEvents: 'none',
        }}
      >
        <svg
          viewBox="0 0 920 290"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ width: '100%', height: 'auto', display: 'block' }}
        >
          <path
            d="M 112 210 L 128 165 Q 170 156 235 156 L 325 98 Q 415 56 580 56 L 700 92 Q 778 118 815 172 L 832 210 Q 822 222 800 222 L 750 222 A 55 55 0 0 0 640 222 L 350 222 A 55 55 0 0 0 240 222 L 140 222 Q 116 222 112 210 Z"
            fill="#141923"
            stroke={rimStroke}
            strokeWidth="1.8"
          />
          <circle cx="695" cy="220" r="48" fill="#070A0E" stroke={rimStroke} strokeWidth="2" />
          <circle cx="295" cy="220" r="48" fill="#070A0E" stroke={rimStroke} strokeWidth="2" />
        </svg>
      </div>
    </div>
  );
}
