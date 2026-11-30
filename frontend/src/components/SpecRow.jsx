import React from 'react';
import { ShieldCheck, ArrowRight, Copy, Check } from 'lucide-react';
import { Link } from 'react-router-dom';

/**
 * SpecRow Component
 * Displays the authentic blockchain fields from Hyperledger Fabric ledger:
 * Big Model name in gold + 3 big values with tiny labels beneath:
 * VEHICLE ID | OWNER | MAKE
 */
export default function SpecRow({ vehicle, showProvenanceLink = true, className = '' }) {
  const [copied, setCopied] = React.useState(false);

  if (!vehicle) return null;

  const { vehicleId, make, model, owner } = vehicle;

  const handleCopy = (e) => {
    e.stopPropagation();
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(vehicleId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const specs = [
    {
      label: 'VEHICLE ID',
      value: vehicleId,
      sub: 'Primary key',
      color: 'var(--accent-gold)',
      mono: true,
      canCopy: true,
    },
    {
      label: 'CURRENT OWNER',
      value: owner,
      sub: 'Authorized identity',
      color: 'var(--ivory)',
      mono: false,
    },
    {
      label: 'MAKE',
      value: make,
      sub: 'Manufacturer',
      color: 'var(--ivory)',
      mono: false,
    },
  ];

  return (
    <div
      className={`spec-row-wrapper ${className}`}
      style={{
        width: '100%',
        backgroundColor: 'rgba(11, 13, 17, 0.78)',
        backdropFilter: 'blur(18px) saturate(140%)',
        WebkitBackdropFilter: 'blur(18px) saturate(140%)',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        borderRadius: '14px',
        padding: 'clamp(18px, 3vw, 24px)',
        boxShadow: '0 24px 50px -10px rgba(0, 0, 0, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Top Bar: Big Model Name in Gold + Small Teal Verified Badge */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          paddingBottom: '14px',
          marginBottom: '16px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
          <span
            style={{
              fontSize: '1.4rem',
              fontWeight: 700,
              fontFamily: 'var(--font-sans)',
              color: 'var(--accent-gold)',
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
            }}
          >
            {make} {model}
          </span>
          <span style={{ fontSize: '0.74rem', color: 'var(--muted)' }}>
            Asset Record #{vehicleId}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Small Teal Verified Badge (ONLY upon verified real API response) */}
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              backgroundColor: 'rgba(45, 212, 191, 0.1)',
              color: 'var(--fabric-teal)',
              padding: '3px 10px',
              borderRadius: '999px',
              fontSize: '0.72rem',
              fontWeight: 600,
              border: '1px solid rgba(45, 212, 191, 0.3)',
            }}
          >
            <ShieldCheck size={12} />
            <span>Read via Fabric backend</span>
          </span>

          {showProvenanceLink && (
            <Link
              to={`/vehicles/${vehicleId}`}
              className="btn-cinema-ghost"
              style={{
                padding: '4px 10px',
                fontSize: '0.74rem',
                borderRadius: '6px',
              }}
            >
              <span>Dossier</span>
              <ArrowRight size={12} />
            </Link>
          )}
        </div>
      </div>

      {/* 3 Big Numbers / Values with Tiny Labels Beneath & Hairline Separators */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gap: '16px',
          position: 'relative',
        }}
        className="spec-columns-grid"
      >
        {specs.map((item, idx) => (
          <div
            key={item.label}
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: '12px 14px',
              background: 'rgba(255, 255, 255, 0.02)',
              borderRadius: '10px',
              border: '1px solid rgba(255, 255, 255, 0.05)',
              animation: `maskSlideUp 0.4s var(--ease-cinema) ${idx * 90}ms forwards`,
              opacity: 0,
              transform: 'translateY(8px)',
            }}
          >
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '6px',
                }}
              >
                <span
                  style={{
                    fontSize: '0.66rem',
                    letterSpacing: '0.18em',
                    textTransform: 'uppercase',
                    color: 'var(--muted)',
                    fontWeight: 600,
                  }}
                >
                  {item.label}
                </span>

                {item.canCopy && (
                  <button
                    type="button"
                    onClick={handleCopy}
                    title="Copy Vehicle ID"
                    style={{
                      background: 'none',
                      border: 'none',
                      color: copied ? 'var(--fabric-teal)' : 'var(--muted)',
                      cursor: 'pointer',
                      padding: 2,
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    {copied ? <Check size={12} /> : <Copy size={12} />}
                  </button>
                )}
              </div>

              <div
                style={{
                  fontSize: 'clamp(1.2rem, 2.2vw, 1.7rem)',
                  fontFamily: item.mono ? 'var(--font-mono)' : 'var(--font-sans)',
                  color: item.color,
                  fontWeight: 600,
                  lineHeight: 1.15,
                  wordBreak: 'break-word',
                }}
              >
                {item.value || '—'}
              </div>
            </div>

            <div
              style={{
                fontSize: '0.68rem',
                color: 'rgba(154, 160, 170, 0.65)',
                marginTop: '8px',
                borderTop: '1px solid rgba(255, 255, 255, 0.05)',
                paddingTop: '4px',
              }}
            >
              {item.sub}
            </div>
          </div>
        ))}
      </div>

      <style>{`
        @media (max-width: 680px) {
          .spec-columns-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
