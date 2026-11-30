import React, { useState } from 'react';
import { Search, Loader2, Sparkles, AlertCircle } from 'lucide-react';

export default function VehicleSearch({ onSearch, isLoading = false, initialValue = '' }) {
  const [searchTerm, setSearchTerm] = useState(initialValue);
  const [validationError, setValidationError] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const clean = searchTerm.trim();
    if (!clean) {
      setValidationError('Please enter a vehicle ID (e.g., CAR001).');
      return;
    }
    setValidationError('');
    onSearch(clean);
  };

  const handleQuickSelect = (id) => {
    setSearchTerm(id);
    setValidationError('');
    onSearch(id);
  };

  return (
    <div style={{ width: '100%', maxWidth: '640px', margin: '0 auto' }}>
      <form
        onSubmit={handleSubmit}
        role="search"
        aria-label="Search vehicle by ledger ID"
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          backgroundColor: 'rgba(8, 10, 13, 0.95)',
          borderRadius: '8px',
          border: '1px solid rgba(201, 169, 110, 0.35)',
          overflow: 'hidden',
          boxShadow: isFocused ? '0 0 20px rgba(201, 169, 110, 0.25)' : 'none',
          transition: 'box-shadow 0.3s ease, border-color 0.3s ease',
        }}
      >
        <span style={{ padding: '0 16px', color: 'var(--gold)', display: 'flex', alignItems: 'center' }} aria-hidden="true">
          <Search size={20} />
        </span>

        <input
          type="text"
          value={searchTerm}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            if (validationError) setValidationError('');
          }}
          placeholder="Search by Vehicle ID (e.g. CAR001)..."
          disabled={isLoading}
          aria-label="Vehicle Identification Number or ID"
          autoComplete="off"
          spellCheck="false"
          style={{
            flex: 1,
            padding: '14px 8px 14px 0',
            backgroundColor: 'transparent',
            border: 'none',
            color: '#FFFFFF',
            fontFamily: 'monospace',
            fontSize: '0.98rem',
            outline: 'none',
          }}
        />

        <button
          type="submit"
          className="btn-cinema-gold"
          style={{ borderRadius: '0', padding: '14px 24px', border: 'none' }}
          disabled={isLoading}
          aria-label="Query vehicle on Hyperledger Fabric"
        >
          {isLoading ? (
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Loader2 size={16} className="animate-spin" />
              <span>Verifying…</span>
            </span>
          ) : (
            <span>Query Ledger</span>
          )}
        </button>

        {/* Gold Underline Growing from Center on Focus */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '2px',
            backgroundColor: 'var(--gold)',
            transform: isFocused ? 'scaleX(1)' : 'scaleX(0)',
            transformOrigin: 'center',
            transition: 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
            boxShadow: '0 0 8px var(--gold)',
          }}
        />

        {/* Loading Progress Line running along bottom */}
        {isLoading && (
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: '2px',
              background: 'linear-gradient(90deg, transparent, var(--gold), transparent)',
              animation: 'marqueeScroll 1s linear infinite',
            }}
          />
        )}
      </form>

      {validationError && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            color: '#EF4444',
            fontSize: '0.84rem',
            marginTop: '8px',
            paddingLeft: '4px',
            fontWeight: 500,
          }}
          role="alert"
        >
          <AlertCircle size={14} />
          <span>{validationError}</span>
        </div>
      )}

      {/* Honest Search Helper Notice */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          marginTop: '12px',
          padding: '0 4px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem', color: '#CBD5E1' }}>
          <Sparkles size={14} color="var(--gold)" />
          <span>Genesis test asset:</span>
          <button
            type="button"
            onClick={() => handleQuickSelect('CAR001')}
            style={{
              background: 'rgba(201, 169, 110, 0.2)',
              border: '1px solid var(--gold)',
              color: '#FFFFFF',
              fontWeight: 600,
              fontSize: '0.8rem',
              padding: '3px 10px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontFamily: 'monospace',
              letterSpacing: '0.02em',
            }}
          >
            CAR001 (Genesis Key)
          </button>
        </div>

        <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
          Target contract: <code>ReadVehicle(id)</code>
        </span>
      </div>
    </div>
  );
}
