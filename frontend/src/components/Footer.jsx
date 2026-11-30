import React from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo';

/**
 * Slim Footer Component
 * Clean, minimal luxury footer:
 * Logo, 6 navigation links, one muted Hyperledger Fabric 2.5 line.
 */
export default function Footer() {
  const footerLinks = [
    { name: 'Explore', path: '/explore' },
    { name: 'How It Works', path: '/how-it-works' },
    { name: 'Blockchain', path: '/blockchain' },
    { name: 'Private Deals', path: '/private-deals' },
    { name: 'About', path: '/about' },
    { name: 'Contact', path: '/contact' },
  ];

  return (
    <footer
      style={{
        marginTop: 'auto',
        backgroundColor: '#060709',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        padding: '44px 24px 32px',
        position: 'relative',
        zIndex: 5,
      }}
    >
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '22px',
          textAlign: 'center',
        }}
      >
        {/* Brand Logo */}
        <Logo size="normal" light={true} />

        {/* Minimal Navigation Links */}
        <nav
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '28px',
          }}
          aria-label="Footer Navigation"
        >
          {footerLinks.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              style={{
                color: 'var(--muted)',
                textDecoration: 'none',
                fontSize: '0.84rem',
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                transition: 'color 0.2s ease',
              }}
              onMouseEnter={(e) => (e.target.style.color = 'var(--ivory)')}
              onMouseLeave={(e) => (e.target.style.color = 'var(--muted)')}
            >
              {item.name}
            </Link>
          ))}
        </nav>

        {/* Hairline Divider */}
        <div style={{ width: '100%', maxWidth: '280px', height: '1px', background: 'rgba(255, 255, 255, 0.06)' }} />

        {/* Muted Statement */}
        <div style={{ fontSize: '0.78rem', color: '#64748B', letterSpacing: '0.02em' }}>
          Hyperledger Fabric 2.5 · © {new Date().getFullYear()} CarTrade
        </div>
      </div>
    </footer>
  );
}
