import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, Cpu, Lock, CheckCircle2, XCircle, ArrowRight, ShieldCheck, Coins, RefreshCw } from 'lucide-react';
import PageTransition from '../components/PageTransition';
import Reveal from '../components/Reveal';
import { fetchErc20Balance, fetchErc20TotalSupply } from '../services/api';

export default function Blockchain() {
  const [erc20Data, setErc20Data] = useState({
    org1Balance: null,
    org2Balance: null,
    totalSupply: null,
    loading: true,
    error: null,
  });

  const loadTokenBalances = async () => {
    setErc20Data((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const [res1, res2, resSupply] = await Promise.all([
        fetchErc20Balance('Org1MSP'),
        fetchErc20Balance('Org2MSP'),
        fetchErc20TotalSupply(),
      ]);

      setErc20Data({
        org1Balance: res1.success && res1.balance !== undefined ? res1.balance : null,
        org2Balance: res2.success && res2.balance !== undefined ? res2.balance : null,
        totalSupply: resSupply.success && resSupply.totalSupply !== undefined ? resSupply.totalSupply : null,
        loading: false,
        error: (!res1.success || !res2.success || !resSupply.success) ? 'ERC-20 balance fetch failed. Check backend connection and retry.' : null,
      });
    } catch {
      setErc20Data((prev) => ({
        ...prev,
        org1Balance: null,
        org2Balance: null,
        totalSupply: null,
        loading: false,
        error: 'ERC-20 balance fetch timed out. Backend may be unreachable.',
      }));
    }
  };

  useEffect(() => {
    loadTokenBalances();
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
            <span className="eyebrow" style={{ justifyContent: 'center' }}>Enterprise Distributed Ledger</span>
            <h1 style={{ fontFamily: 'var(--font-serif)', color: '#FFFFFF', fontSize: 'clamp(2.4rem, 5vw, 3.8rem)', marginTop: '8px', marginBottom: '16px' }}>
              Hyperledger Fabric <span className="text-sweep-gold" style={{ fontStyle: 'italic', display: 'inline-block' }}>Architecture</span>
            </h1>
            <p style={{ color: 'var(--muted)', fontSize: '1.05rem', maxWidth: '640px', margin: '0 auto', lineHeight: 1.6 }}>
              A permissioned enterprise blockchain engineered for institutional transparency, privacy, and deterministic Byzantine-fault-tolerant consensus.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Main Content */}
      <section style={{ padding: '72px 0', backgroundColor: 'var(--charcoal)' }}>
        <div className="container">
          {/* Key Architectural Pillars */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '28px', marginBottom: '64px' }}>
            <Reveal variant="fade-up" staggerIndex={0}>
              <div className="spotlight-card" style={{ padding: '32px', height: '100%' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(201,169,110,0.15)', color: 'var(--gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                  <Users size={24} />
                </div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '12px', color: '#FFFFFF', fontFamily: 'var(--font-serif)' }}>Permissioned Membership</h3>
                <p style={{ fontSize: '0.92rem', color: 'var(--muted)', lineHeight: 1.65 }}>
                  Unlike public blockchains with anonymous participants, every entity on the CarTrade network (dealers, manufacturers, buyers) is identified via X.509 cryptographic digital certificates managed by Fabric Certificate Authorities (CA).
                </p>
              </div>
            </Reveal>

            <Reveal variant="fade-up" staggerIndex={1}>
              <div className="spotlight-card" style={{ padding: '32px', height: '100%' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(45,212,191,0.15)', color: 'var(--fabric-teal)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                  <Cpu size={24} />
                </div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '12px', color: '#FFFFFF', fontFamily: 'var(--font-serif)' }}>Execute-Order-Validate</h3>
                <p style={{ fontSize: '0.92rem', color: 'var(--muted)', lineHeight: 1.65 }}>
                  Hyperledger Fabric separates transaction execution (endorsing peers) from ordering (Raft consensus) and ledger commitment. This prevents non-deterministic execution and offers instant transaction finality with zero gas fees.
                </p>
              </div>
            </Reveal>

            <Reveal variant="fade-up" staggerIndex={2}>
              <div className="spotlight-card" style={{ padding: '32px', height: '100%' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(201,169,110,0.15)', color: 'var(--gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                  <Lock size={24} />
                </div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '12px', color: '#FFFFFF', fontFamily: 'var(--font-serif)' }}>Channel Isolation</h3>
                <p style={{ fontSize: '0.92rem', color: 'var(--muted)', lineHeight: 1.65 }}>
                  Channels provide private sub-networks on the same physical infrastructure. All public vehicle registries reside on <code>mychannel</code>, completely isolating vehicle transactions from external unauthorized parties.
                </p>
              </div>
            </Reveal>
          </div>

          {/* Tested Capability Focus: Private Data Collections */}
          <Reveal variant="scale-in">
            <div
              style={{
                backgroundColor: 'var(--graphite)',
                color: '#FFFFFF',
                borderRadius: '24px',
                padding: 'clamp(32px, 5vw, 48px)',
                border: '1.5px solid rgba(201, 169, 110, 0.35)',
                boxShadow: '0 25px 60px rgba(0, 0, 0, 0.7)',
              }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '20px', marginBottom: '32px' }}>
                <div>
                  <span className="eyebrow">Enterprise Confidentiality</span>
                  <h2 style={{ color: '#FFFFFF', marginTop: '8px', fontFamily: 'var(--font-serif)' }}>
                    Private Data Collection (PDC) Deep-Dive
                  </h2>
                </div>

                <span className="badge-verified" style={{ fontSize: '0.85rem', padding: '6px 14px' }}>
                  <ShieldCheck size={14} />
                  <span>Tested on Fabric 2.5</span>
                </span>
              </div>

              <p style={{ color: 'var(--muted)', fontSize: '1rem', lineHeight: 1.65, maxWidth: '780px', marginBottom: '32px' }}>
                Private data collections allow a subset of organizations to keep sensitive business data (such as negotiated price and financing terms) confidential from other members on the same channel, while preserving cryptographic hashes on the shared ledger for auditing.
              </p>

              {/* Collection Access Matrix */}
              <div style={{ backgroundColor: 'rgba(8, 10, 13, 0.8)', borderRadius: '16px', padding: '24px', border: '1px solid rgba(201, 169, 110, 0.2)', marginBottom: '32px' }}>
                <h4 style={{ color: 'var(--gold)', marginBottom: '16px', letterSpacing: '0.08em', textTransform: 'uppercase', fontSize: '0.88rem' }}>
                  Collection Policy: <code>DealerBuyerPrivateCollection</code>
                </h4>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                  {/* Org1 */}
                  <div style={{ padding: '16px', borderRadius: '12px', backgroundColor: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(45, 212, 191, 0.4)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <strong style={{ color: '#FFFFFF' }}>Org1 (BuyerMSP)</strong>
                      <CheckCircle2 size={18} color="var(--fabric-teal)" />
                    </div>
                    <span className="badge-verified" style={{ fontSize: '0.72rem' }}>Allowed Read/Write</span>
                    <p style={{ fontSize: '0.82rem', color: 'var(--muted)', marginTop: '8px', margin: 0 }}>
                      Authorized buyer identity to inspect terms, hold escrow tokens, and confirm purchase agreements.
                    </p>
                  </div>

                  {/* Org2 */}
                  <div style={{ padding: '16px', borderRadius: '12px', backgroundColor: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(45, 212, 191, 0.4)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <strong style={{ color: '#FFFFFF' }}>Org2 (DealerMSP)</strong>
                      <CheckCircle2 size={18} color="var(--fabric-teal)" />
                    </div>
                    <span className="badge-verified" style={{ fontSize: '0.72rem' }}>Allowed Read/Write</span>
                    <p style={{ fontSize: '0.82rem', color: 'var(--muted)', marginTop: '8px', margin: 0 }}>
                      Authorized dealer identity to submit private deals and receive settlement tokens.
                    </p>
                  </div>

                  {/* Org3 */}
                  <div className="shake-on-reveal" style={{ padding: '16px', borderRadius: '12px', backgroundColor: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.4)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <strong style={{ color: '#FFFFFF' }}>Org3 (ThirdPartyMSP)</strong>
                      <XCircle size={18} color="#EF4444" />
                    </div>
                    <span style={{ fontSize: '0.72rem', backgroundColor: 'rgba(239, 68, 68, 0.15)', color: '#EF4444', padding: '2px 8px', borderRadius: '999px', fontWeight: 600 }}>
                      Tested & Denied Access
                    </span>
                    <p style={{ fontSize: '0.82rem', color: 'var(--muted)', marginTop: '8px', margin: 0 }}>
                      Strictly blocked by Fabric peer gossip and endorsement policy.
                    </p>
                  </div>
                </div>
              </div>

              {/* Live ERC-20 Token Balances Card */}
              <div style={{ backgroundColor: 'rgba(8, 10, 13, 0.85)', borderRadius: '16px', padding: '24px', border: '1.5px solid rgba(245, 158, 11, 0.3)', marginBottom: '32px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
                  <div>
                    <span className="eyebrow" style={{ fontSize: '0.72rem', marginBottom: '4px' }}>On-Chain Liquidity & Settlement</span>
                    <h4 style={{ color: '#FFFFFF', margin: 0, fontFamily: 'var(--font-serif)', fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Coins size={18} color="var(--gold)" />
                      <span>ERC-20 Token Balances (mychannel / token-erc20)</span>
                    </h4>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span className="badge-verified" style={{ fontSize: '0.74rem' }}>
                      <ShieldCheck size={13} />
                      <span>Fabric Gateway Live</span>
                    </span>
                    <button
                      type="button"
                      onClick={loadTokenBalances}
                      disabled={erc20Data.loading}
                      className="btn-cinema-ghost"
                      style={{ padding: '4px 10px', fontSize: '0.72rem', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                    >
                      <RefreshCw size={12} className={erc20Data.loading ? 'animate-spin' : ''} />
                      <span>Refresh</span>
                    </button>
                  </div>
                </div>

                {erc20Data.error && (
                  <div style={{ marginBottom: '16px', padding: '10px 14px', backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.35)', borderRadius: '8px', color: '#FCA5A5', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <XCircle size={15} style={{ flexShrink: 0 }} />
                    <span>{erc20Data.error}</span>
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                  <div style={{ padding: '16px', borderRadius: '12px', backgroundColor: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(45, 212, 191, 0.3)' }}>
                    <div style={{ fontSize: '0.74rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>
                      Buyer Balance (Org1MSP)
                    </div>
                    <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--fabric-teal)', fontFamily: 'var(--font-mono)' }}>
                      {erc20Data.org1Balance !== null ? Number(erc20Data.org1Balance).toLocaleString() : '—'} <span style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>TOKENS</span>
                    </div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--muted)', marginTop: '4px' }}>
                      Remaining after 950,000 token purchase
                    </div>
                  </div>

                  <div style={{ padding: '16px', borderRadius: '12px', backgroundColor: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
                    <div style={{ fontSize: '0.74rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>
                      Dealer Balance (Org2MSP)
                    </div>
                    <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--gold)', fontFamily: 'var(--font-mono)' }}>
                      {erc20Data.org2Balance !== null ? Number(erc20Data.org2Balance).toLocaleString() : '—'} <span style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>TOKENS</span>
                    </div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--muted)', marginTop: '4px' }}>
                      Credited from CAR001 vehicle settlement
                    </div>
                  </div>

                  <div style={{ padding: '16px', borderRadius: '12px', backgroundColor: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.12)' }}>
                    <div style={{ fontSize: '0.74rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>
                      Total Token Supply
                    </div>
                    <div style={{ fontSize: '1.4rem', fontWeight: 700, color: '#FFFFFF', fontFamily: 'var(--font-mono)' }}>
                      {erc20Data.totalSupply !== null ? Number(erc20Data.totalSupply).toLocaleString() : '—'} <span style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>TOKENS</span>
                    </div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--muted)', marginTop: '4px' }}>
                      Minted across verified channel participants
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
                <Link to="/private-deals" className="btn-cinema-gold">
                  <span>View Private Deals Interface</span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </PageTransition>
  );
}
