"use client";
import { useMemo } from 'react';
import { usePatients } from '../../../context/PatientsContext';
import { useDoctors } from '../../../context/DoctorsContext';
import { useAuth } from '../../../context/AuthContext';

export default function DashboardPage() {
  const { patients, loading: loadingPatients } = usePatients();
  const { doctors, loading: loadingDoctors } = useDoctors();
  const { user, logout } = useAuth();
  
  // Nombre mostrado: si existe algún médico registrado por el usuario, usar nombre + apellido; si no, usar el prefijo del email
  const userName = useMemo(() => {
    const meta = user?.user_metadata || {};
    if (meta?.nombre) {
      return `${meta.nombre}${meta.apellido ? ' ' + meta.apellido : ''}`;
    }
    const byEmail = doctors.find(d => d.email === user?.email);
    const candidate = byEmail || doctors[0];
    if (candidate?.nombre) {
      return `${candidate.nombre}${candidate.apellido ? ' ' + candidate.apellido : ''}`;
    }
    return user?.email?.split('@')[0] || 'Usuario';
  }, [doctors, user]);

  // Calcular estadísticas reales
  const stats = useMemo(() => {
    const activos = patients.filter(p => p.estado === 'activo').length;
    const enTratamiento = patients.filter(p => p.estado === 'tratamiento').length;
    const inactivos = patients.filter(p => p.estado === 'inactivo').length;
    const medicosActivos = doctors.filter(d => d.estado === 'activo').length;
    
    return {
      total: patients.length,
      activos,
      enTratamiento,
      inactivos,
      medicos: doctors.length,
      medicosActivos
    };
  }, [patients, doctors]);

  return (
    <div className="view-container">
      <div className="topbar">
        <div className="brand">Dashboard</div>
        <div className="user">
          <span>Bienvenido, <strong>{userName}</strong></span>
          <button className="link" onClick={logout}>Cerrar sesión</button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-value">{loadingPatients ? '...' : stats.total}</div>
          <div className="stat-label">Total Pacientes</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">👨‍⚕️</div>
          <div className="stat-value">{loadingDoctors ? '...' : stats.medicos}</div>
          <div className="stat-label">Médicos</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">💊</div>
          <div className="stat-value">{loadingPatients ? '...' : stats.enTratamiento}</div>
          <div className="stat-label">En Tratamiento</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-value">{loadingPatients ? '...' : stats.activos}</div>
          <div className="stat-label">Activos</div>
        </div>
      </div>
    </div>
  );
}
