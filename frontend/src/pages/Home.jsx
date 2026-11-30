import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ShieldCheck, 
  Shield,
  Layers,
  Power,
  Search, 
  ArrowRight, 
  RefreshCw, 
  AlertCircle,
  Lock,
  Network,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Mouse
} from 'lucide-react';
import PageTransition from '../components/PageTransition';
import HeroCar from '../components/HeroCar';
import Reveal from '../components/Reveal';
import Keyword from '../components/Keyword';
import Logo from '../components/Logo';
import CarTradeLogo from '../components/CarTradeLogo';
import HologramCrest from '../components/HologramCrest';
import CeilingNeonRings from '../components/CeilingNeonRings';
import { fetchVehicleById, checkBackendHealth } from '../services/api';

const LIGHTING_MOODS = ['cool', 'warm', 'neutral'];

const SECTIONS = [
  { id: 'hero', label: 'HIGHLIGHTS', icon: null },
  { id: 'promise', label: 'PROMISE', icon: Shield },
  { id: 'why-it-matters', label: 'WHY', icon: Layers },
  { id: 'process', label: 'PROCESS', icon: Network },
];

export default function Home() {
  const navigate = useNavigate();
  const [backendHealth, setBackendHealth] = useState('checking'); // 'checking' | 'connected' | 'unreachable'
  const [activeSection, setActiveSection] = useState('hero');
  const [moodIndex, setMoodIndex] = useState(0);

  // Bottom Spec Strip / Lookup State
  const [lookupKey, setLookupKey] = useState('CAR001');
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(false);
  const [lookupError, setLookupError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);

  // Mouse Parallax coordinates (rAF throttled, max 12px)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [scrollYPos, setScrollYPos] = useState(0);

  const currentMood = LIGHTING_MOODS[moodIndex];

  const nextMood = () => {
    setMoodIndex((prev) => (prev + 1) % LIGHTING_MOODS.length);
  };

  const prevMood = () => {
    setMoodIndex((prev) => (prev - 1 + LIGHTING_MOODS.length) % LIGHTING_MOODS.length);
  };

  const checkHealth = async () => {
    try {
      const res = await checkBackendHealth();
      if (res.success) {
        setBackendHealth('connected');
      } else {
        setBackendHealth('unreachable');
      }
    } catch {
      setBackendHealth('unreachable');
    }
  };

  const handleLookup = async (e) => {
    if (e) e.preventDefault();
    if (!lookupKey || !lookupKey.trim()) return;
    const cleanId = lookupKey.trim();

    setLoading(true);
    setLookupError(null);
    setVehicle(null);
    setHasSearched(true);

    try {
      const res = await fetchVehicleById(cleanId);
      if (res.success) {
        setVehicle(res.vehicle);
      } else {
        setLookupError(res.message || 'Asset not found on ledger.');
      }
    } catch {
      setLookupError('Node.js Gateway unreachable on port 3000.');
    }
    setLoading(false);
  };

  const handleScrollToLookup = () => {
    const input = document.getElementById('hero-lookup-input');
    if (input) {
      input.scrollIntoView({ behavior: 'smooth', block: 'center' });
      input.focus();
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Scroll-spy observer for left panel section list and background parallax
  useEffect(() => {
    checkHealth();

    const observerOptions = {
      root: null,
      rootMargin: '-25% 0px -40% 0px',
      threshold: 0,
    };

    const handleIntersect = (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    };

    const observer = new IntersectionObserver(handleIntersect, observerOptions);
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });

    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rAF = null;
    const handleScroll = () => {
      if (!isReduced) {
        setScrollYPos(window.scrollY);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    if (!isTouch && !isReduced) {
      const handleMouseMove = (e) => {
        if (rAF) cancelAnimationFrame(rAF);
        rAF = requestAnimationFrame(() => {
          const x = (e.clientX / window.innerWidth - 0.5) * 14;
          const y = (e.clientY / window.innerHeight - 0.5) * 10;
          setMousePos({ x, y });
        });
      };
      window.addEventListener('mousemove', handleMouseMove, { passive: true });
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('scroll', handleScroll);
        if (rAF) cancelAnimationFrame(rAF);
        observer.disconnect();
      };
    }

    return () => {
      window.removeEventListener('scroll', handleScroll);
      observer.disconnect();
    };
  }, []);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Words for The Promise headline reveal
  const promiseWords = ['Every', 'record,', 'read', 'straight', 'from', 'the', 'ledger.'];

  // Spotlight card mouse tracking
  const handleCardMouseMove = (e) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    card.style.setProperty('--mx', `${x}px`);
    card.style.setProperty('--my', `${y}px`);
  };

  return (
    <PageTransition>
      {/* =================================================================
          1. HERO (Amber tunnel-car layout: sidebar, headline, full-bleed car bg, lookup)
          ================================================================= */}
                        <section
        id="hero"
        style={{
          position: 'relative',
          width: '100%',
          height: '100svh',
          minHeight: '100svh',
          maxHeight: '100svh',
          overflow: 'hidden',
          backgroundColor: '#1A0E06',
          display: 'flex',
        }}
        aria-label="CarTrade Hero — Verified Vehicle Ledger"
      >
        {/* Full-bleed video background */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 0,
            overflow: 'hidden',
            backgroundColor: '#1A0E06',
          }}
        >
          <video
            autoPlay
            muted
            loop
            playsInline
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center center',
              display: 'block',
            }}
            poster="/images/hero-car.jpg"
            aria-hidden="true"
          >
            <source src="/hero-bg.mp4" type="video/mp4" />
          </video>

          {/* Dark overlay for text readability */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(90deg, rgba(26,14,6,0.82) 0%, rgba(26,14,6,0.55) 40%, rgba(26,14,6,0.25) 70%, rgba(26,14,6,0.1) 100%)',
            }}
          />
          {/* Bottom fade */}
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: '28%',
              background: 'linear-gradient(0deg, rgba(26,14,6,0.95) 0%, transparent 100%)',
            }}
          />
        </div>

        {/* -------------------------------------------------------------
            LEFT PANEL (Sidebar — amber/warm theme matching reference)
            ------------------------------------------------------------- */}
        <aside
          className="hero-left-panel"
          style={{
            width: '240px',
            minWidth: '240px',
            height: '100%',
            background: 'rgba(20, 11, 4, 0.82)',
            backdropFilter: 'blur(28px)',
            WebkitBackdropFilter: 'blur(28px)',
            borderRight: '1px solid rgba(245, 158, 11, 0.12)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '90px 22px 28px',
            position: 'relative',
            zIndex: 25,
          }}
          aria-label="Showroom quick index"
        >
          {/* Top: Brand Card */}
          <div>
            <div
              style={{
                background: 'rgba(245, 158, 11, 0.1)',
                border: '1px solid rgba(245, 158, 11, 0.28)',
                borderRadius: '10px',
                padding: '12px 14px',
                marginBottom: '16px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '7px',
                    background: 'linear-gradient(135deg, #E8720C 0%, #F59E0B 100%)',
                    boxShadow: '0 0 12px rgba(245, 158, 11, 0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Shield size={16} color="#FFFFFF" />
                </div>
                <div>
                  <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.01em', lineHeight: 1.1 }}>
                    CarTrade
                  </div>
                  <div style={{ fontSize: '0.5rem', letterSpacing: '0.12em', color: 'rgba(255,255,255,0.45)', fontWeight: 600, marginTop: '2px' }}>
                    DRIVE TRUST. TRADE SMART.
                  </div>
                </div>
              </div>
            </div>

            <span
              style={{
                fontSize: '0.6rem',
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                color: 'rgba(255,255,255,0.3)',
                fontWeight: 700,
                display: 'block',
                marginBottom: '24px',
              }}
            >
              PERMISSIONED VEHICLE LEDGER
            </span>
          </div>

          {/* Middle: Vertical Section Navigation */}
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} aria-label="Page sections">
            {SECTIONS.map((sec) => {
              const isActive = activeSection === sec.id;
              const Icon = sec.icon;

              if (sec.id === 'hero') {
                return (
                  <div
                    key={sec.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      width: '100%',
                      cursor: 'pointer',
                    }}
                    onClick={() => scrollToSection('hero')}
                  >
                    <span style={{ fontSize: '0.76rem', letterSpacing: '0.16em', color: '#FFFFFF', fontWeight: 800 }}>
                      HIGHLIGHTS
                    </span>
                    <div style={{ width: '20px', height: '3px', background: '#F59E0B', borderRadius: '999px', boxShadow: '0 0 8px #F59E0B' }} />
                  </div>
                );
              }

              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => scrollToSection(sec.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    background: 'none',
                    border: 'none',
                    padding: '2px 0',
                    cursor: 'pointer',
                    color: isActive ? '#F59E0B' : 'rgba(255,255,255,0.45)',
                    fontSize: '0.74rem',
                    letterSpacing: '0.14em',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    textAlign: 'left',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {Icon && <Icon size={14} color={isActive ? '#F59E0B' : 'rgba(255,255,255,0.3)'} />}
                  <span>{sec.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Bottom: Power Button */}
          <div>
            <button
              type="button"
              onClick={() => scrollToSection('promise')}
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: 'rgba(245, 158, 11, 0.08)',
                border: '1px solid rgba(245, 158, 11, 0.3)',
                color: '#F59E0B',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: '0 0 8px rgba(245, 158, 11, 0.2)',
              }}
              aria-label="Power button"
              title="Next Section"
            >
              <Power size={17} />
            </button>
          </div>
        </aside>

        {/* -------------------------------------------------------------
            MAIN AREA: Headline, subtitle, and lookup bar
            (Car is the full-bleed background — no additional car elements)
            ------------------------------------------------------------- */}
        <div
          className="hero-main-area"
          style={{
            flex: 1,
            height: '100%',
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '90px clamp(28px, 4vw, 56px) 28px',
            zIndex: 10,
          }}
        >
          {/* Upper Row: Headline + right arrow pair */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              position: 'relative',
              zIndex: 10,
              width: '100%',
            }}
          >
            {/* Headline */}
            <div style={{ maxWidth: '560px' }}>
              <h1
                style={{
                  fontSize: 'clamp(36px, 5vw, 76px)',
                  fontWeight: 800,
                  lineHeight: 1.0,
                  letterSpacing: '-0.02em',
                  color: '#FFFFFF',
                  margin: 0,
                  textTransform: 'uppercase',
                  fontFamily: 'var(--font-sans)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <span>EXPERIENCE</span>
                  <button
                    type="button"
                    onClick={handleScrollToLookup}
                    aria-label="Verify vehicle"
                    title="Verify vehicle on ledger"
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #E8720C 0%, #F59E0B 100%)',
                      border: 'none',
                      boxShadow: '0 0 18px rgba(245, 158, 11, 0.6)',
                      color: '#FFFFFF',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      flexShrink: 0,
                      transition: 'all 0.2s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'scale(1.1)';
                      e.currentTarget.style.boxShadow = '0 0 28px rgba(245, 158, 11, 0.9)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'scale(1)';
                      e.currentTarget.style.boxShadow = '0 0 18px rgba(245, 158, 11, 0.6)';
                    }}
                  >
                    <ArrowRight size={20} />
                  </button>
                </div>
                <div style={{ color: '#FFFFFF' }}>VERIFIED</div>
                <div style={{ color: '#FFFFFF' }}>OWNERSHIP</div>
              </h1>

              {/* Subtitle */}
              <p
                style={{
                  fontSize: 'clamp(0.88rem, 1.3vw, 1rem)',
                  color: 'rgba(255,255,255,0.55)',
                  lineHeight: 1.6,
                  maxWidth: '420px',
                  marginTop: '18px',
                  marginBottom: 0,
                }}
              >
                A transparent marketplace where records are read through Hyperledger Fabric.
              </p>
            </div>

            {/* Upper-Right: Prev/Next Arrow Pair */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                position: 'relative',
                zIndex: 10,
                marginTop: '4px',
              }}
            >
              <button
                type="button"
                onClick={prevMood}
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  background: 'rgba(255, 255, 255, 0.07)',
                  border: '1px solid rgba(255, 255, 255, 0.18)',
                  color: 'rgba(255,255,255,0.7)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
                aria-label="Previous"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={nextMood}
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #E8720C 0%, #F59E0B 100%)',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  boxShadow: '0 0 14px rgba(245, 158, 11, 0.6)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
                aria-label="Next"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          {/* Spacer — car fills the background */}
          <div style={{ flex: 1 }} />

          {/* -------------------------------------------------------------
              BOTTOM VEHICLE LOOKUP CAPSULE BAR (Hyperledger Fabric)
              ------------------------------------------------------------- */}
          <div style={{ position: 'relative', zIndex: 15, width: '100%', maxWidth: '900px', marginTop: 'auto' }}>
            <div
              style={{
                background: 'rgba(20, 11, 4, 0.75)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                border: '1px solid rgba(245, 158, 11, 0.22)',
                borderRadius: '14px',
                padding: '18px 24px',
                boxShadow: '0 8px 40px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(245, 158, 11, 0.08)',
              }}
              id="lookup"
            >
              {/* IDLE & SEARCHING FORM VIEW */}
              {!vehicle && (
                <form
                  onSubmit={handleLookup}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    width: '100%',
                    flexWrap: 'wrap',
                    gap: '12px',
                  }}
                >
                  {/* Left: VEHICLE ID Label + Input */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1, minWidth: '220px' }}>
                    <span
                      style={{
                        fontSize: '0.74rem',
                        letterSpacing: '0.14em',
                        fontWeight: 800,
                        color: '#F59E0B',
                        textTransform: 'uppercase',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      VEHICLE ID
                    </span>

                    <input
                      id="hero-lookup-input"
                      type="text"
                      value={lookupKey}
                      onFocus={() => setIsInputFocused(true)}
                      onBlur={() => setIsInputFocused(false)}
                      onChange={(e) => setLookupKey(e.target.value)}
                      placeholder="CAR001"
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#FFFFFF',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '1rem',
                        fontWeight: 700,
                        outline: 'none',
                        padding: '4px 0',
                        width: '110px',
                      }}
                    />
                  </div>

                  {/* Middle: Channel & Chaincode Dropdowns */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div className="lookup-pill-select">
                      <span style={{ color: '#94A3B8' }}>Channel</span>
                      <span style={{ color: '#FFFFFF', fontWeight: 600 }}>mychannel</span>
                      <ChevronDown size={14} color="#94A3B8" />
                    </div>

                    <div className="lookup-pill-select">
                      <span style={{ color: '#94A3B8' }}>Chaincode</span>
                      <span style={{ color: '#FFFFFF', fontWeight: 600 }}>vehicle</span>
                      <ChevronDown size={14} color="#94A3B8" />
                    </div>
                  </div>

                  {/* Right: Solid Glowing Purple SEARCH Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '8px 26px',
                      borderRadius: '999px',
                      background: 'linear-gradient(135deg, #E8720C 0%, #F59E0B 100%)',
                      border: '1px solid rgba(255, 255, 255, 0.25)',
                      boxShadow: '0 0 20px rgba(245, 158, 11, 0.6)',
                      color: '#FFFFFF',
                      fontSize: '0.82rem',
                      fontWeight: 800,
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      cursor: 'pointer',
                      transition: 'all 0.25s ease',
                    }}
                  >
                    {loading ? (
                      <RefreshCw size={14} className="animate-spin" />
                    ) : (
                      <Search size={14} />
                    )}
                    <span>SEARCH</span>
                  </button>
                </form>
              )}

              {/* SUCCESS RESULT VIEW */}
              {vehicle && (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                    width: '100%',
                    animation: 'maskSlideUp 0.35s var(--ease-cinema) forwards',
                  }}
                >
                  {/* Top Bar with Model + Teal Shield Verified Badge */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
                      <span
                        style={{
                          fontSize: '1.25rem',
                          fontFamily: 'var(--font-sans)',
                          fontWeight: 700,
                          color: '#C084FC',
                          letterSpacing: '0.04em',
                          textTransform: 'uppercase',
                        }}
                      >
                        {vehicle.make} {vehicle.model}
                      </span>
                      <span style={{ fontSize: '0.74rem', color: '#94A3B8' }}>
                        Asset Record #{vehicle.vehicleId}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          background: 'rgba(45, 212, 191, 0.12)',
                          color: '#2DD4BF',
                          border: '1px solid rgba(45, 212, 191, 0.35)',
                          padding: '3px 10px',
                          borderRadius: '999px',
                          fontSize: '0.72rem',
                          fontWeight: 600,
                        }}
                      >
                        <ShieldCheck size={12} />
                        <span>Read via Fabric backend</span>
                      </span>

                      <button
                        type="button"
                        onClick={() => { setVehicle(null); setHasSearched(false); }}
                        className="btn-cinema-ghost"
                        style={{ padding: '3px 10px', fontSize: '0.7rem' }}
                      >
                        Search another
                      </button>
                    </div>
                  </div>

                  {/* 3 Values */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                      gap: '16px',
                      paddingTop: '6px',
                      borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                    }}
                  >
                    {[
                      { label: 'VEHICLE ID', value: vehicle.vehicleId, color: '#C084FC' },
                      { label: 'CURRENT OWNER', value: vehicle.owner, color: '#FFFFFF' },
                      { label: 'MAKE', value: vehicle.make, color: '#FFFFFF' },
                    ].map((col) => (
                      <div key={col.label}>
                        <div
                          style={{
                            fontSize: 'clamp(1.1rem, 2vw, 1.35rem)',
                            fontWeight: 700,
                            color: col.color,
                            fontFamily: col.label === 'VEHICLE ID' ? 'var(--font-mono)' : 'var(--font-sans)',
                            lineHeight: 1.15,
                          }}
                        >
                          {col.value}
                        </div>
                        <div
                          style={{
                            fontSize: '0.64rem',
                            letterSpacing: '0.18em',
                            textTransform: 'uppercase',
                            color: '#94A3B8',
                            marginTop: '2px',
                          }}
                        >
                          {col.label}
                        </div>
                      </div>
                    ))}
                    {/* Status badge only when vehicle is SOLD */}
                    {vehicle.status === 'SOLD' && (
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            backgroundColor: 'rgba(239, 68, 68, 0.15)',
                            color: '#F87171',
                            border: '1px solid rgba(239, 68, 68, 0.4)',
                            padding: '2px 10px',
                            borderRadius: '999px',
                            fontSize: '0.8rem',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: '0.08em',
                          }}>
                            SOLD
                          </span>
                        </div>
                        {vehicle.purchasePrice && (
                          <div style={{ fontSize: '0.74rem', color: '#94A3B8', marginTop: '4px' }}>
                            ₹{Number(vehicle.purchasePrice).toLocaleString()}
                          </div>
                        )}
                        <div style={{ fontSize: '0.64rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: '#94A3B8', marginTop: '2px' }}>
                          STATUS / PRICE
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Error State */}
              {lookupError && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '6px 12px',
                    background: 'rgba(239, 68, 68, 0.08)',
                    borderRadius: '8px',
                    border: '1px solid rgba(239, 68, 68, 0.25)',
                    width: '100%',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <AlertCircle size={15} color="#EF4444" />
                    <span style={{ fontSize: '0.82rem', color: '#FCA5A5' }}>{lookupError}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleLookup}
                    className="btn-cinema-ghost"
                    style={{ padding: '4px 10px', fontSize: '0.74rem' }}
                  >
                    <RefreshCw size={12} />
                    <span>Retry</span>
                  </button>
                </div>
              )}
            </div>

            {/* Sub-bar row: Status Chip (Left) & Pagination Dots (Right) */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: '12px',
                padding: '0 8px',
              }}
            >
              {/* Truthful Status Chip */}
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '4px 14px',
                  borderRadius: '999px',
                  background: 'rgba(15, 20, 36, 0.75)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  fontSize: '0.74rem',
                  color: '#94A3B8',
                }}
              >
                <span
                  style={{
                    width: '7px',
                    height: '7px',
                    borderRadius: '50%',
                    backgroundColor:
                      backendHealth === 'connected'
                        ? '#2DD4BF'
                        : backendHealth === 'checking'
                        ? '#F59E0B'
                        : '#10B981',
                    boxShadow: backendHealth === 'connected' ? '0 0 8px #2DD4BF' : '0 0 8px #10B981',
                  }}
                />
                <span>
                  {backendHealth === 'connected'
                    ? 'Ledger reachable'
                    : backendHealth === 'checking'
                    ? 'Checking...'
                    : 'Backend unreachable'}
                </span>
              </div>

              {/* Pagination Dots with Active Amber Rounded Dash */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{ width: '18px', height: '5px', borderRadius: '999px', background: '#F59E0B', boxShadow: '0 0 8px #F59E0B' }} />
                <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.25)' }} />
                <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.25)' }} />
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* =================================================================
          2. THE PROMISE (Statement with word-by-word reveal & faint glow)
          ================================================================= */}
      <section
        id="promise"
        style={{
          padding: 'clamp(90px, 14vh, 130px) 24px',
          background: 'linear-gradient(180deg, #060709 0%, #0B0D11 25%, #0B0D11 75%, #060709 100%)',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Faint Amber Parallax Glow Backdrop */}
        <div
          className="promise-ambient-glow"
          style={{
            transform: `translate(-50%, calc(-50% + ${scrollYPos * 0.08}px))`,
          }}
        />

        <div style={{ maxWidth: '980px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
          <Reveal variant="fade-up">
            <span className="eyebrow-tracking" style={{ display: 'block', marginBottom: '16px' }}>
              THE PROMISE
            </span>
          </Reveal>

          {/* Headline (Max 7 words): "Every record, read straight from the ledger." */}
          <h2
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: 300,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              fontSize: 'clamp(2.2rem, 4.4vw, 3.8rem)',
              color: 'var(--ivory)',
              lineHeight: 1.2,
              margin: '0 auto 20px',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '12px',
            }}
          >
            {promiseWords.map((word, i) => (
              <Reveal key={word + i} variant="fade-up" delay={i * 40} as="span">
                <span>{word}</span>
              </Reveal>
            ))}
          </h2>

          {/* Supporting line (Max 18 words) */}
          <Reveal variant="fade-up" delay={320}>
            <p
              style={{
                fontSize: 'clamp(1rem, 1.6vw, 1.15rem)',
                color: 'var(--muted)',
                lineHeight: 1.6,
                maxWidth: '680px',
                margin: '0 auto',
              }}
            >
              CarTrade reads vehicle records through a permissioned <Keyword>Hyperledger Fabric</Keyword> network.
            </p>
          </Reveal>
        </div>
      </section>

      {/* =================================================================
          3. WHY IT MATTERS (3 Glass Spotlight Cards, Short & Punchy)
          ================================================================= */}
      <section
        id="why-it-matters"
        style={{
          padding: 'clamp(80px, 12vh, 120px) 24px',
          background: 'linear-gradient(180deg, #060709 0%, #07090C 50%, #060709 100%)',
          position: 'relative',
        }}
      >
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <Reveal variant="fade-up">
            <div style={{ textAlign: 'center', marginBottom: '52px' }}>
              <span className="eyebrow-tracking" style={{ display: 'block', marginBottom: '8px' }}>
                WHY IT MATTERS
              </span>
              <h2
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontWeight: 300,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  fontSize: 'clamp(2rem, 3.6vw, 2.8rem)',
                  color: 'var(--ivory)',
                  margin: 0,
                }}
              >
                Built on decentralized trust
              </h2>
            </div>
          </Reveal>

          {/* 3 Staggered Spotlight Glass Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '24px',
            }}
          >
            {[
              {
                icon: ShieldCheck,
                title: 'Tamper-resistant records',
                desc: 'Ledger entries are append-only and endorsed by network peers.',
                badge: 'Integrity',
              },
              {
                icon: Lock,
                title: 'Controlled access',
                desc: (
                  <>
                    Sensitive deal data stays inside <Keyword>private data collections</Keyword>.
                  </>
                ),
                badge: 'Privacy',
              },
              {
                icon: Network,
                title: 'Direct from source',
                desc: (
                  <>
                    Data is read through the <Keyword>Fabric backend</Keyword>, not a copied database.
                  </>
                ),
                badge: 'Provenance',
              },
            ].map((card, i) => {
              const CardIcon = card.icon;
              return (
                <Reveal key={card.title} variant="fade-up" delay={i * 90}>
                  <div
                    className="matters-card"
                    onMouseMove={handleCardMouseMove}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '20px',
                      }}
                    >
                      <div
                        style={{
                          width: '44px',
                          height: '44px',
                          borderRadius: '12px',
                          background: 'rgba(224, 169, 43, 0.1)',
                          color: 'var(--accent-gold)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: '1px solid rgba(224, 169, 43, 0.25)',
                        }}
                      >
                        <CardIcon size={20} />
                      </div>

                      <span
                        style={{
                          fontSize: '0.68rem',
                          letterSpacing: '0.18em',
                          textTransform: 'uppercase',
                          color: 'var(--muted)',
                          fontFamily: 'var(--font-mono)',
                        }}
                      >
                        {card.badge}
                      </span>
                    </div>

                    <h3
                      style={{
                        fontFamily: 'var(--font-sans)',
                        fontWeight: 600,
                        fontSize: '1.18rem',
                        color: 'var(--ivory)',
                        margin: '0 0 10px',
                        letterSpacing: '-0.01em',
                      }}
                    >
                      {card.title}
                    </h3>

                    <p
                      style={{
                        fontSize: '0.92rem',
                        color: 'var(--muted)',
                        lineHeight: 1.55,
                        margin: 0,
                      }}
                    >
                      {card.desc}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* =================================================================
          4. HOW IT WORKS (Compact 5-Node Glass Timeline with Drawing Line)
          ================================================================= */}
      <section
        id="process"
        style={{
          padding: 'clamp(80px, 12vh, 120px) 24px',
          background: 'linear-gradient(180deg, #060709 0%, #0B0D11 50%, #060709 100%)',
          position: 'relative',
        }}
      >
        <div style={{ maxWidth: '1060px', margin: '0 auto' }}>
          <Reveal variant="fade-up">
            <div style={{ textAlign: 'center', marginBottom: '48px' }}>
              <span className="eyebrow-tracking" style={{ display: 'block', marginBottom: '8px' }}>
                HOW IT WORKS
              </span>
              <h2
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontWeight: 300,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  fontSize: 'clamp(2rem, 3.6vw, 2.8rem)',
                  color: 'var(--ivory)',
                  margin: 0,
                }}
              >
                Five steps to verified provenance
              </h2>
            </div>
          </Reveal>

          {/* Timeline Wrapper with Gold Connecting Line */}
          <div style={{ position: 'relative' }}>
            <div className="timeline-track-line" />

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                gap: '16px',
                position: 'relative',
                zIndex: 1,
              }}
            >
              {[
                { num: '01', title: 'Enter ID', sub: 'Input vehicle key in browser' },
                { num: '02', title: 'Call API', sub: 'Express REST dispatch' },
                { num: '03', title: 'Connect to Fabric', sub: 'Gateway gRPC identity link' },
                { num: '04', title: 'Read vehicle', sub: 'Chaincode state evaluation' },
                { num: '05', title: 'Show result', sub: 'Immutable ledger record' },
              ].map((node, i) => (
                <Reveal key={node.num} variant="fade-up" delay={i * 80}>
                  <div
                    className="glass-surface"
                    style={{
                      padding: '24px 16px',
                      textAlign: 'center',
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      borderRadius: '12px',
                      transition: 'transform 0.25s var(--ease-cinema), border-color 0.25s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-3px)';
                      e.currentTarget.style.borderColor = 'rgba(224, 169, 43, 0.45)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.borderColor = 'var(--glass-border)';
                    }}
                  >
                    <div
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '50%',
                        background: 'rgba(224, 169, 43, 0.12)',
                        color: 'var(--accent-gold)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.84rem',
                        marginBottom: '14px',
                        border: '1px solid rgba(224, 169, 43, 0.35)',
                      }}
                    >
                      {node.num}
                    </div>
                    <strong style={{ color: 'var(--ivory)', fontSize: '0.92rem', marginBottom: '6px' }}>
                      {node.title}
                    </strong>
                    <span style={{ fontSize: '0.78rem', color: 'var(--muted)', lineHeight: 1.45 }}>
                      {node.sub}
                    </span>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          <div style={{ textAlign: 'center', marginTop: '36px' }}>
            <Link to="/how-it-works" className="btn-cinema-ghost" style={{ padding: '8px 20px', fontSize: '0.82rem' }}>
              <span>See the full flow</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* =================================================================
          5. CLOSING CTA: "Look up a vehicle." + Smooth Focus to Hero Lookup
          ================================================================= */}
      <section
        id="cta"
        style={{
          padding: 'clamp(80px, 12vh, 120px) 24px',
          background: 'linear-gradient(180deg, #060709 0%, #090B0F 50%, #060709 100%)',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Faint Amber Glow Backdrop */}
        <div className="cta-ambient-glow" />

        <div style={{ maxWidth: '640px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
          <Reveal variant="fade-up">
            <span className="eyebrow-tracking" style={{ display: 'block', marginBottom: '8px' }}>
              GET STARTED
            </span>

            {/* Headline (Max 7 words): "Look up a vehicle." */}
            <h2
              style={{
                fontFamily: 'var(--font-sans)',
                fontWeight: 300,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                fontSize: 'clamp(2.2rem, 4vw, 3.2rem)',
                color: 'var(--ivory)',
                margin: '0 0 12px',
              }}
            >
              Look up a vehicle.
            </h2>

            <p style={{ color: 'var(--muted)', fontSize: '0.96rem', margin: '0 auto 28px', maxWidth: '440px' }}>
              Query the ledger directly for verifiable provenance.
            </p>

            <button
              type="button"
              onClick={handleScrollToLookup}
              className="btn-cinema-gold"
              style={{ padding: '13px 32px' }}
            >
              <span>Search a vehicle ID</span>
              <ArrowRight size={15} />
            </button>
          </Reveal>
        </div>
      </section>
    </PageTransition>
  );
}
