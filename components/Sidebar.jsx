"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';

export default function Sidebar() {
  const pathname = usePathname();
  const isActive = (href) => pathname === href;
  const { user } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const checkAdmin = async () => {
      if (!user) return setIsAdmin(false);

      const { data, error } = await supabase
        .from('admins')
        .select('user_id')
        .eq('user_id', user.id)
        .limit(1);

      if (!cancelled) setIsAdmin(!error && data?.length > 0);
    };

    checkAdmin();
    return () => { cancelled = true; };
  }, [user]);

  return (
    <>
      <div className="app-brand">
        Sistema de Diagnóstico<br />
        <span className="brand-highlight">Médico</span>

        {isAdmin && (
          <div style={{ marginTop: "6px" }}>
            <span
              title="Eres Administrador del sistema"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "4px 10px",
                borderRadius: "999px",
                background:
                  "linear-gradient(90deg, rgba(16,185,129,0.18) 0%, rgba(34,197,94,0.18) 100%)",
                color: "#10b981",
                fontSize: "13px",
                fontWeight: 700,
                letterSpacing: "0.2px",
                border: "1px solid rgba(16,185,129,0.45)",
                boxShadow: "0 2px 6px rgba(16,185,129,0.25)",
                backdropFilter: "blur(2px)",
              }}
            >
              🛡️ Admin
            </span>
          </div>
        )}
      </div>

      <nav>
        <Link className={`menu-btn ${isActive("/dashboard") ? "active" : ""}`} href="/dashboard">
          📊 Dashboard
        </Link>

        <Link className={`menu-btn ${isActive("/gestion") ? "active" : ""}`} href="/gestion">
          👥 Pacientes
        </Link>

        <Link className={`menu-btn ${isActive("/diagnosticos") ? "active" : ""}`} href="/diagnosticos">
          🧪 Diagnósticos
        </Link>

        <Link className={`menu-btn ${isActive("/tratamientos") ? "active" : ""}`} href="/tratamientos">
          💊 Tratamientos
        </Link>

        <Link className={`menu-btn ${isActive("/medicos") ? "active" : ""}`} href="/medicos">
          👨‍⚕️ Médicos
        </Link>

        <div style={{ borderTop: "1px solid rgba(255,255,255,0.1)", margin: "16px 0" }} />

        <Link className={`menu-btn ${isActive("/perfil") ? "active" : ""}`} href="/perfil">
          👤 Mi Perfil
        </Link>

        {isAdmin && (
          <Link className={`menu-btn ${isActive("/admin") ? "active" : ""}`} href="/admin">
            🛡️ Admin
          </Link>
        )}
      </nav>
    </>
  );
}
