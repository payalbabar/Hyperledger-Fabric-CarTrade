import React from 'react';

export default function SkeletonCard({ dark = true }) {
  const shimmerClass = dark ? 'skeleton skeleton-dark' : 'skeleton';

  return (
    <div
      className={dark ? 'luxury-card luxury-card-dark' : 'luxury-card'}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        minHeight: '340px',
      }}
      aria-busy="true"
      aria-label="Loading vehicle record"
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className={shimmerClass} style={{ width: '80px', height: '24px' }} />
        <div className={shimmerClass} style={{ width: '100px', height: '24px' }} />
      </div>

      <div className={shimmerClass} style={{ width: '100%', height: '130px', borderRadius: '12px' }} />

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div className={shimmerClass} style={{ width: '35%', height: '14px' }} />
        <div className={shimmerClass} style={{ width: '65%', height: '26px' }} />
      </div>

      <div className={shimmerClass} style={{ width: '100%', height: '70px', borderRadius: '8px' }} />

      <div className={shimmerClass} style={{ width: '100%', height: '42px', borderRadius: '8px', marginTop: 'auto' }} />
    </div>
  );
}

