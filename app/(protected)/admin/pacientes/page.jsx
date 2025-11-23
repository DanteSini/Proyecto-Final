"use client";
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';

export default function AdminPatientsPage(){
  const { user } = useAuth();
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [patients, setPatients] = useState([]);
  const [doctorsMap, setDoctorsMap] = useState({});
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Verificar rol admin
  useEffect(()=>{
    let cancelled = false;
    const verify = async ()=>{
      try{
        if (!user) { setIsAdmin(false); return; }
        const { data, error } = await supabase.from('admins').select('user_id').eq('user_id', user.id).limit(1);
        if (error) throw error;
        if (!cancelled) setIsAdmin(!!(data && data.length > 0));
      }catch(e){ if (!cancelled) setIsAdmin(false); }
      finally{ if (!cancelled) setChecking(false); }
    };
    verify();
    return ()=>{ cancelled = true; };
  }, [user]);

  // Cargar todos los pacientes (admins) vía endpoint server para evitar RLS cliente
  useEffect(()=>{
    if (!isAdmin) return;
    let cancelled = false;
    const fetchAll = async ()=>{
      setLoading(true);
      try{
        const res = await fetch('/api/admin/patients');
        const payload = await res.json();
        if (!res.ok) throw new Error(payload?.error || 'Error cargando pacientes (server)');
        const data = payload.patients || [];
        const docs = payload.doctors || [];
        if (cancelled) return;
        setErrorMsg('');
        setPatients(data);
        const map = {};
        (docs || []).forEach(d => { map[d.user_id] = `${d.nombre || ''}${d.apellido ? ' ' + d.apellido : ''}`.trim(); });
        setDoctorsMap(map);
      }catch(err){
        console.error('Error cargando pacientes para admin (server):', err.message || err);
        // Mostrar mensaje de error en UI para facilitar depuración (p. ej. falta de SERVICE_ROLE_KEY)
        setErrorMsg(err.message || String(err));
      }finally{
        if (!cancelled) setLoading(false);
      }
    };
    fetchAll();
    return ()=>{ cancelled = true; };
  }, [isAdmin]);

  const removePatient = async (id) =>{
    if (!confirm('¿Eliminar este paciente? Esta acción es irreversible.')) return;
    try{
      // Llamar al endpoint server para eliminar el paciente (usa service role key)
      const res = await fetch('/api/admin/patient/delete', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, actor_id: user?.id }),
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload?.error || 'Error al eliminar (server)');
      setPatients(prev => prev.filter(p => p.id !== id));
    }catch(e){
      alert('Error al eliminar: ' + (e.message || e));
    }
  };

  if (checking) return <p>Verificando permisos...</p>;
  if (!isAdmin) return <p>No tienes permisos de administrador.</p>;

  return (
    <div style={{ marginTop: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0 }}>Pacientes (vista Admin)</h2>
        <div>
          <Link className="btn" href="/gestion">Ir a Gestión</Link>
        </div>
      </div>

      <p style={{ color: '#6b7280' }}>Vista global de pacientes. La columna <strong>Doctor</strong> muestra a quién pertenece cada paciente.</p>

      {loading ? <p>Cargando pacientes...</p> : (
        errorMsg ? <p style={{ color: 'crimson' }}>Error cargando pacientes: {errorMsg}</p> : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '1px solid #e6e6e6' }}>
                <th style={{ padding: '8px' }}>Nombre</th>
                <th style={{ padding: '8px' }}>Email</th>
                <th style={{ padding: '8px' }}>Teléfono</th>
                <th style={{ padding: '8px' }}>Doctor</th>
                <th style={{ padding: '8px' }}>Estado</th>
                <th style={{ padding: '8px' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {patients.map(p => (
                <tr key={p.id} style={{ borderBottom: '1px solid rgba(0,0,0,0.04)' }}>
                  <td style={{ padding: '8px' }}>{p.nombre}</td>
                  <td style={{ padding: '8px' }}>{p.email}</td>
                  <td style={{ padding: '8px' }}>{p.telefono}</td>
                  <td style={{ padding: '8px' }}>{doctorsMap[p.user_id] || (p.user_id === user.id ? '— (admin)' : 'Usuario')}</td>
                  <td style={{ padding: '8px' }}>{p.estado}</td>
                  <td style={{ padding: '8px' }}>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <Link className="btn small" href={`/formulario?id=${p.id}&asAdmin=1`}>✏️ Editar</Link>
                      <button className="btn small danger" onClick={() => removePatient(p.id)}>🗑️ Eliminar</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )
      )}
    </div>
  );
}
