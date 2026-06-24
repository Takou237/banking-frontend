// src/components/UI.jsx
import { useEffect } from 'react';

const s = {
  btn: {
    base: {
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      gap: 8, padding: '10px 22px', borderRadius: 'var(--r-sm)',
      fontFamily: 'var(--f-body)', fontSize: 14, fontWeight: 600,
      border: 'none', transition: 'all 0.18s ease', whiteSpace: 'nowrap',
    },
    primary: { background: 'var(--c-gold)', color: '#0B0F1A' },
    ghost: { background: 'transparent', color: 'var(--c-gold)', border: '1px solid var(--c-gold)' },
    danger: { background: 'var(--c-red)', color: '#fff' },
    sm: { padding: '6px 14px', fontSize: 13 },
  },
};

export function Btn({ variant = 'primary', size, onClick, children, disabled, type = 'button', style }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{
        ...s.btn.base,
        ...s.btn[variant],
        ...(size === 'sm' ? s.btn.sm : {}),
        opacity: disabled ? 0.5 : 1,
        ...style,
      }}
    >
      {children}
    </button>
  );
}

export function Input({ label, error, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label && (
        <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--c-muted)', letterSpacing: '0.04em' }}>
          {label.toUpperCase()}
        </label>
      )}
      <input
        {...props}
        style={{
          background: 'var(--c-surface2)',
          border: `1px solid ${error ? 'var(--c-red)' : 'var(--c-border)'}`,
          borderRadius: 'var(--r-sm)',
          color: 'var(--c-text)',
          padding: '10px 14px',
          fontSize: 14,
          outline: 'none',
          transition: 'border-color 0.15s',
          width: '100%',
        }}
        onFocus={e => e.target.style.borderColor = 'var(--c-gold)'}
        onBlur={e => e.target.style.borderColor = error ? 'var(--c-red)' : 'var(--c-border)'}
      />
      {error && <span style={{ fontSize: 12, color: 'var(--c-red)' }}>{error}</span>}
    </div>
  );
}

export function Card({ children, style }) {
  return (
    <div style={{
      background: 'var(--c-surface)',
      border: '1px solid var(--c-border)',
      borderRadius: 'var(--r-md)',
      padding: 24,
      ...style,
    }}>
      {children}
    </div>
  );
}

export function Spinner({ size = 20 }) {
  return (
    <div style={{
      width: size, height: size,
      border: `2px solid var(--c-border)`,
      borderTopColor: 'var(--c-gold)',
      borderRadius: '50%',
      animation: 'spin 0.7s linear infinite',
      flexShrink: 0,
    }} />
  );
}

export function Badge({ type }) {
  const map = {
    depot:    { label: 'Dépôt',    color: 'var(--c-green)' },
    retrait:  { label: 'Retrait',  color: 'var(--c-red)'   },
    virement: { label: 'Virement', color: 'var(--c-blue)'  },
  };
  const { label, color } = map[type] || { label: type, color: 'var(--c-muted)' };
  return (
    <span style={{
      display: 'inline-block', padding: '2px 10px', borderRadius: 999,
      fontSize: 12, fontWeight: 600, color,
      background: color + '22', border: `1px solid ${color}44`,
    }}>
      {label}
    </span>
  );
}

export function Toast({ message, type = 'success', onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div style={{
      position: 'fixed', bottom: 24, right: 24, zIndex: 9999,
      background: type === 'error' ? 'var(--c-red)' : 'var(--c-green)',
      color: '#fff', padding: '12px 20px', borderRadius: 'var(--r-sm)',
      fontWeight: 500, fontSize: 14, boxShadow: 'var(--shadow)',
      animation: 'fadeIn 0.25s ease',
      maxWidth: 320,
    }}>
      {message}
    </div>
  );
}

export function Divider({ label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '8px 0' }}>
      <div style={{ flex: 1, height: 1, background: 'var(--c-border)' }} />
      {label && <span style={{ fontSize: 12, color: 'var(--c-muted)' }}>{label}</span>}
      <div style={{ flex: 1, height: 1, background: 'var(--c-border)' }} />
    </div>
  );
}

export function Modal({ title, onClose, children }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 16,
    }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{
        background: 'var(--c-surface)',
        border: '1px solid var(--c-border)',
        borderRadius: 'var(--r-lg)',
        padding: 32, width: '100%', maxWidth: 460,
        animation: 'fadeIn 0.2s ease',
        boxShadow: 'var(--shadow)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 style={{ fontFamily: 'var(--f-display)', fontSize: 20, fontWeight: 600 }}>{title}</h2>
          <button onClick={onClose} style={{
            background: 'none', border: 'none', color: 'var(--c-muted)',
            fontSize: 22, lineHeight: 1, padding: 4,
          }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}
