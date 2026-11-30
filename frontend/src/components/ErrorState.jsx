import React from 'react';
import { AlertCircle, WifiOff, RefreshCw, HelpCircle } from 'lucide-react';

export default function ErrorState({ error, onRetry, title }) {
  const isNetwork = error?.isNetworkError || (typeof error === 'string' && error.toLowerCase().includes('unable to reach'));
  const is404 = error?.notFound;

  return (
    <div
      style={{
        padding: '32px 24px',
        backgroundColor: '#FFFFFF',
        border: `1.5px solid ${isNetwork ? 'var(--color-danger)' : 'var(--color-warning)'}`,
        borderRadius: '16px',
        textAlign: 'center',
        maxWidth: '540px',
        margin: '24px auto',
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.05)',
      }}
      role="alert"
    >
      <div
        style={{
          width: '54px',
          height: '54px',
          borderRadius: '50%',
          backgroundColor: isNetwork ? 'var(--color-danger-bg)' : 'var(--color-warning-bg)',
          color: isNetwork ? 'var(--color-danger)' : 'var(--color-warning)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 16px',
        }}
      >
        {isNetwork ? <WifiOff size={28} /> : <AlertCircle size={28} />}
      </div>

      <h3 style={{ fontSize: '1.25rem', marginBottom: '8px', color: 'var(--color-primary-dark)' }}>
        {title || (isNetwork ? 'Backend Service Offline' : is404 ? 'Vehicle Not Found' : 'Ledger Query Error')}
      </h3>

      <p style={{ fontSize: '0.92rem', color: 'var(--color-text-muted)', marginBottom: '20px', lineHeight: 1.5 }}>
        {error?.message || (typeof error === 'string' ? error : 'An unexpected error occurred while communicating with the blockchain service.')}
      </p>

      {isNetwork && (
        <div
          style={{
            backgroundColor: 'var(--color-ivory)',
            padding: '12px 16px',
            borderRadius: '8px',
            fontSize: '0.8rem',
            color: 'var(--color-text-main)',
            textAlign: 'left',
            marginBottom: '20px',
            border: '1px solid rgba(11, 18, 32, 0.08)',
          }}
        >
          <strong style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-primary-dark)', marginBottom: '4px' }}>
            <HelpCircle size={14} color="var(--color-gold)" /> Troubleshooting VirtualBox Connection:
          </strong>
          <ul style={{ paddingLeft: '18px', margin: 0 }}>
            <li>Verify the backend is running in Ubuntu: <code>node src/server.js</code></li>
            <li>In VirtualBox VM Settings &rarr; Network &rarr; Advanced &rarr; Port Forwarding: add rule <code>Host Port 3000 &rarr; Guest Port 3000</code></li>
            <li>Or check that your browser is using the same network if using Bridged mode.</li>
          </ul>
        </div>
      )}

      {onRetry && (
        <button type="button" onClick={onRetry} className="btn btn-primary btn-sm">
          <RefreshCw size={14} />
          <span>Retry Ledger Query</span>
        </button>
      )}
    </div>
  );
}

