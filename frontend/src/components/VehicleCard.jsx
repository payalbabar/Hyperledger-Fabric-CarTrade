import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, UserCheck, Tag, ArrowRight, Layers } from 'lucide-react';
import CarSilhouette from './CarSilhouette';

/**
 * VehicleCard Component
 * Displays authentic blockchain data directly from Hyperledger Fabric ledger:
 * vehicleId, make, model, owner
 */
export default function VehicleCard({ vehicle, isFeatured = false }) {
  const cardRef = useRef(null);

  if (!vehicle) return null;

  const { vehicleId, make, model, owner, status, purchasePrice } = vehicle;

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    cardRef.current.style.setProperty('--mx', `${x}px`);
    cardRef.current.style.setProperty('--my', `${y}px`);
  };

  return (
    <article
      ref={cardRef}
      onMouseMove={handleMouseMove}
      className="spotlight-card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: '100%',
        padding: '24px',
        backgroundColor: 'var(--charcoal)',
        border: '1px solid rgba(201, 169, 110, 0.28)',
      }}
    >
      <div>
        {/* Card Header: Vehicle ID and Verification Badge */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                fontFamily: 'monospace',
                fontSize: '0.88rem',
                fontWeight: 700,
                color: 'var(--gold)',
                backgroundColor: 'rgba(201, 169, 110, 0.15)',
                padding: '4px 10px',
                borderRadius: '6px',
                border: '1px solid rgba(201, 169, 110, 0.3)',
              }}
            >
              {vehicleId}
            </span>
            {isFeatured && (
              <span className="badge-gold" style={{ fontSize: '0.72rem' }}>
                Featured Asset
              </span>
            )}
            {status === 'SOLD' && (
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                backgroundColor: 'rgba(239, 68, 68, 0.15)',
                color: '#F87171',
                border: '1px solid rgba(239, 68, 68, 0.4)',
                padding: '2px 8px',
                borderRadius: '999px',
                fontSize: '0.68rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
              }}>
                SOLD
              </span>
            )}
          </div>

          <span className="badge-verified" title="Ledger record read via Fabric Gateway">
            <span className="pulse-dot-teal" />
            <ShieldCheck size={13} />
            <span>Fabric Verified</span>
          </span>
        </div>

        {/* Visual Illustration */}
        <div style={{ marginBottom: '20px' }}>
          <CarSilhouette height={130} light={true} />
        </div>

        {/* Vehicle Title: Make & Model */}
        <div style={{ marginBottom: '16px' }}>
          <span className="eyebrow" style={{ fontSize: '0.7rem', marginBottom: '4px' }}>
            {make}
          </span>
          <h3
            style={{
              fontSize: '1.45rem',
              color: '#FFFFFF',
              fontFamily: 'var(--font-serif)',
              margin: '2px 0 0',
            }}
          >
            {make} {model}
          </h3>
        </div>

        {/* Honest On-Chain Attributes */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr',
            gap: '10px',
            padding: '14px',
            backgroundColor: 'rgba(8, 10, 13, 0.7)',
            borderRadius: '10px',
            border: '1px solid rgba(201, 169, 110, 0.2)',
            marginBottom: '20px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.86rem' }}>
            <span style={{ color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Tag size={14} color="var(--gold)" /> Manufacturer:
            </span>
            <strong style={{ color: '#FFFFFF' }}>{make}</strong>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.86rem' }}>
            <span style={{ color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Layers size={14} color="var(--gold)" /> Model:
            </span>
            <strong style={{ color: '#FFFFFF' }}>{model}</strong>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.86rem' }}>
            <span style={{ color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <UserCheck size={14} color="var(--fabric-teal)" /> Registered Owner:
            </span>
            <strong style={{ color: 'var(--fabric-teal)' }}>{owner}</strong>
          </div>

          {/* Status row — only shown if present */}
          {status && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.86rem' }}>
              <span style={{ color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ShieldCheck size={14} color="var(--gold)" /> Status:
              </span>
              <strong style={{
                color: status === 'SOLD' ? '#F87171' : '#2DD4BF',
                fontSize: '0.82rem',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
              }}>{status}</strong>
            </div>
          )}

          {/* Purchase price row — only shown when SOLD */}
          {status === 'SOLD' && purchasePrice && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.86rem' }}>
              <span style={{ color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Tag size={14} color="var(--gold)" /> Sale Price:
              </span>
              <strong style={{ color: '#FFFFFF', fontFamily: 'var(--font-mono)' }}>
                ₹{Number(purchasePrice).toLocaleString()}
              </strong>
            </div>
          )}
        </div>
      </div>

      {/* Card Footer: Data Provenance & Action Link */}
      <div>
        <div
          style={{
            fontSize: '0.74rem',
            color: 'var(--muted)',
            marginBottom: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--fabric-teal)' }} />
          <span>Hyperledger Fabric • mychannel • ReadVehicle</span>
        </div>

        <Link
          to={`/vehicles/${encodeURIComponent(vehicleId)}`}
          className="btn-cinema-ghost"
          style={{ width: '100%', display: 'flex', justifyContent: 'space-between', padding: '10px 16px' }}
        >
          <span>View Provenance Record</span>
          <ArrowRight size={16} />
        </Link>
      </div>
    </article>
  );
}
