"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../../context/AuthContext';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [fechaNacimiento, setFechaNacimiento] = useState('');
  const [telefono, setTelefono] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { register } = useAuth();

  const onSubmit = async (e) => {
    e.preventDefault();
    
    if (!email || !nombre || !apellido || !fechaNacimiento || !telefono || !password || !confirmPassword) {
      setError('Todos los campos son obligatorios');
      return;
    }

    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }
    
    setError('');
    setLoading(true);

    try {
      await register(email, password, {
        nombre,
        apellido,
        fecha_nacimiento: fechaNacimiento,
        telefono
      });
      setSuccess(true);
      setTimeout(() => {
        router.push('/login');
      }, 3000);
    } catch (err) {
      setError(err.message || 'Error al registrar usuario. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="login-container">
        <div className="login-card">
          <div className="login-header">
            <div className="login-icon" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" fill="white"/>
              </svg>
            </div>
            <h1 className="login-title">¡Registro Exitoso!</h1>
            <p className="login-subtitle">
              Revisa tu correo electrónico para confirmar tu cuenta.
              Serás redirigido al inicio de sesión en unos segundos...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="login-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z" fill="currentColor" opacity="0.3"/>
              <path d="M12 11c1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3 1.34 3 3 3zm0 1c-2 0-6 1-6 3v1h12v-1c0-2-4-3-6-3z" fill="currentColor"/>
            </svg>
          </div>
          <h1 className="login-title">Crear Cuenta Nueva</h1>
          <p className="login-subtitle">Completa los datos para registrarte en el sistema</p>
        </div>
        
        <form className="login-form" onSubmit={onSubmit}>
          <div className="form-group">
            <label htmlFor="nombre">Nombre</label>
            <input
              id="nombre"
              type="text"
              placeholder="Juan"
              value={nombre}
              onChange={e=>setNombre(e.target.value)}
              required
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label htmlFor="apellido">Apellido</label>
            <input
              id="apellido"
              type="text"
              placeholder="Pérez"
              value={apellido}
              onChange={e=>setApellido(e.target.value)}
              required
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label htmlFor="fecha-nac">Fecha de Nacimiento</label>
            <input
              id="fecha-nac"
              type="date"
              value={fechaNacimiento}
              onChange={e=>setFechaNacimiento(e.target.value)}
              required
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label htmlFor="telefono">Teléfono</label>
            <input
              id="telefono"
              type="tel"
              placeholder="+52 555 123 4567"
              value={telefono}
              onChange={e=>setTelefono(e.target.value)}
              required
              disabled={loading}
            />
          </div>
          {error && (
            <div className="error-message" style={{
              padding: '12px 16px',
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: '8px',
              color: '#dc2626',
              fontSize: '14px',
              marginBottom: '16px'
            }}>
              {error}
            </div>
          )}
          
          <div className="form-group">
            <label htmlFor="register-email">Correo Electrónico</label>
            <input 
              id="register-email" 
              type="email" 
              placeholder="usuario@ejemplo.com" 
              value={email} 
              onChange={e=>setEmail(e.target.value)} 
              required 
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label htmlFor="register-password">Contraseña</label>
            <input 
              id="register-password" 
              type="password" 
              placeholder="••••••••" 
              value={password} 
              onChange={e=>setPassword(e.target.value)} 
              required 
              disabled={loading}
              minLength={6}
            />
            <small style={{ color: '#64748b', fontSize: '12px', marginTop: '4px', display: 'block' }}>
              Mínimo 6 caracteres
            </small>
          </div>
          <div className="form-group">
            <label htmlFor="confirm-password">Confirmar Contraseña</label>
            <input 
              id="confirm-password" 
              type="password" 
              placeholder="••••••••" 
              value={confirmPassword} 
              onChange={e=>setConfirmPassword(e.target.value)} 
              required 
              disabled={loading}
              minLength={6}
            />
          </div>
          
          <button type="submit" className="btn primary btn-login" disabled={loading}>
            {loading ? 'Registrando...' : 'Crear Cuenta'}
          </button>
          
          <div style={{ textAlign: 'center', marginTop: '16px' }}>
            <span style={{ color: '#64748b', fontSize: '14px' }}>
              ¿Ya tienes cuenta? <Link href="/login" style={{ color: 'var(--accent)', fontWeight: '600' }}>Inicia sesión aquí</Link>
            </span>
          </div>
        </form>
        
        <div className="login-footer">
          <p>Sistema Médico v3.0 · Supabase</p>
        </div>
      </div>
    </div>
  );
}
