import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export default function PageTransition({ children, className = '' }) {
  const shouldReduceMotion = useReducedMotion();

  const variants = {
    initial: shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.38, ease: [0.16, 1, 0.3, 1] } },
    exit: shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, transition: { duration: 0.2 } },
  };

  return (
    <motion.div
      initial="initial"
      animate="animate"
      exit="exit"
      variants={variants}
      className={className}
      style={{ width: '100%', flex: 1, display: 'flex', flexDirection: 'column', position: 'relative' }}
    >
      {/* Top Gold Wipe Hairline */}
      {!shouldReduceMotion && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            height: '2px',
            background: 'linear-gradient(90deg, transparent, var(--gold), transparent)',
            boxShadow: '0 0 10px var(--gold)',
            zIndex: 10000,
            animation: 'drawLine 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards',
          }}
        />
      )}
      {children}
    </motion.div>
  );
}
