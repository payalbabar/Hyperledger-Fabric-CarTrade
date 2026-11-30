import React from 'react';
import { Mail, MapPin, Building, Info } from 'lucide-react';
import PageTransition from '../components/PageTransition';
import Reveal from '../components/Reveal';

export default function Contact() {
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
            <span className="eyebrow" style={{ justifyContent: 'center' }}>Direct Inquiries</span>
            <h1 style={{ fontFamily: 'var(--font-serif)', color: '#FFFFFF', fontSize: 'clamp(2.4rem, 5vw, 3.8rem)', marginTop: '8px', marginBottom: '16px' }}>
              Contact & <span className="text-sweep-gold" style={{ fontStyle: 'italic', display: 'inline-block' }}>Collaboration</span>
            </h1>
            <p style={{ color: 'var(--muted)', fontSize: '1.05rem', maxWidth: '640px', margin: '0 auto', lineHeight: 1.6 }}>
              Interested in the technical design, chaincode implementation, or deployment architecture? Reach out below.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Main Content */}
      <section style={{ padding: '64px 0', backgroundColor: 'var(--charcoal)' }}>
        <div className="container" style={{ maxWidth: '800px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '32px' }}>
            {/* Information Card */}
            <Reveal variant="fade-up" staggerIndex={0}>
              <div className="spotlight-card" style={{ padding: '32px', height: '100%' }}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '16px', color: '#FFFFFF', fontFamily: 'var(--font-serif)' }}>Project Information</h3>
                <p style={{ fontSize: '0.92rem', color: 'var(--muted)', lineHeight: 1.65, marginBottom: '24px' }}>
                  CarTrade is an academic blockchain portfolio project. The backend runs on a local Hyperledger Fabric network within an Ubuntu virtualization environment.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', fontSize: '0.9rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Building size={18} color="var(--gold)" />
                    <span style={{ color: '#CBD5E1' }}><strong style={{ color: '#FFFFFF' }}>Institution:</strong> University Placement Portfolio</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <MapPin size={18} color="var(--gold)" />
                    <span style={{ color: '#CBD5E1' }}><strong style={{ color: '#FFFFFF' }}>Deployment:</strong> Localhost / Ubuntu VirtualBox</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Mail size={18} color="var(--gold)" />
                    <span style={{ color: '#CBD5E1' }}><strong style={{ color: '#FFFFFF' }}>Inquiries:</strong> Available upon interviewer request</span>
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Static Form with Clear Notice */}
            <Reveal variant="fade-up" staggerIndex={1}>
              <div className="spotlight-card" style={{ padding: '32px', height: '100%' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                  <Info size={16} color="var(--gold)" />
                  <span className="eyebrow" style={{ fontSize: '0.72rem' }}>Static Demonstration</span>
                </div>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '8px', color: '#FFFFFF', fontFamily: 'var(--font-serif)' }}>Send a Message</h3>
                <p style={{ fontSize: '0.84rem', color: 'var(--muted)', marginBottom: '20px' }}>
                  Note: In accordance with project rules, no mock backend submit endpoint is faked.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px', color: '#CBD5E1' }}>Name</label>
                    <input
                      type="text"
                      disabled
                      placeholder="Technical Interviewer / Evaluator"
                      style={{ width: '100%', border: '1px solid rgba(201,169,110,0.3)', borderRadius: '6px', padding: '10px 12px', fontSize: '0.9rem', backgroundColor: 'rgba(8,10,13,0.7)', color: 'var(--muted)' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px', color: '#CBD5E1' }}>Email</label>
                    <input
                      type="email"
                      disabled
                      placeholder="interviewer@company.com"
                      style={{ width: '100%', border: '1px solid rgba(201,169,110,0.3)', borderRadius: '6px', padding: '10px 12px', fontSize: '0.9rem', backgroundColor: 'rgba(8,10,13,0.7)', color: 'var(--muted)' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px', color: '#CBD5E1' }}>Message</label>
                    <textarea
                      disabled
                      rows={3}
                      placeholder="Direct inquiries are welcome via project portfolio channels."
                      style={{ width: '100%', border: '1px solid rgba(201,169,110,0.3)', borderRadius: '6px', padding: '10px 12px', fontSize: '0.9rem', resize: 'none', backgroundColor: 'rgba(8,10,13,0.7)', color: 'var(--muted)' }}
                    />
                  </div>

                  <button
                    type="button"
                    className="btn-cinema-ghost"
                    disabled
                    style={{ width: '100%', cursor: 'not-allowed', opacity: 0.6 }}
                  >
                    <span>Form Submission Disabled (Static UI)</span>
                  </button>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
