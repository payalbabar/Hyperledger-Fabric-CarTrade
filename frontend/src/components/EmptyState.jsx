import React from 'react';
import { Search, ShieldAlert } from 'lucide-react';

export default function EmptyState({ title = 'No Vehicle Found', message = 'Try searching with an existing ledger ID such as CAR001.', icon: CustomIcon, action }) {
  const Icon = CustomIcon || Search;

  return (
    <div
      style={{
        padding: '48px 24px',
        textAlign: 'center',
        maxWidth: '480px',
        margin: '32px auto',
        backgroundColor: '#FFFFFF',
        borderRadius: '16px',
        border: '1px dashed rgba(201, 169, 97, 0.4)',
      }}
    >
      <div
        style={{
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          backgroundColor: 'var(--color-gold-muted)',
          color: 'var(--color-gold)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 16px',
        }}
      >
        <Icon size={26} />
      </div>

      <h3 style={{ fontSize: '1.25rem', color: 'var(--color-primary-dark)', marginBottom: '8px' }}>
        {title}
      </h3>

      <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', lineHeight: 1.5, marginBottom: action ? '20px' : 0 }}>
        {message}
      </p>

      {action && <div>{action}</div>}
    </div>
  );
}

