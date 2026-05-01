import React from 'react';
import Button from './Button';

export default function ModalExample({ title, children, onClose }){
  return (
    <div style={{ position: 'fixed', inset: 0, display:'flex', alignItems:'center', justifyContent:'center', zIndex:2000 }}>
      <div style={{ position:'absolute', inset:0, background:'rgba(0,0,0,0.35)'}} onClick={onClose} />
      <div className="card-surface" style={{ width: 720, maxWidth: '95%', zIndex:2001 }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom: 12 }}>
          <h3 style={{ margin:0 }}>{title}</h3>
          <Button variant="ghost" onClick={onClose}>Close</Button>
        </div>
        <div>
          {children}
        </div>
      </div>
    </div>
  );
}
