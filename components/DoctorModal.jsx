"use client";
import React from 'react';

export default function DoctorModal({ open, doctor, onClose }){
  if (!open || !doctor) return null;

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1200 }}>
      <div
        onClick={onClose}
        style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.45)' }}
      />
      <div style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        transform: 'translate(-50%, -50%)',
        width: 'min(720px, 94%)',
        background: 'white',
        borderRadius: 12,
        padding: 24,
        boxShadow: '0 12px 40px rgba(2,6,23,0.3)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h3 style={{ margin: 0 }}>{doctor.nombre} {doctor.apellido}</h3>
          <button onClick={onClose} style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 18 }}>✕</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div>
            <strong>Especialidad</strong>
            <div style={{ marginTop: 6 }}>{doctor.especialidad || '—'}</div>
          </div>
          <div>
            <strong>Cédula</strong>
            <div style={{ marginTop: 6 }}>{doctor.cedula || '—'}</div>
          </div>
          <div>
            <strong>Email</strong>
            <div style={{ marginTop: 6 }}>{doctor.email || '—'}</div>
          </div>
          <div>
            <strong>Teléfono</strong>
            <div style={{ marginTop: 6 }}>{doctor.telefono || '—'}</div>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <strong>Estado</strong>
            <div style={{ marginTop: 6 }}>{doctor.estado}</div>
          </div>
        </div>

        <div style={{ marginTop: 18, textAlign: 'right' }}>
          <button onClick={onClose} className="btn">Cerrar</button>
        </div>
      </div>
    </div>
  );
}
