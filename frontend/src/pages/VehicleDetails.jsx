import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, ArrowLeft, Search, HelpCircle } from 'lucide-react';
import PageTransition from '../components/PageTransition';
import Reveal from '../components/Reveal';
import HeroCar from '../components/HeroCar';
import SkeletonCard from '../components/SkeletonCard';
import ErrorState from '../components/ErrorState';
import { fetchVehicleById } from '../services/api';

export default function VehicleDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadVehicle = async () => {
    if (!id) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetchVehicleById(id);
      if (res.success) {
        setVehicle(res.vehicle);
      } else {
        setError(res);
      }
    } catch {
      setError({ success: false, message: 'Node.js Gateway unreachable.' });
    }
    setLoading(false);
  };

  useEffect(() => {
    loadVehicle();
  }, [id]);

  return (
    <PageTransition>
      <div
        style={{
          backgroundColor: '#060709',
          minHeight: '88vh',
          padding: 'clamp(96px, 12vh, 130px) 24px 80px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ maxWidth: '960px', margin: '0 auto', position: 'relative', zIndex: 2 }}>
          {/* Top Bar Navigation */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
            <Link
              to="/explore"
              className="btn-cinema-ghost"
              style={{ padding: '7px 16px', fontSize: '0.82rem' }}
            >
              <ArrowLeft size={14} />
              <span>Back to Explorer</span>
            </Link>

            <button
              type="button"
              onClick={() => navigate('/explore')}
              className="btn-cinema-gold"
              style={{ padding: '7px 16px', fontSize: '0.82rem' }}
            >
              <Search size={13} />
              <span>Search Another</span>
            </button>
          </div>

          {/* Loading */}
          {loading && <SkeletonCard />}

          {/* Error */}
          {!loading && error && (
            <div style={{ maxWidth: '600px', margin: '40px auto' }}>
              <ErrorState error={error} onRetry={loadVehicle} />
            </div>
          )}

          {/* Verified Vehicle Dossier */}
          {!loading && vehicle && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {/* Compact Scene Header with Car */}
              <Reveal variant="scale-in">
                <div
                  className="glass-surface"
                  style={{
                    padding: 'clamp(24px, 4vw, 36px)',
                    borderRadius: '16px',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '16px',
                      marginBottom: '20px',
                    }}
                  >
                    <div>
                      <span className="eyebrow-tracking" style={{ display: 'block', marginBottom: '4px' }}>
                        VERIFIED STATE
                      </span>
                      {/* Large Gold Make + Model Title */}
                      <h1
                        style={{
                          fontSize: 'clamp(2.2rem, 4vw, 3rem)',
                          fontWeight: 700,
                          fontFamily: 'var(--font-sans)',
                          color: 'var(--accent-gold)',
                          margin: 0,
                          letterSpacing: '0.03em',
                          textTransform: 'uppercase',
                        }}
                      >
                        {vehicle.make} {vehicle.model}
                      </h1>
                    </div>

                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        backgroundColor: 'rgba(45, 212, 191, 0.1)',
                        color: 'var(--fabric-teal)',
                        padding: '5px 14px',
                        borderRadius: '999px',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        border: '1px solid rgba(45, 212, 191, 0.35)',
                      }}
                    >
                      <ShieldCheck size={14} />
                      <span>Read via Fabric backend</span>
                    </span>
                  </div>

                  {/* Car Stage Silhouette */}
                  <div style={{ maxWidth: '720px', margin: '0 auto 24px' }}>
                    <HeroCar mood="cool" />
                  </div>

                  {/* 4 Real Fields as Big-Value Columns */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                      gap: '14px',
                      marginBottom: '24px',
                    }}
                  >
                    {[
                      { label: 'VEHICLE ID', value: vehicle.vehicleId, mono: true, color: 'var(--accent-gold)' },
                      { label: 'MANUFACTURER', value: vehicle.make, mono: false, color: 'var(--ivory)' },
                      { label: 'MODEL', value: vehicle.model, mono: false, color: 'var(--ivory)' },
                      { label: 'CURRENT OWNER', value: vehicle.owner, mono: false, color: 'var(--fabric-teal)' },
                      ...(vehicle.status ? [{ label: 'STATUS', value: vehicle.status, mono: true, color: vehicle.status === 'SOLD' ? '#F87171' : '#2DD4BF' }] : []),
                      ...(vehicle.purchasePrice ? [{ label: 'SALE PRICE', value: `₹${Number(vehicle.purchasePrice).toLocaleString()}`, mono: true, color: 'var(--ivory)' }] : []),
                    ].map((col, idx) => (
                      <div
                        key={col.label}
                        style={{
                          padding: '14px',
                          background: 'rgba(255, 255, 255, 0.02)',
                          borderRadius: '10px',
                          border: '1px solid rgba(255, 255, 255, 0.06)',
                          animation: `maskSlideUp 0.4s var(--ease-cinema) ${idx * 70}ms forwards`,
                        }}
                      >
                        <div
                          style={{
                            fontSize: '0.66rem',
                            letterSpacing: '0.18em',
                            textTransform: 'uppercase',
                            color: 'var(--muted)',
                            marginBottom: '6px',
                            fontWeight: 600,
                          }}
                        >
                          {col.label}
                        </div>
                        <div
                          style={{
                            fontSize: 'clamp(1.2rem, 2vw, 1.55rem)',
                            fontWeight: 600,
                            color: col.color,
                            fontFamily: col.mono ? 'var(--font-mono)' : 'var(--font-sans)',
                          }}
                        >
                          {col.value}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* One Honest Line */}
                  <div
                    style={{
                      borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                      paddingTop: '16px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                    }}
                  >
                    <HelpCircle size={16} color="var(--accent-gold)" style={{ flexShrink: 0 }} />
                    <p style={{ fontSize: '0.82rem', color: 'var(--muted)', margin: 0 }}>
                      Read through the Fabric backend. This does not prove off-chain facts.
                    </p>
                  </div>
                </div>
              </Reveal>
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
