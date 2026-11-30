import React from 'react';

/**
 * MarqueeStrip Component
 * Slow, elegant horizontal ticker of verified on-chain architectural facts only.
 * Pauses on hover and under prefers-reduced-motion.
 */
export default function MarqueeStrip() {
  const facts = [
    'Hyperledger Fabric v2.5.16 LTS',
    'Channel: mychannel',
    'Smart Contract: vehicle (Go/Node)',
    'Direct Key Evaluation: ReadVehicle',
    'Consensus: Raft Crash Fault Tolerant',
    'DealerBuyerPrivateCollection (PDC)',
    'Org1MSP & Org2MSP: Authorized Read/Write',
    'Org3MSP: Tested & Denied Cryptographically',
  ];

  return (
    <div
      className="marquee-container"
      style={{
        width: '100%',
        overflow: 'hidden',
        borderTop: '1px solid rgba(201, 169, 97, 0.22)',
        borderBottom: '1px solid rgba(201, 169, 97, 0.22)',
        background: 'rgba(5, 7, 11, 0.95)',
        padding: '12px 0',
        position: 'relative',
        zIndex: 5,
      }}
      aria-label="Verified Fabric network architecture ticker"
    >
      <div className="marquee-track">
        {/* Doubled for seamless infinite scroll */}
        {[...facts, ...facts].map((item, idx) => (
          <div
            key={idx}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '14px',
              padding: '0 28px',
              fontSize: '0.8rem',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: '#94A3B8',
              whiteSpace: 'nowrap',
            }}
          >
            <span style={{ width: '4px', height: '4px', borderRadius: '50%', backgroundColor: 'var(--gold-primary)' }} />
            <span>{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

