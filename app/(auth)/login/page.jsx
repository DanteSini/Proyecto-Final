"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../../context/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { login } = useAuth();

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;
    
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      router.push('/dashboard');
    } catch (err) {
      setError(err.message || 'Error al iniciar sesión. Verifica tus credenciales.');
    } finally {
      setLoading(false);
    }
  };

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
          <h1 className="login-title">Sistema de Diagnóstico Médico</h1>
          <p className="login-subtitle">Ingresa tus credenciales para acceder al sistema</p>
        </div>
        
        <form className="login-form" onSubmit={onSubmit}>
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
            <label htmlFor="login-email">Correo Electrónico</label>
            <input 
              id="login-email" 
              type="email" 
              placeholder="usuario@ejemplo.com" 
              value={email} 
              onChange={e=>setEmail(e.target.value)} 
              required 
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label htmlFor="login-password">Contraseña</label>
            <input 
              id="login-password" 
              type="password" 
              placeholder="••••••••" 
              value={password} 
              onChange={e=>setPassword(e.target.value)} 
              required 
              disabled={loading}
            />
          </div>
          <div className="form-options">
            <label className="checkbox-label">
              <input type="checkbox" id="remember-me" />
              <span>Recordarme</span>
            </label>
            <a href="#" className="forgot-link">¿Olvidaste tu contraseña?</a>
          </div>
          <button type="submit" className="btn primary btn-login" disabled={loading}>
            {loading ? 'Ingresando...' : 'Ingresar al Sistema'}
          </button>
          
          <div style={{ textAlign: 'center', marginTop: '16px' }}>
            <span style={{ color: '#64748b', fontSize: '14px' }}>
              ¿No tienes cuenta? <Link href="/register" style={{ color: 'var(--accent)', fontWeight: '600' }}>Regístrate aquí</Link>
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
