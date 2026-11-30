import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Monitor, Server, Key, Network, FileCode, CheckCircle, ShieldCheck } from 'lucide-react';
import PageTransition from '../components/PageTransition';
import Reveal from '../components/Reveal';

export default function HowItWorks() {
  const [activeStep, setActiveStep] = useState(0);
  const [progressHeight, setProgressHeight] = useState(0);

  const steps = [
    {
      number: '01',
      title: 'User Requests Verification',
      badge: 'React Frontend',
      desc: 'The user enters a vehicle identifier such as CAR001 into the browser explorer. The input is validated locally for whitespace and sanitized.',
      icon: Monitor,
    },
    {
      number: '02',
      title: 'REST API Dispatch',
      badge: 'HTTP / Express',
      desc: 'The browser initiates an asynchronous fetch request to GET /api/vehicles/:id. The vehicle ID is safely encoded using encodeURIComponent.',
      icon: Server,
    },
    {
      number: '03',
      title: 'Fabric Gateway Connection',
      badge: 'Node Fabric SDK',
      desc: 'The Node backend loads user crypto credentials from the wallet and establishes a secure gRPC connection to the Fabric peer via the Fabric Gateway API.',
      icon: Key,
    },
    {
      number: '04',
      title: 'Smart Contract Invocation',
      badge: 'Chaincode',
      desc: 'The backend calls contract.evaluateTransaction("ReadVehicle", vehicleId) on channel mychannel. The endorsing peer evaluates the state from StateDB (LevelDB/CouchDB).',
      icon: FileCode,
    },
    {
      number: '05',
      title: 'Cryptographic Result Display',
      badge: 'UI Render',
      desc: 'The backend returns the JSON object { vehicleId, make, model, owner } with HTTP 200. The React UI displays the verified card with honest provenance indicators.',
      icon: CheckCircle,
    },
  ];

  // Scroll listener for sticky story tracking
  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const stepElements = document.querySelectorAll('.scroll-story-step');
          if (stepElements.length > 0) {
            const viewportMiddle = window.innerHeight * 0.45;
            let current = 0;
            stepElements.forEach((el, index) => {
              const rect = el.getBoundingClientRect();
              if (rect.top <= viewportMiddle) {
                current = index;
              }
            });
            setActiveStep(current);
            const percentage = (current / (stepElements.length - 1)) * 100;
            setProgressHeight(percentage);
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <PageTransition>
      {/* Header */}
      <section
        style={{
          padding: 'clamp(80px, 12vh, 110px) 0 54px',
          backgroundColor: 'var(--obsidian)',
          borderBottom: '1px solid rgba(201, 169, 110, 0.25)',
          position: 'relative',
        }}
      >
        <div className="container" style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <Reveal variant="fade-up">
            <span className="eyebrow" style={{ justifyContent: 'center' }}>Technical Architecture & Flow</span>
            <h1 style={{ fontFamily: 'var(--font-serif)', color: '#FFFFFF', fontSize: 'clamp(2.4rem, 5vw, 3.8rem)', marginTop: '8px', marginBottom: '16px' }}>
              How CarTrade <span className="text-sweep-gold" style={{ fontStyle: 'italic', display: 'inline-block' }}>Works</span>
            </h1>
            <p style={{ color: 'var(--muted)', fontSize: '1.05rem', maxWidth: '640px', margin: '0 auto', lineHeight: 1.6 }}>
              A transparent architectural walkthrough of how requests travel from the React interface through the Node SDK to the Hyperledger Fabric blockchain network.
            </p>
          </Reveal>
        </div>
      </section>

      {/* SVG Animated Architecture Diagram */}
      <section style={{ padding: '64px 0', backgroundColor: 'var(--charcoal)', borderBottom: '1px solid rgba(201, 169, 110, 0.15)' }}>
        <div className="container">
          <Reveal variant="fade-up">
            <div style={{ textAlign: 'center', marginBottom: '40px' }}>
              <span className="eyebrow" style={{ justifyContent: 'center' }}>End-to-End Pipeline</span>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.2rem', color: '#FFFFFF', marginTop: '8px' }}>
                System Architecture Flow
              </h2>
            </div>
          </Reveal>

          <Reveal variant="scale-in">
            <div
              style={{
                backgroundColor: 'var(--graphite)',
                border: '1px solid rgba(201, 169, 110, 0.3)',
                borderRadius: '20px',
                padding: '32px 24px',
                boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '16px',
                }}
              >
                {[
                  { name: 'React Client', tech: 'Vite 6 / Port 5173', icon: Monitor },
                  { name: 'Express API', tech: 'Node SDK / Port 3000', icon: Server },
                  { name: 'Fabric Gateway', tech: 'gRPC / TLS Wallet', icon: Key },
                  { name: 'Raft Peer Node', tech: 'mychannel Consensus', icon: Network },
                  { name: 'Smart Contract', tech: 'vehicle (StateDB)', icon: FileCode },
                ].map((node, i, arr) => {
                  const NodeIcon = node.icon;
                  return (
                    <React.Fragment key={node.name}>
                      <div
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          padding: '16px 20px',
                          backgroundColor: 'rgba(8, 10, 13, 0.8)',
                          borderRadius: '12px',
                          border: '1px solid rgba(201, 169, 110, 0.25)',
                          minWidth: '150px',
                          textAlign: 'center',
                        }}
                      >
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(201, 169, 110, 0.15)', color: 'var(--gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '10px' }}>
                          <NodeIcon size={20} />
                        </div>
                        <strong style={{ color: '#FFFFFF', fontSize: '0.92rem', marginBottom: '2px' }}>{node.name}</strong>
                        <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{node.tech}</span>
                      </div>

                      {i < arr.length - 1 && (
                        <div style={{ display: 'flex', alignItems: 'center', color: 'var(--gold)' }}>
                          <ArrowRight size={18} className="pulse-connector" />
                        </div>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Sticky Scroll-Story: 5 Steps */}
      <section style={{ padding: '80px 0', backgroundColor: 'var(--obsidian)' }}>
        <div className="container" style={{ maxWidth: '880px' }}>
          <Reveal variant="fade-up">
            <div style={{ textAlign: 'center', marginBottom: '56px' }}>
              <span className="eyebrow" style={{ justifyContent: 'center' }}>Step-by-Step Execution</span>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.2rem', color: '#FFFFFF', marginTop: '8px' }}>
                Verifiable Lifecycle Journey
              </h2>
            </div>
          </Reveal>

          {/* Sticky Container with Progress Line */}
          <div style={{ position: 'relative', paddingLeft: '48px' }}>
            {/* Background Track Line */}
            <div
              style={{
                position: 'absolute',
                top: '20px',
                bottom: '20px',
                left: '18px',
                width: '2px',
                background: 'rgba(201, 169, 110, 0.2)',
              }}
            />

            {/* Dynamic Gold Fill Line */}
            <div
              style={{
                position: 'absolute',
                top: '20px',
                left: '18px',
                width: '2px',
                height: `${progressHeight}%`,
                background: 'var(--gold)',
                boxShadow: '0 0 10px var(--gold)',
                transition: 'height 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            />

            {/* 5 Step Cards */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '48px' }}>
              {steps.map((step, idx) => {
                const StepIcon = step.icon;
                const isCurrent = idx === activeStep;
                return (
                  <div
                    key={step.number}
                    className="scroll-story-step"
                    style={{
                      position: 'relative',
                      opacity: isCurrent ? 1 : 0.45,
                      transform: isCurrent ? 'scale(1)' : 'scale(0.98)',
                      transition: 'all 0.4s var(--ease-cinema)',
                    }}
                  >
                    {/* Node Dot on Track */}
                    <div
                      style={{
                        position: 'absolute',
                        left: '-48px',
                        top: '18px',
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        backgroundColor: isCurrent ? 'var(--gold)' : 'var(--graphite)',
                        border: '2px solid var(--gold)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: isCurrent ? '#080A0D' : 'var(--gold)',
                        fontWeight: 700,
                        fontSize: '0.8rem',
                        boxShadow: isCurrent ? '0 0 16px var(--gold)' : 'none',
                        transition: 'all 0.35s ease',
                      }}
                    >
                      {step.number}
                    </div>

                    {/* Step Content Card */}
                    <div
                      className="spotlight-card"
                      style={{
                        padding: '32px',
                        border: isCurrent ? '1.5px solid var(--gold)' : '1px solid rgba(201, 169, 110, 0.2)',
                        boxShadow: isCurrent ? '0 16px 40px rgba(0,0,0,0.8), 0 0 25px rgba(201,169,110,0.18)' : 'none',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
                        <h3 style={{ fontSize: '1.4rem', color: isCurrent ? '#FFFFFF' : 'var(--muted)', margin: 0, fontFamily: 'var(--font-serif)' }}>
                          {step.title}
                        </h3>
                        <span
                          style={{
                            fontSize: '0.74rem',
                            letterSpacing: '0.08em',
                            textTransform: 'uppercase',
                            padding: '4px 10px',
                            borderRadius: '4px',
                            background: isCurrent ? 'rgba(201, 169, 110, 0.15)' : 'rgba(255,255,255,0.05)',
                            color: isCurrent ? 'var(--gold)' : 'var(--muted)',
                            border: '1px solid rgba(201, 169, 110, 0.3)',
                          }}
                        >
                          {step.badge}
                        </span>
                      </div>

                      <p style={{ color: 'var(--muted)', fontSize: '0.96rem', lineHeight: 1.65, margin: 0 }}>
                        {step.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
