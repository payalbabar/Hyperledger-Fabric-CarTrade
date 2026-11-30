import React from 'react';

/**
 * CarSilhouette Component
 * High-elegance SVG vector illustration of a modern luxury coupe/sedan.
 * Serves as an unbreakable visual asset so vehicle cards never have broken images.
 */
export default function CarSilhouette({ className = '', height = 140, light = false }) {
  const strokeColor = light ? '#C9A961' : '#B8964A';
  const fillColor = light ? 'rgba(201, 169, 97, 0.08)' : 'rgba(11, 18, 32, 0.04)';
  const wheelColor = light ? '#E2E8F0' : '#1E293B';
  const rimColor = '#C9A961';

  return (
    <div
      className={className}
      style={{
        width: '100%',
        height: height,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: fillColor,
        borderRadius: '12px',
        overflow: 'hidden',
        position: 'relative',
      }}
      role="img"
      aria-label="Vehicle silhouette illustration"
    >
      <svg
        width="90%"
        height="85%"
        viewBox="0 0 500 180"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.06))' }}
      >
        {/* Ground subtle glow line with ambient reflection */}
        <line x1="20" y1="165" x2="480" y2="165" stroke={strokeColor} strokeWidth="1.5" strokeOpacity="0.45" />
        <ellipse cx="250" cy="166" rx="190" ry="6" fill="url(#groundGlow)" />

        {/* Aerodynamic Body Contour */}
        <path
          d="M 60 145 
             L 70 120 
             Q 90 115 130 115 
             L 175 75 
             Q 220 50 310 50 
             L 375 70 
             Q 420 85 440 120 
             L 450 145 
             Q 445 152 435 152 
             L 400 152 
             A 35 35 0 0 0 330 152 
             L 190 152 
             A 35 35 0 0 0 120 152 
             L 75 152 
             Q 62 152 60 145 Z"
          fill="url(#bodyGrad)"
          stroke={strokeColor}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Roofline Specular Highlight */}
        <path
          d="M 175 76 Q 220 51 310 51 L 374 71"
          fill="none"
          stroke="#FFE7A3"
          strokeWidth="1.5"
          strokeOpacity="0.75"
        />

        {/* Cabin Glass Area */}
        <path
          d="M 185 78 
             Q 225 58 305 58 
             L 365 74 
             Q 385 88 395 110 
             L 165 110 
             Z"
          fill="url(#glassGrad)"
          stroke={strokeColor}
          strokeWidth="1.5"
        />

        {/* Pillar divider */}
        <line x1="285" y1="58" x2="280" y2="110" stroke={strokeColor} strokeWidth="2" strokeOpacity="0.7" />

        {/* Headlight beam & Laser Projector */}
        <polygon points="438,124 495,120 485,148 440,140" fill="url(#headlightBeam)" opacity="0.65" />
        <circle cx="440" cy="130" r="3" fill="#FFF9C4" filter="drop-shadow(0 0 4px #FDE047)" />

        {/* Taillight glow ribbon */}
        <polygon points="62,125 70,132 60,138" fill="#EF4444" opacity="0.8" />
        <line x1="58" y1="130" x2="68" y2="130" stroke="#FF4D4D" strokeWidth="2" strokeLinecap="round" />

        {/* Front Wheel */}
        <circle cx="365" cy="150" r="30" fill={wheelColor} stroke={rimColor} strokeWidth="3" />
        <circle cx="365" cy="150" r="14" fill="#0B1220" stroke={rimColor} strokeWidth="2" />
        {/* Front Rim Spokes */}
        <line x1="365" y1="124" x2="365" y2="176" stroke={rimColor} strokeWidth="2" opacity="0.8" />
        <line x1="339" y1="150" x2="391" y2="150" stroke={rimColor} strokeWidth="2" opacity="0.8" />

        {/* Rear Wheel */}
        <circle cx="155" cy="150" r="30" fill={wheelColor} stroke={rimColor} strokeWidth="3" />
        <circle cx="155" cy="150" r="14" fill="#0B1220" stroke={rimColor} strokeWidth="2" />
        {/* Rear Rim Spokes */}
        <line x1="155" y1="124" x2="155" y2="176" stroke={rimColor} strokeWidth="2" opacity="0.8" />
        <line x1="129" y1="150" x2="181" y2="150" stroke={rimColor} strokeWidth="2" opacity="0.8" />

        {/* Gradients */}
        <defs>
          <linearGradient id="bodyGrad" x1="60" y1="50" x2="450" y2="160" gradientUnits="userSpaceOnUse">
            <stop stopColor={light ? '#1A2333' : '#FFFFFF'} />
            <stop offset="0.6" stopColor={light ? '#0F1624' : '#F8FAFC'} />
            <stop offset="1" stopColor={light ? '#080D17' : '#E2E8F0'} />
          </linearGradient>
          <linearGradient id="glassGrad" x1="185" y1="58" x2="395" y2="110" gradientUnits="userSpaceOnUse">
            <stop stopColor={light ? '#2A364F' : '#E2E8F0'} stopOpacity="0.8" />
            <stop offset="1" stopColor={light ? '#0B1220' : '#CBD5E1'} stopOpacity="0.95" />
          </linearGradient>
          <radialGradient id="groundGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#C9A961" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#C9A961" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="headlightBeam" x1="438" y1="130" x2="495" y2="135" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#FEF08A" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

