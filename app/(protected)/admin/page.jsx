"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';

export default function AdminPage(){
  const { user } = useAuth();
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const verify = async () => {
      try {
        if (!user) { setIsAdmin(false); return; }
        const { data, error } = await supabase
          .from('admins')
          .select('user_id')
          .eq('user_id', user.id)
          .limit(1);
        if (error) throw error;
        if (!cancelled) {
          const ok = !!(data && data.length > 0);
          setIsAdmin(ok);
          setChecking(false);
          if (!ok) router.replace('/dashboard');
        }
      } catch (e) {
        if (!cancelled) {
          setIsAdmin(false);
          setChecking(false);
          router.replace('/dashboard');
        }
      }
    };
    verify();
    return () => { cancelled = true; };
  }, [user, router]);

  if (checking) return null;
  if (!isAdmin) return null;

  return (
    <div className="view-container">
      {/* Hero de cabecera con alto contraste */}
      <div style={{
        background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
        color: 'white',
        borderRadius: '20px',
        padding: '28px 24px',
        boxShadow: '0 12px 28px rgba(59,130,246,0.25)',
        border: '1px solid rgba(255,255,255,0.25)'
      }}>
        <h2 style={{ margin: 0, fontWeight: 800, letterSpacing: '0.2px' }}>Panel de Administración</h2>
        <p style={{ margin: '8px 0 0 0', opacity: 0.95 }}>Accesos y configuración avanzada del sistema.</p>
      </div>

      {/* Tarjetas de contenido */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '16px',
        marginTop: '16px'
      }}>
        <div style={{
          background: 'rgba(255,255,255,0.98)',
          borderRadius: '16px',
          border: '2px solid rgba(59, 130, 246, 0.1)',
          boxShadow: '0 8px 22px rgba(31,38,135,0.12)',
          padding: '20px'
        }}>
          <h3 style={{ marginTop: 0, marginBottom: '8px', color: '#1e293b' }}>Gestión de accesos</h3>
          <p style={{ marginTop: 0, color: '#475569' }}>Control de administradores del sistema. Próximamente: alta/baja desde UI y bitácora.</p>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <Link className="btn" href="/perfil">Ir a mi perfil</Link>
            <Link className="btn primary" href="/gestion">Ir a pacientes</Link>
            <Link className="btn" href="/admin/pacientes">Ver pacientes (Admin)</Link>
          </div>
        </div>
        <div style={{
          background: 'rgba(255,255,255,0.98)',
          borderRadius: '16px',
          border: '2px solid rgba(59, 130, 246, 0.1)',
          boxShadow: '0 8px 22px rgba(31,38,135,0.12)',
          padding: '20px'
        }}>
          <h3 style={{ marginTop: 0, marginBottom: '8px', color: '#1e293b' }}>Estado del sistema</h3>
          <ul style={{ margin: 0, paddingLeft: '18px', color: '#475569' }}>
            <li>RLS activo en entidades principales</li>
            <li>Autenticación Supabase operativa</li>
            <li>UI sin scroll/cortes (layout estabilizado)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
