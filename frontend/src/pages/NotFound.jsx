import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Search } from 'lucide-react';
import PageTransition from '../components/PageTransition';

export default function NotFound() {
  return (
    <PageTransition>
      <section
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '85vh',
          backgroundColor: 'var(--obsidian)',
          padding: '60px 20px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Drifting Ambient Light Beam behind 404 */}
        <div className="ambient-beam-1" style={{ top: '20%', left: '30%', opacity: 0.6 }} />

        <div
          className="spotlight-card"
          style={{
            maxWidth: '540px',
            width: '100%',
            textAlign: 'center',
            padding: '56px 36px',
            position: 'relative',
            zIndex: 2,
          }}
        >
          <div
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 'clamp(5rem, 12vw, 7.5rem)',
              fontWeight: 700,
              lineHeight: 1,
              letterSpacing: '-0.04em',
              color: 'var(--gold)',
              textShadow: '0 0 40px rgba(201, 169, 110, 0.3)',
              marginBottom: '12px',
            }}
          >
            404
          </div>

          <span className="eyebrow" style={{ justifyContent: 'center', marginBottom: '8px' }}>
            Uncommitted Route
          </span>

          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', color: '#FFFFFF', marginBottom: '16px' }}>
            Ledger Address Not Found
          </h1>

          <p style={{ color: 'var(--muted)', fontSize: '0.96rem', lineHeight: 1.6, marginBottom: '32px' }}>
            The ledger route or asset identifier you requested has no transaction history on this channel.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', justifyContent: 'center' }}>
            <Link to="/" className="btn-cinema-gold">
              <Home size={16} />
              <span>Return to Showroom</span>
            </Link>

            <Link to="/explore" className="btn-cinema-ghost">
              <Search size={16} />
              <span>Explore Verified Cars</span>
            </Link>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
