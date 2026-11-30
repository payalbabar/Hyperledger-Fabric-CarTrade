import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Search } from 'lucide-react';
import CarTradeLogo from './CarTradeLogo';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const lastScrollY = useRef(0);
  const location = useLocation();
  const navigate = useNavigate();

  const toggleMobile = () => setMobileOpen((prev) => !prev);
  const closeMobile = () => setMobileOpen(false);

  // Scroll detection for glass transition, auto-hide, and top gold progress line
  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentScrollY = window.scrollY;
          const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
          const progress = maxScroll > 0 ? Math.min(1, currentScrollY / maxScroll) : 0;
          setScrollProgress(progress);

          // Glass transition threshold
          setScrolled(currentScrollY > 40);

          // Desktop auto-hide: hide on scroll down, reveal on scroll up
          if (window.innerWidth > 768) {
            if (currentScrollY > 120 && currentScrollY > lastScrollY.current + 8) {
              setHidden(true);
            } else if (currentScrollY < lastScrollY.current - 8) {
              setHidden(false);
            }
          } else {
            setHidden(false);
          }

          lastScrollY.current = currentScrollY;
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Keyboard trap for Escape key on mobile menu
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && mobileOpen) closeMobile();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [mobileOpen]);

  const navItems = [
    { name: 'HOME', path: '/' },
    { name: 'EXPLORE', path: '/explore' },
    { name: 'HOW IT WORKS', path: '/how-it-works' },
    { name: 'BLOCKCHAIN', path: '/blockchain' },
    { name: 'PRIVATE DEALS', path: '/private-deals' },
  ];

  const handleSearchClick = () => {
    if (location.pathname === '/') {
      const el = document.getElementById('hero-lookup-input');
      if (el) {
        el.focus();
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
    }
    navigate('/explore');
  };

  return (
    <>
      {/* Top Viewport Gold Scroll Progress Line (rAF throttled scaleX) */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: '2px',
          background: 'linear-gradient(90deg, #F59E0B, #E8720C)',
          boxShadow: '0 0 10px rgba(245, 158, 11, 0.6)',
          transformOrigin: '0% 50%',
          transform: `scaleX(${scrollProgress})`,
          zIndex: 10001,
          pointerEvents: 'none',
        }}
      />

      <header
        className="navbar-cinema"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 10000,
          height: '72px',
          display: 'flex',
          alignItems: 'center',
          background: scrolled ? 'rgba(6, 7, 9, 0.82)' : 'transparent',
          backdropFilter: scrolled ? 'blur(18px) saturate(140%)' : 'none',
          WebkitBackdropFilter: scrolled ? 'blur(18px) saturate(140%)' : 'none',
          borderBottom: scrolled ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid transparent',
          transform: hidden ? 'translateY(-100%)' : 'translateY(0)',
          transition: 'transform 0.35s var(--ease-cinema), background 0.35s ease, border-color 0.35s ease',
          whiteSpace: 'nowrap',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            maxWidth: '1360px',
            margin: '0 auto',
            padding: '0 clamp(16px, 3vw, 36px)',
          }}
        >
          {/* Left: CarTrade 3D Glowing Cube Brand Logo */}
          <CarTradeLogo />

          {/* Center: Desktop Navigation - Exact Reference Glow Pill */}
          <nav
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              whiteSpace: 'nowrap',
            }}
            aria-label="Main Navigation"
          >
            {navItems.map((item) => {
              const isActive =
                item.path === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(item.path);

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  style={{
                    padding: isActive ? '6px 22px' : '6px 16px',
                    borderRadius: '999px',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    letterSpacing: '0.14em',
                    textTransform: 'uppercase',
                    textDecoration: 'none',
                    color: isActive ? '#FFFFFF' : '#94A3B8',
                    background: isActive
                      ? 'linear-gradient(135deg, rgba(245, 158, 11, 0.2) 0%, rgba(232, 114, 12, 0.1) 100%)'
                      : 'transparent',
                    border: isActive ? '1px solid rgba(245, 158, 11, 0.5)' : '1px solid transparent',
                    boxShadow: isActive ? '0 0 14px rgba(245, 158, 11, 0.35)' : 'none',
                    transition: 'all 0.25s ease',
                    borderBottom: isActive ? '2px solid #F59E0B' : '2px solid transparent',
                  }}
                >
                  {item.name}
                </NavLink>
              );
            })}
          </nav>

          {/* Right: Circular Search Icon Button */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
            {/* Search Icon Button */}
            <button
              type="button"
              onClick={handleSearchClick}
              aria-label="Search vehicle ledger"
              title="Search vehicles"
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.16)',
                color: '#F8FAFC',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: '0 2px 10px rgba(0, 0, 0, 0.3)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#F59E0B';
                e.currentTarget.style.color = '#F59E0B';
                e.currentTarget.style.boxShadow = '0 0 14px rgba(245, 158, 11, 0.5)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.16)';
                e.currentTarget.style.color = '#F8FAFC';
                e.currentTarget.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.3)';
              }}
            >
              <Search size={16} />
            </button>

            {/* Mobile Hamburger Toggle */}
            <button
              type="button"
              onClick={toggleMobile}
              className="mobile-hamburger-btn"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--ivory)',
                padding: '8px',
                cursor: 'pointer',
                display: 'none',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {mobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Glass Mobile Overlay Menu */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation Menu"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'rgba(6, 7, 9, 0.94)',
            backdropFilter: 'blur(24px) saturate(140%)',
            WebkitBackdropFilter: 'blur(24px) saturate(140%)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            padding: '36px',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {navItems.map((item, idx) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={closeMobile}
                style={{
                  fontSize: '1.4rem',
                  fontWeight: 500,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: location.pathname === item.path ? 'var(--accent-gold)' : 'var(--ivory)',
                  textDecoration: 'none',
                  minHeight: '44px',
                  display: 'flex',
                  alignItems: 'center',
                  animation: `maskSlideUp 0.4s var(--ease-cinema) ${idx * 60}ms forwards`,
                }}
              >
                {item.name}
              </NavLink>
            ))}

            <div style={{ marginTop: '24px', paddingTop: '20px', borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
              <NavLink
                to="/explore"
                onClick={closeMobile}
                className="btn-cinema-gold"
                style={{ width: '100%', justifyContent: 'center', minHeight: '44px' }}
              >
                <span>ENTER SHOWROOM</span>
              </NavLink>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 860px) {
          .desktop-nav-brackets,
          .signin-quiet-desktop {
            display: none !important;
          }
          .mobile-hamburger-btn {
            display: flex !important;
          }
        }
      `}</style>
    </>
  );
}