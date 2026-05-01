import React from 'react';

export default function Input({ label, ...props }){
  return (
    <label style={{ display: 'block' }}>
      {label && <div style={{ marginBottom: 6, fontSize: 13, color: 'var(--color-muted)' }}>{label}</div>}
      <input className="input-surface" {...props} />
    </label>
  );
}
