import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, RefreshCw, ShieldCheck, ArrowRight, AlertCircle } from 'lucide-react';
import PageTransition from '../components/PageTransition';
import Reveal from '../components/Reveal';
import SpecRow from '../components/SpecRow';
import SkeletonCard from '../components/SkeletonCard';
import { fetchVehicleById, fetchAllVehicles } from '../services/api';
import VehicleCard from '../components/VehicleCard';

export default function Explorer() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('id') || '';

  const [lookupKey, setLookupKey] = useState(initialQuery || 'CAR001');
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState('');

  const handleSearch = async (idToSearch) => {
    const cleanId = (idToSearch || lookupKey).trim();
    if (!cleanId) return;

    setSearchParams({ id: cleanId });
    setLoading(true);
    setError(null);
    setVehicle(null);

    try {
      const res = await fetchVehicleById(cleanId);
      if (res.success) {
        setVehicle(res.vehicle);
      } else {
        setError(res.message || 'Asset not found on ledger.');
      }
    } catch {
      setError('Node.js Gateway unreachable on port 3000.');
    }
    setLoading(false);
  };

  const loadVehicles = async () => {
    setListLoading(true);
    setListError('');

    try {
      const result = await fetchAllVehicles();

      if (result.success) {
        setVehicles(result.vehicles);
      } else {
        setListError(result.message || 'Unable to load vehicles from the ledger.');
      }
    } catch {
      setListError('Unable to load vehicles from the Fabric backend.');
    } finally {
      setListLoading(false);
    }
  };

  useEffect(() => {
    loadVehicles();
  }, []);

  useEffect(() => {
    if (initialQuery) {
      handleSearch(initialQuery);
    }
  }, [initialQuery]);

  return (
    <PageTransition>
      <div
        style={{
          minHeight: '88vh',
          backgroundColor: '#060709',
          padding: 'clamp(96px, 12vh, 130px) 24px 80px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Ambient Dark Scene Header Background */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '350px',
            background: 'radial-gradient(ellipse at 50% 20%, rgba(120, 190, 230, 0.12) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        <div style={{ maxWidth: '940px', margin: '0 auto', position: 'relative', zIndex: 2 }}>
          {/* Header */}
          <Reveal variant="fade-up">
            <div style={{ textAlign: 'center', marginBottom: '36px' }}>
              <span className="eyebrow-tracking" style={{ display: 'block', marginBottom: '8px' }}>
                LEDGER EXPLORER
              </span>
              <h1
                className="headline-midnight"
                style={{
                  fontSize: 'clamp(2.4rem, 4.4vw, 3.4rem)',
                  marginBottom: '10px',
                }}
              >
                EXPLORE VEHICLES
              </h1>
              <p style={{ color: 'var(--muted)', fontSize: '0.94rem', maxWidth: '520px', margin: '0 auto' }}>
                Query the authenticated Hyperledger Fabric ledger state directly for verified title and ownership.
              </p>
            </div>
          </Reveal>

          {/* Result SpecRow */}
          {vehicle && (
            <Reveal variant="scale-in">
              <div style={{ marginBottom: '28px' }}>
                <SpecRow vehicle={vehicle} showProvenanceLink={true} />
              </div>
            </Reveal>
          )}

          {/* Loading Skeleton */}
          {loading && (
            <div style={{ marginBottom: '28px' }}>
              <SkeletonCard />
            </div>
          )}

          {/* Error Message */}
          {error && (
            <Reveal variant="scale-in">
              <div
                style={{
                  padding: '14px 18px',
                  marginBottom: '24px',
                  textAlign: 'center',
                  background: 'rgba(239, 68, 68, 0.08)',
                  borderRadius: '12px',
                  border: '1px solid rgba(239, 68, 68, 0.28)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '12px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <AlertCircle size={16} color="#EF4444" />
                  <span style={{ color: '#FCA5A5', fontSize: '0.86rem' }}>{error}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleSearch(lookupKey)}
                  className="btn-cinema-ghost"
                  style={{ padding: '5px 12px', fontSize: '0.78rem' }}
                >
                  <RefreshCw size={12} />
                  <span>Retry query</span>
                </button>
              </div>
            </Reveal>
          )}

          {/* Glass Spec-Strip Lookup Component */}
          <Reveal variant="scale-in" delay={100}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSearch(lookupKey);
              }}
              className="bottom-spec-strip"
              style={{
                opacity: 1,
                transform: 'none',
                animation: 'none',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '12px',
                }}
              >
                {/* Left: Input */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1, minWidth: '240px' }}>
                  <span
                    style={{
                      fontSize: '0.68rem',
                      letterSpacing: '0.18em',
                      textTransform: 'uppercase',
                      color: 'var(--accent-gold)',
                      fontWeight: 700,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    VEHICLE ID
                  </span>

                  <input
                    type="text"
                    value={lookupKey}
                    onChange={(e) => setLookupKey(e.target.value)}
                    placeholder="CAR001"
                    style={{
                      flex: 1,
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--ivory)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.98rem',
                      outline: 'none',
                      padding: '6px 0',
                    }}
                  />
                </div>

                {/* Middle: Info */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }} className="hero-code-chip">
                  <span style={{ fontSize: '0.74rem', color: 'var(--muted)' }}>
                    Channel <code>mychannel</code> Â· Chaincode <code>vehicle</code>
                  </span>
                </div>

                {/* Right: Solid Gold Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-cinema-gold"
                  style={{ padding: '9px 20px', fontSize: '0.82rem' }}
                >
                  {loading ? (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <RefreshCw size={13} className="animate-spin" />
                      <span>SEARCHINGâ€¦</span>
                    </span>
                  ) : (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Search size={13} />
                      <span>SEARCH</span>
                    </span>
                  )}
                </button>
              </div>

              {loading && <div className="spec-strip-gold-line" />}
            </form>
          </Reveal>

          {/* Real vehicles returned by the Fabric-backed API */}
          <section style={{ marginTop: '56px' }}>
            <div style={{ marginBottom: '24px' }}>
              <span className="eyebrow-tracking" style={{ display: 'block', marginBottom: '8px' }}>
                VERIFIED LEDGER RECORDS
              </span>
              <h2 className="headline-midnight" style={{ fontSize: 'clamp(1.7rem, 3vw, 2.4rem)', marginBottom: '8px' }}>
                VEHICLE DIRECTORY
              </h2>
              <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
                {listLoading
                  ? 'Loading records from the Fabric ledger...'
                  : `${vehicles.length} vehicle record${vehicles.length === 1 ? '' : 's'} returned by the ledger API.`}
              </p>
            </div>

            {listLoading && (
              <div style={{ marginBottom: '24px' }}>
                <SkeletonCard />
              </div>
            )}

            {listError && (
              <div role="alert" style={{ color: '#FCA5A5', padding: '16px', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '10px' }}>
                <AlertCircle size={16} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
                {listError}
                <button
                  type="button"
                  onClick={loadVehicles}
                  className="btn-cinema-ghost"
                  style={{ marginLeft: '12px', padding: '6px 12px' }}
                >
                  <RefreshCw size={12} /> Retry
                </button>
              </div>
            )}

            {!listLoading && !listError && vehicles.length === 0 && (
              <p style={{ color: 'var(--muted)', padding: '24px 0' }}>
                No vehicle records were returned by the ledger.
              </p>
            )}

            {!listLoading && !listError && vehicles.length > 0 && (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
                gap: '20px',
                alignItems: 'stretch'
              }}>
                {vehicles.map((item) => (
                  <VehicleCard key={item.vehicleId} vehicle={item} />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </PageTransition>
  );
}


