"use client";
import React from 'react';

export default function ConfirmModal({ open, title, description, onCancel, onConfirm, confirmLabel = 'Aceptar', cancelLabel = 'Cancelar' }){
  if (!open) return null;

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.45)' }} onClick={onCancel} />
      <div style={{ zIndex: 10000, width: 'min(720px, 92%)', background: 'white', borderRadius: 12, padding: 24, boxShadow: '0 10px 40px rgba(2,6,23,0.3)' }}>
        <h3 style={{ margin: 0, marginBottom: 8 }}>{title}</h3>
        <p style={{ color: '#334155', marginTop: 0 }}>{description}</p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 18 }}>
          <button className="btn" onClick={onCancel}>{cancelLabel}</button>
          <button className="btn primary" onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}
