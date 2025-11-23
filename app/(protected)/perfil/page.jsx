"use client";
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../../context/AuthContext';
import { supabase } from '@/lib/supabase';

export default function PerfilPage() {
  const { user, logout } = useAuth();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [proMessage, setProMessage] = useState('');
  const [proError, setProError] = useState('');

  // Formulario de datos personales (user metadata)
  const [profile, setProfile] = useState({
    nombre: user?.user_metadata?.nombre || '',
    apellido: user?.user_metadata?.apellido || '',
    fecha_nacimiento: user?.user_metadata?.fecha_nacimiento || '',
    telefono: user?.user_metadata?.telefono || ''
  });

  const [passwords, setPasswords] = useState({
    current: '',
    new: '',
    confirm: ''
  });

  // Datos profesionales (tabla doctors)
  const [doctor, setDoctor] = useState({ id: null, especialidad: 'General', cedula: '' });
  const [loadingDoctor, setLoadingDoctor] = useState(true);

  useEffect(() => {
    const fetchDoctor = async () => {
      if (!user?.id) return;
      setLoadingDoctor(true);
      try {
        const { data, error } = await supabase
          .from('doctors')
          .select('id, especialidad, cedula')
          .eq('user_id', user.id)
          .maybeSingle();
        if (error) throw error;
        if (data) {
          setDoctor({ id: data.id, especialidad: data.especialidad || 'General', cedula: data.cedula || '' });
        }
      } catch (e) {
        console.error('Error cargando doctor:', e);
      } finally {
        setLoadingDoctor(false);
      }
    };
    fetchDoctor();
  }, [user?.id]);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    
    if (passwords.new !== passwords.confirm) {
      setError('Las contraseñas nuevas no coinciden');
      return;
    }

    if (passwords.new.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const { error } = await supabase.auth.updateUser({
        password: passwords.new
      });

      if (error) throw error;

      setMessage('¡Contraseña actualizada exitosamente!');
      setPasswords({ current: '', new: '', confirm: '' });
    } catch (err) {
      setError(err.message || 'Error al actualizar contraseña');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const { error } = await supabase.auth.updateUser({
        data: {
          nombre: profile.nombre,
          apellido: profile.apellido,
          fecha_nacimiento: profile.fecha_nacimiento,
          telefono: profile.telefono
        }
      });
      if (error) throw error;
      setMessage('¡Perfil actualizado exitosamente!');
    } catch (err) {
      setError(err.message || 'Error al actualizar el perfil');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateDoctor = async (e) => {
    e.preventDefault();
    setProError('');
    setProMessage('');
    setLoading(true);
    try {
      if (!doctor.especialidad) {
        throw new Error('La especialidad es obligatoria');
      }
      if (!doctor.id) {
        // En caso extremo de no existir (debería existir por ensure), lo creamos
        const { data, error } = await supabase
          .from('doctors')
          .insert([
            {
              user_id: user.id,
              nombre: profile.nombre || user?.user_metadata?.nombre || 'Usuario',
              apellido: profile.apellido || user?.user_metadata?.apellido || '',
              fecha_nacimiento: profile.fecha_nacimiento || user?.user_metadata?.fecha_nacimiento || null,
              email: user.email,
              telefono: profile.telefono || user?.user_metadata?.telefono || '',
              especialidad: doctor.especialidad,
              cedula: doctor.cedula?.trim() ? doctor.cedula.trim().toUpperCase() : null,
              estado: 'activo',
            },
          ])
          .select('id')
          .single();
        if (error) throw error;
        setDoctor((d) => ({ ...d, id: data.id }));
      } else {
        const { error } = await supabase
          .from('doctors')
          .update({ especialidad: doctor.especialidad, cedula: doctor.cedula?.trim() ? doctor.cedula.trim().toUpperCase() : null })
          .eq('id', doctor.id);
        if (error) throw error;
      }
      setProMessage('¡Datos profesionales actualizados!');
    } catch (err) {
      setProError(err.message || 'Error al actualizar datos profesionales');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="view-container">
      <div className="list-header">
        <h2>Mi Perfil</h2>
        <button onClick={logout} className="btn danger">Cerrar Sesión</button>
      </div>

      <div style={{ display: 'grid', gap: '24px', maxWidth: '800px' }}>
        {/* Aviso para completar perfil profesional */}
        {/* Avisos desactivados: la cédula ya no es obligatoria */}
        {/* Datos de perfil */}
        <div className="mockup">
          <h3 className="mockup-title">🧑 Datos Personales</h3>
          <form onSubmit={handleUpdateProfile} className="form">
            <label>Nombre</label>
            <input
              value={profile.nombre}
              onChange={(e)=>setProfile({...profile, nombre: e.target.value})}
              placeholder="Juan"
              required
              disabled={loading}
            />
            <label>Apellido</label>
            <input
              value={profile.apellido}
              onChange={(e)=>setProfile({...profile, apellido: e.target.value})}
              placeholder="Pérez"
              required
              disabled={loading}
            />
            <label>Fecha de Nacimiento</label>
            <input
              type="date"
              value={profile.fecha_nacimiento}
              onChange={(e)=>setProfile({...profile, fecha_nacimiento: e.target.value})}
              required
              disabled={loading}
            />
            <label>Teléfono</label>
            <input
              type="tel"
              value={profile.telefono}
              onChange={(e)=>setProfile({...profile, telefono: e.target.value})}
              placeholder="+52 555 123 4567"
              required
              disabled={loading}
            />
            <div className="form-actions" style={{ marginTop: '12px' }}>
              <button type="submit" className="btn primary" disabled={loading}>
                {loading ? 'Guardando...' : '💾 Guardar Cambios'}
              </button>
            </div>
          </form>
        </div>
        {/* Información del usuario */}
        <div className="mockup">
          <h3 className="mockup-title">👤 Información de la Cuenta</h3>
          <div style={{ padding: '20px' }}>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ 
                display: 'block', 
                fontWeight: '600', 
                marginBottom: '8px',
                color: '#475569'
              }}>
                Correo Electrónico
              </label>
              <div style={{
                padding: '12px 16px',
                background: '#f1f5f9',
                borderRadius: '8px',
                color: '#334155',
                fontWeight: '500'
              }}>
                {user?.email}
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ 
                display: 'block', 
                fontWeight: '600', 
                marginBottom: '8px',
                color: '#475569'
              }}>
                ID de Usuario
              </label>
              <div style={{
                padding: '12px 16px',
                background: '#f1f5f9',
                borderRadius: '8px',
                color: '#64748b',
                fontFamily: 'monospace',
                fontSize: '13px'
              }}>
                {user?.id}
              </div>
            </div>

            <div>
              <label style={{ 
                display: 'block', 
                fontWeight: '600', 
                marginBottom: '8px',
                color: '#475569'
              }}>
                Fecha de Registro
              </label>
              <div style={{
                padding: '12px 16px',
                background: '#f1f5f9',
                borderRadius: '8px',
                color: '#334155'
              }}>
                {user?.created_at ? new Date(user.created_at).toLocaleDateString('es-MX', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                }) : 'No disponible'}
              </div>
            </div>
          </div>
        </div>

        {/* Datos Profesionales */}
        <div className="mockup">
          <h3 className="mockup-title">🩺 Datos Profesionales</h3>

          {proMessage && (
            <div style={{
              margin: '0 20px 16px',
              padding: '12px 16px',
              background: 'rgba(16, 185, 129, 0.1)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              borderRadius: '8px',
              color: '#059669',
              fontSize: '14px'
            }}>
              {proMessage}
            </div>
          )}

          {proError && (
            <div style={{
              margin: '0 20px 16px',
              padding: '12px 16px',
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: '8px',
              color: '#dc2626',
              fontSize: '14px'
            }}>
              {proError}
            </div>
          )}

          <form onSubmit={handleUpdateDoctor} className="form">
            <label>Especialidad</label>
            <input
              value={doctor.especialidad}
              onChange={(e)=>setDoctor({...doctor, especialidad: e.target.value})}
              placeholder="General, Pediatría, Dermatología..."
              required
              disabled={loading || loadingDoctor}
            />
            <label>Cédula Profesional</label>
            <input
              value={doctor.cedula}
              onChange={(e)=>setDoctor({...doctor, cedula: e.target.value.toUpperCase()})}
              placeholder="ABC1234567"
              required
              disabled={loading || loadingDoctor}
            />
            <small style={{ color: '#64748b', fontSize: 12, marginTop: 4, display: 'block' }}>
              Se usará para validar tu identidad profesional.
            </small>
            <div className="form-actions" style={{ marginTop: '12px' }}>
              <button type="submit" className="btn primary" disabled={loading || loadingDoctor}>
                {loading ? 'Guardando...' : '💾 Guardar Profesionales'}
              </button>
            </div>
          </form>
        </div>

        {/* Cambiar contraseña */}
        <div className="mockup">
          <h3 className="mockup-title">🔒 Cambiar Contraseña</h3>
          
          {message && (
            <div style={{
              margin: '20px',
              padding: '12px 16px',
              background: 'rgba(16, 185, 129, 0.1)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              borderRadius: '8px',
              color: '#059669',
              fontSize: '14px'
            }}>
              {message}
            </div>
          )}

          {error && (
            <div style={{
              margin: '20px',
              padding: '12px 16px',
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: '8px',
              color: '#dc2626',
              fontSize: '14px'
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleChangePassword} className="form">
            <label>Nueva Contraseña</label>
            <input
              type="password"
              value={passwords.new}
              onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
              placeholder="Mínimo 6 caracteres"
              required
              minLength={6}
              disabled={loading}
            />

            <label>Confirmar Nueva Contraseña</label>
            <input
              type="password"
              value={passwords.confirm}
              onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
              placeholder="Repetir contraseña"
              required
              minLength={6}
              disabled={loading}
            />

            <div className="form-actions" style={{ marginTop: '20px' }}>
              <button 
                type="button" 
                className="btn" 
                onClick={() => setPasswords({ current: '', new: '', confirm: '' })}
                disabled={loading}
              >
                Cancelar
              </button>
              <button type="submit" className="btn primary" disabled={loading}>
                {loading ? 'Actualizando...' : '💾 Actualizar Contraseña'}
              </button>
            </div>
          </form>
        </div>

        {/* Estadísticas de uso */}
        <div className="mockup">
          <h3 className="mockup-title">📊 Resumen de Actividad</h3>
          <div style={{ padding: '20px' }}>
            <p style={{ color: '#64748b', textAlign: 'center', margin: '20px 0' }}>
              Accede al Dashboard para ver tus estadísticas completas
            </p>
            <div style={{ textAlign: 'center' }}>
              <Link href="/dashboard" className="btn primary">
                Ver Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
