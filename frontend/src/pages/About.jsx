import React from 'react';
import { ShieldCheck, GraduationCap, Cpu, Layers } from 'lucide-react';
import PageTransition from '../components/PageTransition';
import Reveal from '../components/Reveal';

export default function About() {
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
            <span className="eyebrow" style={{ justifyContent: 'center' }}>Portfolio & Placement Demonstration</span>
            <h1 style={{ fontFamily: 'var(--font-serif)', color: '#FFFFFF', fontSize: 'clamp(2.4rem, 5vw, 3.8rem)', marginTop: '8px', marginBottom: '16px' }}>
              About CarTrade <span className="text-sweep-gold" style={{ fontStyle: 'italic', display: 'inline-block' }}>Architecture</span>
            </h1>
            <p style={{ color: 'var(--muted)', fontSize: '1.05rem', maxWidth: '640px', margin: '0 auto', lineHeight: 1.6 }}>
              An enterprise-grade decentralized vehicle marketplace engineered with Hyperledger Fabric v2.5 and React.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Main Content */}
      <section style={{ padding: '64px 0', backgroundColor: 'var(--charcoal)' }}>
        <div className="container" style={{ maxWidth: '840px' }}>
          {/* Mission & Purpose */}
          <Reveal variant="scale-in">
            <div className="spotlight-card" style={{ padding: '32px', marginBottom: '32px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: 'rgba(201, 169, 110, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--gold)' }}>
                  <GraduationCap size={22} />
                </div>
                <h2 style={{ fontSize: '1.5rem', margin: 0, color: '#FFFFFF', fontFamily: 'var(--font-serif)' }}>Project Scope & Objectives</h2>
              </div>
              <p style={{ color: 'var(--muted)', lineHeight: 1.7, fontSize: '0.96rem' }}>
                CarTrade was conceived and engineered as a technical placement showcase in enterprise blockchain development. The core objective is addressing real-world opacity in the automotive resale industry: eliminating fraudulent title alterations, odometer tampering, and unauthorized transfers through a permissioned Hyperledger Fabric ledger.
              </p>
            </div>
          </Reveal>

          {/* Technical Specifications */}
          <div style={{ marginBottom: '40px' }}>
            <Reveal variant="fade-up">
              <h3 style={{ fontSize: '1.35rem', marginBottom: '20px', color: 'var(--gold)', fontFamily: 'var(--font-serif)' }}>
                Core Technical Stack
              </h3>
            </Reveal>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
              <Reveal variant="fade-up" staggerIndex={0}>
                <div style={{ padding: '24px', borderRadius: '12px', border: '1px solid rgba(201, 169, 110, 0.25)', backgroundColor: 'var(--graphite)', height: '100%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--gold)', fontWeight: 700, marginBottom: '10px' }}>
                    <Cpu size={18} />
                    <span>Blockchain Layer</span>
                  </div>
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: '0.86rem', color: '#CBD5E1', lineHeight: 1.7 }}>
                    <li>• Hyperledger Fabric v2.5.16</li>
                    <li>• Raft Ordering Service</li>
                    <li>• Channel: <code>mychannel</code></li>
                    <li>• Chaincode: <code>vehicle</code></li>
                  </ul>
                </div>
              </Reveal>

              <Reveal variant="fade-up" staggerIndex={1}>
                <div style={{ padding: '24px', borderRadius: '12px', border: '1px solid rgba(45, 212, 191, 0.25)', backgroundColor: 'var(--graphite)', height: '100%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--fabric-teal)', fontWeight: 700, marginBottom: '10px' }}>
                    <Layers size={18} />
                    <span>Backend SDK Gateway</span>
                  </div>
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: '0.86rem', color: '#CBD5E1', lineHeight: 1.7 }}>
                    <li>• Node.js v22 & Express</li>
                    <li>• Fabric Gateway Client API</li>
                    <li>• In-memory/File Wallet Identities</li>
                    <li>• JSON REST Service</li>
                  </ul>
                </div>
              </Reveal>

              <Reveal variant="fade-up" staggerIndex={2}>
                <div style={{ padding: '24px', borderRadius: '12px', border: '1px solid rgba(201, 169, 110, 0.25)', backgroundColor: 'var(--graphite)', height: '100%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, marginBottom: '10px' }}>
                    <ShieldCheck size={18} color="var(--gold)" />
                    <span style={{ color: '#FFFFFF' }}>Frontend Client</span>
                  </div>
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: '0.86rem', color: '#CBD5E1', lineHeight: 1.7 }}>
                    <li>• React 18 + Vite</li>
                    <li>• React Router v6</li>
                    <li>• Framer Motion & CSS reveals</li>
                    <li>• Midnight Showroom Aesthetic</li>
                  </ul>
                </div>
              </Reveal>
            </div>
          </div>

          {/* Academic Placement Commitments */}
          <Reveal variant="fade-up">
            <div style={{ padding: '28px', borderRadius: '16px', backgroundColor: 'var(--graphite)', color: '#FFFFFF', border: '1px solid rgba(201, 169, 110, 0.3)' }}>
              <h4 style={{ color: 'var(--gold)', marginBottom: '12px', fontFamily: 'var(--font-serif)', fontSize: '1.15rem' }}>Academic & Engineering Integrity</h4>
              <p style={{ fontSize: '0.9rem', color: 'var(--muted)', lineHeight: 1.65, margin: 0 }}>
                This project strictly adheres to truthful software representation. We present only the verified fields queried from the smart contract (<code>vehicleId</code>, <code>make</code>, <code>model</code>, <code>owner</code>). Zero synthetic statistics, simulated pricing, or fabricated maintenance histories are introduced.
              </p>
            </div>
          </Reveal>
        </div>
      </section>
    </PageTransition>
  );
}
