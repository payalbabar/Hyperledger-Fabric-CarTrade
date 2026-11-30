import React from 'react';
import useReveal from '../hooks/useReveal';

/**
 * Reveal Component
 * Cinematic scroll-triggered reveal wrapper.
 * Variants: 'fade-up' | 'fade-in' | 'mask-line' | 'scale-in' | 'slide-left' | 'slide-right'
 */
export default function Reveal({
  children,
  variant = 'fade-up',
  delay = 0,
  duration = 750,
  staggerIndex = 0,
  className = '',
  style = {},
  as: Component = 'div',
  threshold = 0.15,
}) {
  const [ref, isRevealed] = useReveal({ threshold });

  const totalDelay = delay + staggerIndex * 100;

  // Compute inline styles based on variant and revealed state
  const getVariantStyles = () => {
    const baseTransition = `opacity ${duration}ms cubic-bezier(0.16, 1, 0.3, 1) ${totalDelay}ms, transform ${duration}ms cubic-bezier(0.16, 1, 0.3, 1) ${totalDelay}ms, filter ${duration}ms cubic-bezier(0.16, 1, 0.3, 1) ${totalDelay}ms`;

    switch (variant) {
      case 'fade-up':
        return {
          opacity: isRevealed ? 1 : 0,
          transform: isRevealed ? 'translateY(0)' : 'translateY(36px)',
          filter: isRevealed ? 'blur(0px)' : 'blur(4px)',
          transition: baseTransition,
        };
      case 'fade-in':
        return {
          opacity: isRevealed ? 1 : 0,
          transition: `opacity ${duration}ms cubic-bezier(0.16, 1, 0.3, 1) ${totalDelay}ms`,
        };
      case 'scale-in':
        return {
          opacity: isRevealed ? 1 : 0,
          transform: isRevealed ? 'scale(1)' : 'scale(0.94)',
          transition: baseTransition,
        };
      case 'slide-left':
        return {
          opacity: isRevealed ? 1 : 0,
          transform: isRevealed ? 'translateX(0)' : 'translateX(-40px)',
          transition: baseTransition,
        };
      case 'slide-right':
        return {
          opacity: isRevealed ? 1 : 0,
          transform: isRevealed ? 'translateX(0)' : 'translateX(40px)',
          transition: baseTransition,
        };
      case 'mask-line':
        return {
          overflow: 'hidden',
          display: 'block',
        };
      default:
        return {
          opacity: isRevealed ? 1 : 0,
          transform: isRevealed ? 'translateY(0)' : 'translateY(30px)',
          transition: baseTransition,
        };
    }
  };

  if (variant === 'mask-line') {
    return (
      <Component ref={ref} className={className} style={{ ...getVariantStyles(), ...style }}>
        <div
          style={{
            transform: isRevealed ? 'translateY(0)' : 'translateY(115%)',
            transition: `transform ${duration}ms cubic-bezier(0.16, 1, 0.3, 1) ${totalDelay}ms`,
            willChange: 'transform',
          }}
        >
          {children}
        </div>
      </Component>
    );
  }

  return (
    <Component
      ref={ref}
      className={className}
      style={{
        ...getVariantStyles(),
        willChange: isRevealed ? 'auto' : 'opacity, transform',
        ...style,
      }}
    >
      {children}
    </Component>
  );
}

