import React, { useState, useEffect } from 'react';
import { 
  Lock, 
  ShieldAlert, 
  ShieldCheck, 
  KeyRound, 
  AlertTriangle, 
  FileText, 
  CheckCircle2, 
  XCircle, 
  RefreshCw 
} from 'lucide-react';
import PageTransition from '../components/PageTransition';
import Reveal from '../components/Reveal';
import { fetchPrivateDeal, submitPrivateDeal } from '../services/api';

export default function PrivateDeals() {
  const [vehicleId, setVehicleId] = useState('CAR001');
  const [originalPrice, setOriginalPrice] = useState(1000000);
  const [discount, setDiscount] = useState(50000);
  
  // Real existing deal state from backend
  const [existingDeal, setExistingDeal] = useState(null);
  const [loadingDeal, setLoadingDeal] = useState(true);
  const [dealError, setDealError] = useState(null);

  // Form submission state
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(null);
  const [submitError, setSubmitError] = useState(null);

  // Auto-calculated final price
  const finalPrice = Math.max(0, (Number(originalPrice) || 0) - (Number(discount) || 0));

  const loadDeal = async (targetId) => {
    const cleanId = (targetId || vehicleId).trim();
    if (!cleanId) return;

    setLoadingDeal(true);
    setDealError(null);

    const res = await fetchPrivateDeal(cleanId);
    if (res.success && res.deal) {
      setExistingDeal(res.deal);
      // Synchronize form inputs with current on-chain deal
      if (res.deal.originalPrice) setOriginalPrice(res.deal.originalPrice);
      if (res.deal.discount) setDiscount(res.deal.discount);
    } else {
      setExistingDeal(null);
      setDealError(res.message || 'No private deal found for this vehicle.');
    }
    setLoadingDeal(false);
  };

  useEffect(() => {
    loadDeal('CAR001');
  }, []);

  const handleVehicleIdChange = (e) => {
    const val = e.target.value.toUpperCase();
    setVehicleId(val);
    setSubmitSuccess(null);
    setSubmitError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!vehicleId.trim()) return;

    setSubmitting(true);
    setSubmitSuccess(null);
    setSubmitError(null);

    const payload = {
      originalPrice: Number(originalPrice),
      discount: Number(discount),
      finalPrice: Number(finalPrice),
    };

    const res = await submitPrivateDeal(vehicleId.trim(), payload);

    if (res.success) {
      setSubmitSuccess(res.message || 'Private deal submitted to transient field successfully.');
      // Refresh the existing deal from the ledger
      await loadDeal(vehicleId.trim());
    } else {
      setSubmitError(res.message || 'Failed to submit private deal to ledger.');
    }
    setSubmitting(false);
  };

  const isFormValid = 
    Boolean(vehicleId.trim()) && 
    Number(originalPrice) > 0 && 
    Number(discount) >= 0 && 
    Number(finalPrice) > 0 &&
    Number(finalPrice) === Number(originalPrice) - Number(discount);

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
            <span className="eyebrow" style={{ justifyContent: 'center' }}>Private Data Collection (PDC)</span>
            <h1 style={{ fontFamily: 'var(--font-serif)', color: '#FFFFFF', fontSize: 'clamp(2.4rem, 5vw, 3.8rem)', marginTop: '8px', marginBottom: '16px' }}>
              Confidential Vehicle <span className="text-sweep-gold" style={{ fontStyle: 'italic', display: 'inline-block' }}>Deals</span>
            </h1>
            <p style={{ color: 'var(--muted)', fontSize: '1.05rem', maxWidth: '640px', margin: '0 auto', lineHeight: 1.6 }}>
              Authorized transactions between Org1 (Buyer) and Org2 (Dealer) within <code>DealerBuyerPrivateCollection</code>.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Main Section */}
      <section style={{ padding: '64px 0', backgroundColor: 'var(--charcoal)' }}>
        <div className="container" style={{ maxWidth: '820px' }}>
          
          {/* Active Ledger Private Deal Banner (Live Integration) */}
          <Reveal variant="fade-up">
            <div
              style={{
                padding: '24px 28px',
                backgroundColor: 'var(--graphite)',
                borderRadius: '16px',
                border: existingDeal ? '1.5px solid #2DD4BF' : '1.5px solid #F59E0B',
                boxShadow: existingDeal ? '0 0 30px rgba(45, 212, 191, 0.12)' : '0 0 30px rgba(245, 158, 11, 0.12)',
                marginBottom: '36px',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '16px',
              }}
            >
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  backgroundColor: existingDeal ? 'rgba(45, 212, 191, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                  color: existingDeal ? '#2DD4BF' : '#F59E0B',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {loadingDeal ? (
                  <RefreshCw size={22} className="animate-spin" />
                ) : existingDeal ? (
                  <ShieldCheck size={24} />
                ) : (
                  <ShieldAlert size={24} />
                )}
              </div>

              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginBottom: '6px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <h3 style={{ fontSize: '1.15rem', color: '#FFFFFF', margin: 0, fontFamily: 'var(--font-serif)' }}>
                      {loadingDeal 
                        ? 'Querying Private Deal from Ledger...' 
                        : existingDeal 
                        ? `Active Private Deal Record — ${existingDeal.vehicleId}` 
                        : `Private Deal Status — ${vehicleId}`}
                    </h3>
                    <span
                      style={{
                        backgroundColor: existingDeal ? 'rgba(45, 212, 191, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                        color: existingDeal ? '#2DD4BF' : '#F59E0B',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: '4px',
                        textTransform: 'uppercase',
                      }}
                    >
                      {existingDeal ? 'PDC Verified' : 'Collection Query'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => loadDeal(vehicleId)}
                    disabled={loadingDeal}
                    className="btn-cinema-ghost"
                    style={{ padding: '4px 12px', fontSize: '0.74rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                  >
                    <RefreshCw size={12} className={loadingDeal ? 'animate-spin' : ''} />
                    <span>Check Ledger</span>
                  </button>
                </div>

                {existingDeal ? (
                  <>
                    <p style={{ fontSize: '0.9rem', color: 'var(--muted)', lineHeight: 1.6, margin: '0 0 14px' }}>
                      Verified confidential terms stored in <code>DealerBuyerPrivateCollection</code>. Accessible exclusively by Org1 (Buyer) and Org2 (Dealer).
                    </p>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '14px', padding: '14px 18px', backgroundColor: 'rgba(8, 10, 13, 0.55)', borderRadius: '10px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                      <div>
                        <span style={{ fontSize: '0.7rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block' }}>Original Price</span>
                        <span style={{ fontSize: '1.15rem', fontWeight: 700, color: '#FFFFFF', fontFamily: 'var(--font-mono)' }}>
                          ${Number(existingDeal.originalPrice).toLocaleString()}
                        </span>
                      </div>
                      <div>
                        <span style={{ fontSize: '0.7rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block' }}>Discount</span>
                        <span style={{ fontSize: '1.15rem', fontWeight: 700, color: '#F59E0B', fontFamily: 'var(--font-mono)' }}>
                          -${Number(existingDeal.discount).toLocaleString()}
                        </span>
                      </div>
                      <div>
                        <span style={{ fontSize: '0.7rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block' }}>Final Agreed Price</span>
                        <span style={{ fontSize: '1.15rem', fontWeight: 700, color: '#2DD4BF', fontFamily: 'var(--font-mono)' }}>
                          ${Number(existingDeal.finalPrice).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </>
                ) : (
                  <p style={{ fontSize: '0.9rem', color: 'var(--muted)', lineHeight: 1.6, margin: 0 }}>
                    {dealError || `No confidential private deal has been recorded on DealerBuyerPrivateCollection for ${vehicleId}. Submit the proposal below to create one.`}
                  </p>
                )}
              </div>
            </div>
          </Reveal>

          {/* Connected Private Deal Proposal Form */}
          <Reveal variant="scale-in" delay={100}>
            <div
              className="spotlight-card"
              style={{
                padding: '36px',
                position: 'relative',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '24px' }}>
                <div>
                  <span className="eyebrow">Interactive Form</span>
                  <h3 style={{ fontSize: '1.35rem', margin: '4px 0 0', color: '#FFFFFF', fontFamily: 'var(--font-serif)' }}>
                    Create Private Deal Proposal
                  </h3>
                </div>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    backgroundColor: 'rgba(45, 212, 191, 0.15)',
                    color: '#2DD4BF',
                    border: '1px solid rgba(45, 212, 191, 0.4)',
                    padding: '6px 14px',
                    borderRadius: '999px',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                  }}
                >
                  <KeyRound size={13} />
                  <span>Transient Field Enabled (PDC)</span>
                </span>
              </div>

              <form onSubmit={handleSubmit}>
                {/* Row 1: Vehicle Identifier & Collection Target */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '20px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '6px', color: '#CBD5E1' }}>
                      Vehicle Identifier
                    </label>
                    <input
                      type="text"
                      value={vehicleId}
                      onChange={handleVehicleIdChange}
                      placeholder="CAR001"
                      required
                      style={{ 
                        width: '100%', 
                        border: '1px solid rgba(201, 169, 110, 0.4)', 
                        borderRadius: '8px', 
                        padding: '10px 14px', 
                        backgroundColor: 'rgba(8, 10, 13, 0.8)', 
                        color: '#FFFFFF',
                        fontFamily: 'var(--font-mono)',
                        fontWeight: 600,
                        outline: 'none'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '6px', color: '#CBD5E1' }}>
                      Private Collection Target
                    </label>
                    <input
                      type="text"
                      value="DealerBuyerPrivateCollection"
                      readOnly
                      style={{ width: '100%', border: '1px solid rgba(201, 169, 110, 0.3)', borderRadius: '8px', padding: '10px 14px', backgroundColor: 'rgba(8, 10, 13, 0.6)', color: '#CBD5E1' }}
                    />
                  </div>
                </div>

                {/* Row 2: Originating & Counterparty Organizations */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '20px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '6px', color: '#CBD5E1' }}>
                      Originating Organization MSP (Buyer)
                    </label>
                    <input
                      type="text"
                      value="Org1MSP (Buyer)"
                      readOnly
                      style={{ width: '100%', border: '1px solid rgba(201, 169, 110, 0.3)', borderRadius: '8px', padding: '10px 14px', backgroundColor: 'rgba(8, 10, 13, 0.6)', color: '#CBD5E1' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '6px', color: '#CBD5E1' }}>
                      Counterparty Organization MSP (Dealer)
                    </label>
                    <input
                      type="text"
                      value="Org2MSP (Dealer)"
                      readOnly
                      style={{ width: '100%', border: '1px solid rgba(201, 169, 110, 0.3)', borderRadius: '8px', padding: '10px 14px', backgroundColor: 'rgba(8, 10, 13, 0.6)', color: '#CBD5E1' }}
                    />
                  </div>
                </div>

                {/* Row 3: Deal Terms - Original Price, Discount, and Auto-Calculated Final Price */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '20px', marginBottom: '24px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '6px', color: '#CBD5E1' }}>
                      Original Price ($)
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="1000"
                      value={originalPrice}
                      onChange={(e) => setOriginalPrice(e.target.value)}
                      required
                      style={{ 
                        width: '100%', 
                        border: '1px solid rgba(201, 169, 110, 0.4)', 
                        borderRadius: '8px', 
                        padding: '10px 14px', 
                        backgroundColor: 'rgba(8, 10, 13, 0.8)', 
                        color: '#FFFFFF',
                        fontFamily: 'var(--font-mono)'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '6px', color: '#CBD5E1' }}>
                      Confidential Discount ($)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1000"
                      value={discount}
                      onChange={(e) => setDiscount(e.target.value)}
                      required
                      style={{ 
                        width: '100%', 
                        border: '1px solid rgba(201, 169, 110, 0.4)', 
                        borderRadius: '8px', 
                        padding: '10px 14px', 
                        backgroundColor: 'rgba(8, 10, 13, 0.8)', 
                        color: '#F59E0B',
                        fontFamily: 'var(--font-mono)'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '6px', color: '#CBD5E1' }}>
                      Final Settlement ($)
                    </label>
                    <input
                      type="number"
                      value={finalPrice}
                      readOnly
                      style={{ 
                        width: '100%', 
                        border: '1px solid rgba(45, 212, 191, 0.4)', 
                        borderRadius: '8px', 
                        padding: '10px 14px', 
                        backgroundColor: 'rgba(8, 10, 13, 0.6)', 
                        color: '#2DD4BF',
                        fontFamily: 'var(--font-mono)',
                        fontWeight: 700
                      }}
                    />
                  </div>
                </div>

                {/* Success Message Banner */}
                {submitSuccess && (
                  <div
                    style={{
                      padding: '12px 16px',
                      backgroundColor: 'rgba(45, 212, 191, 0.12)',
                      border: '1px solid rgba(45, 212, 191, 0.35)',
                      borderRadius: '8px',
                      color: '#2DD4BF',
                      fontSize: '0.88rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      marginBottom: '20px',
                    }}
                  >
                    <CheckCircle2 size={18} flexShrink={0} />
                    <span>{submitSuccess}</span>
                  </div>
                )}

                {/* Error Message Banner */}
                {submitError && (
                  <div
                    style={{
                      padding: '12px 16px',
                      backgroundColor: 'rgba(239, 68, 68, 0.12)',
                      border: '1px solid rgba(239, 68, 68, 0.35)',
                      borderRadius: '8px',
                      color: '#FCA5A5',
                      fontSize: '0.88rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      marginBottom: '20px',
                    }}
                  >
                    <AlertTriangle size={18} flexShrink={0} />
                    <span>{submitError}</span>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  className="btn-cinema-gold"
                  disabled={submitting || !isFormValid}
                  style={{ 
                    width: '100%', 
                    cursor: (submitting || !isFormValid) ? 'not-allowed' : 'pointer',
                    opacity: (submitting || !isFormValid) ? 0.6 : 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px'
                  }}
                >
                  {submitting && <RefreshCw size={15} className="animate-spin" />}
                  <span>{submitting ? 'Submitting to Transient Field...' : 'Submit Private Deal to Transient Field'}</span>
                </button>
              </form>
            </div>
          </Reveal>

          {/* Access Control Reference Table */}
          <Reveal variant="fade-up" delay={200}>
            <div style={{ marginTop: '36px', backgroundColor: 'var(--graphite)', borderRadius: '16px', padding: '28px', border: '1px solid rgba(201, 169, 110, 0.25)' }}>
              <h4 style={{ fontSize: '1rem', marginBottom: '16px', color: 'var(--gold)', fontFamily: 'var(--font-serif)' }}>
                Verified Access Control Matrix
              </h4>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1.5px solid rgba(201, 169, 110, 0.3)', textAlign: 'left' }}>
                    <th style={{ padding: '10px 8px', color: 'var(--muted)' }}>Organization</th>
                    <th style={{ padding: '10px 8px', color: 'var(--muted)' }}>MSP Identifier</th>
                    <th style={{ padding: '10px 8px', color: 'var(--muted)' }}>Role</th>
                    <th style={{ padding: '10px 8px', color: 'var(--muted)' }}>Collection Access</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '12px 8px', fontWeight: 600, color: '#FFFFFF' }}>Org1</td>
                    <td style={{ padding: '12px 8px', color: '#CBD5E1' }}><code>Org1MSP</code></td>
                    <td style={{ padding: '12px 8px', color: '#CBD5E1' }}>Buyer</td>
                    <td style={{ padding: '12px 8px', color: 'var(--fabric-teal)', fontWeight: 600 }}>Allowed (Read/Write)</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '12px 8px', fontWeight: 600, color: '#FFFFFF' }}>Org2</td>
                    <td style={{ padding: '12px 8px', color: '#CBD5E1' }}><code>Org2MSP</code></td>
                    <td style={{ padding: '12px 8px', color: '#CBD5E1' }}>Dealer</td>
                    <td style={{ padding: '12px 8px', color: 'var(--fabric-teal)', fontWeight: 600 }}>Allowed (Read/Write)</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '12px 8px', fontWeight: 600, color: '#FFFFFF' }}>Org3</td>
                    <td style={{ padding: '12px 8px', color: '#CBD5E1' }}><code>Org3MSP</code></td>
                    <td style={{ padding: '12px 8px', color: '#CBD5E1' }}>Third Party</td>
                    <td style={{ padding: '12px 8px', color: '#EF4444', fontWeight: 600 }}>Denied (Tested & Enforced)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Reveal>
        </div>
      </section>
    </PageTransition>
  );
}
