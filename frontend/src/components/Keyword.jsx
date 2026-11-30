import React, { useRef, useEffect, useState } from 'react';

/**
 * Keyword Component
 * Highlights key technical terms with champagne gold text and a thin
 * gold underline that draws from left to right (scaleX 0 to 1, 700ms)
 * when scrolled into the viewport.
 */
export default function Keyword({ children, className = '' }) {
  const ref = useRef(null);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    // If reduced motion is requested, activate immediately
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setIsActive(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsActive(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <span
      ref={ref}
      className={`kw-highlight ${isActive ? 'active' : ''} ${className}`}
      style={{
        position: 'relative',
        display: 'inline-block',
        color: 'var(--accent-gold, #E0A92B)',
        fontWeight: 500,
        textShadow: '0 0 14px rgba(224, 169, 43, 0.25)',
      }}
    >
      {children}
      <span
        className="kw-underline"
        style={{
          position: 'absolute',
          left: 0,
          bottom: '-1px',
          width: '100%',
          height: '1.5px',
          background: 'linear-gradient(90deg, var(--accent-gold, #E0A92B), rgba(224, 169, 43, 0.35))',
          boxShadow: '0 0 8px rgba(224, 169, 43, 0.5)',
          transform: isActive ? 'scaleX(1)' : 'scaleX(0)',
          transformOrigin: 'left center',
          transition: 'transform 0.7s cubic-bezier(0.16, 1, 0.3, 1)',
          pointerEvents: 'none',
        }}
      />
    </span>
  );
}

