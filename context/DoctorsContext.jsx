"use client";
import { createContext, useContext, useMemo, useState, useCallback, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from './AuthContext';

const DoctorsCtx = createContext(null);

export function DoctorsProvider({ children }){
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastFetchedAt, setLastFetchedAt] = useState(null);
  const [pinnedStates, setPinnedStates] = useState({});
  const [isAdmin, setIsAdmin] = useState(false);
  const { user } = useAuth();
  const fetchTimerRef = useRef(null);

  // Cargar médicos del usuario autenticado
  const fetchDoctors = useCallback(async () => {
    if (!user) {
      setDoctors([]);
      setLoading(false);
      return;
    }

    try {
      // Comprobar si es admin
      const { data: adminCheck, error: adminErr } = await supabase.from('admins').select('user_id').eq('user_id', user.id).limit(1);
      if (!adminErr && adminCheck && adminCheck.length > 0) {
        setIsAdmin(true);
    // Pedir listados al endpoint server para evitar RLS.
    // Añadimos query param timestamp para evitar cualquier cache intermedio.
  const res = await fetch(`/api/admin/doctors?t=${Date.now()}`, { cache: 'no-store' });
        const payload = await res.json();
        if (!res.ok) throw new Error(payload?.error || 'Error cargando médicos (server)');
        // En modo admin preferimos SIEMPRE la verdad del servidor (sin pins)
        const serverDocs = payload.doctors || [];
  console.debug('[DoctorsContext] fetchDoctors (admin) serverDocs:', serverDocs);
  setDoctors(serverDocs);
        setLastFetchedAt(new Date().toISOString());
        return;
      } else {
        setIsAdmin(false);
      }

      const { data, error } = await supabase
        .from('doctors')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      const serverDocs = data || [];
  console.debug('[DoctorsContext] fetchDoctors (user) serverDocs:', serverDocs);
  setDoctors(serverDocs);
      setLastFetchedAt(new Date().toISOString());
    } catch (error) {
      console.error('Error al cargar médicos:', error.message || error);
      setDoctors([]);
    } finally {
      setLoading(false);
    }
  }, [user, pinnedStates]);

  // Cargar médicos cuando el usuario cambie
  useEffect(() => {
    fetchDoctors();
  }, [fetchDoctors]);

  // Agregar médico
  const addDoctor = useCallback(async (doctorData) => {
    if (!user) throw new Error('Usuario no autenticado');

    const { data, error } = await supabase
      .from('doctors')
      .insert([{ 
        user_id: user.id,
        nombre: doctorData.nombre,
        apellido: doctorData.apellido || null,
        fecha_nacimiento: doctorData.fecha_nacimiento || null,
        especialidad: doctorData.especialidad,
        cedula: doctorData.cedula?.trim() ? doctorData.cedula.trim().toUpperCase() : null,
        email: doctorData.email,
        telefono: doctorData.telefono,
        estado: doctorData.estado
      }])
      .select()
      .single();

    if (error) throw error;
    // Añadir inmediatamente al estado local para UX responsiva
    setDoctors(prev => [data, ...prev]);

    // Si el usuario es admin, la lista en la UI se carga desde el endpoint server
    // (createServerSupabaseClient) y puede sobrescribir el estado local con datos
    // que aún no incluyen el nuevo registro. Forzamos una recarga breve después
    // para sincronizar la vista con el servidor.
    try {
      if (isAdmin) {
        if (fetchTimerRef.current) clearTimeout(fetchTimerRef.current);
        fetchTimerRef.current = setTimeout(() => {
          try {
            fetchDoctors();
          } catch (e) {
            console.debug('[DoctorsContext] fetchDoctors after addDoctor failed:', e && e.message);
          } finally {
            fetchTimerRef.current = null;
          }
        }, 200);
      }
    } catch (e) {
      console.debug('[DoctorsContext] addDoctor post-sync error:', e && e.message);
    }

    return data;
  }, [user, isAdmin, fetchDoctors]);

  // Actualizar médico
  const updateDoctor = useCallback(async (doctorId, doctorData) => {
    if (!user) throw new Error('Usuario no autenticado');

    // Si el usuario es admin, delegamos la actualización al endpoint server
    if (isAdmin) {
      const res = await fetch('/api/admin/doctor/update', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: doctorId, data: doctorData, actor_id: user.id })
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload?.error || 'Error actualizando médico (server)');
      const updated = payload.doctor;
      // El endpoint puede devolver un solo objeto o un array (cuando se actualiza estado para todos los registros del mismo user_id)
      if (Array.isArray(updated)) {
        const map = new Map(updated.map(u => [u.id, u]));
        setDoctors(prev => prev.map(d => map.has(d.id) ? map.get(d.id) : d));
      } else {
        setDoctors(prev => prev.map(d => d.id === doctorId ? updated : d));
      }
      console.debug('[DoctorsContext] updateDoctor applied local update:', { doctorId, updated });
      // Si se activó un médico, eliminar cualquier pin temporal que lo mantenga como 'inactivo'
      // En modo admin no gestionamos pins; el servidor manda la verdad.
  // Forzar recarga desde servidor para evitar mostrar datos stale.
  // Ejecutar con un pequeño delay para que cualquier setState previo se aplique.
  if (fetchTimerRef.current) clearTimeout(fetchTimerRef.current);
  fetchTimerRef.current = setTimeout(() => { try { fetchDoctors(); } catch (e) { /* ignore */ } finally { fetchTimerRef.current = null; } }, 100);
      return updated;
    }

    const { data, error } = await supabase
      .from('doctors')
      .update({
        nombre: doctorData.nombre,
        apellido: doctorData.apellido || null,
        fecha_nacimiento: doctorData.fecha_nacimiento || null,
        especialidad: doctorData.especialidad,
        cedula: doctorData.cedula?.trim() ? doctorData.cedula.trim().toUpperCase() : null,
        email: doctorData.email,
        telefono: doctorData.telefono,
        estado: doctorData.estado
      })
      .eq('id', doctorId)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error) throw error;
    setDoctors(prev => prev.map(d => d.id === doctorId ? data : d));
    return data;
  }, [user, isAdmin]);

  // Eliminar médico
  const removeDoctor = useCallback(async (doctorId) => {
    if (!user) throw new Error('Usuario no autenticado');

    const { error } = await supabase
      .from('doctors')
      .delete()
      .eq('id', doctorId)
      .eq('user_id', user.id);

    if (error) throw error;
    setDoctors(prev => prev.filter(d => d.id !== doctorId));
  }, [user]);

  // Inactivar médico (soft-delete). Si es admin, delegar al endpoint server.
  const inactivateDoctor = useCallback(async (doctorId) => {
    if (!user) throw new Error('Usuario no autenticado');

    if (isAdmin) {
      const res = await fetch('/api/admin/doctor/inactivate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: doctorId, actor_id: user.id })
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload?.error || 'Error inactivando médico (server)');
      const updated = payload.doctor;
      // El endpoint devuelve los rows actualizados (array). Acomodamos la actualización localmente.
      if (Array.isArray(updated)) {
        const map = new Map(updated.map(u => [u.id, u]));
        setDoctors(prev => prev.map(d => map.has(d.id) ? map.get(d.id) : d));
      } else {
        setDoctors(prev => prev.map(d => d.id === doctorId ? updated : d));
      }
      // En modo admin no aplicamos pins; la UI confía en la respuesta del server
  // Forzar recarga desde servidor para evitar mostrar datos stale.
  if (fetchTimerRef.current) clearTimeout(fetchTimerRef.current);
  fetchTimerRef.current = setTimeout(() => { try { fetchDoctors(); } catch (e) { /* ignore */ } finally { fetchTimerRef.current = null; } }, 100);
      return updated;
    }

    const { data, error } = await supabase
      .from('doctors')
      .update({ estado: 'inactivo' })
      .eq('id', doctorId)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error) throw error;
    setPinnedStates(prev => ({ ...prev, [doctorId]: { estado: 'inactivo', until: Date.now() + 5000 } }));
    setDoctors(prev => prev.map(d => d.id === doctorId ? data : d));
    return data;
  }, [user, isAdmin]);

  const value = useMemo(()=>({ 
    doctors, 
    addDoctor, 
    updateDoctor, 
    removeDoctor, 
    inactivateDoctor,
    loading,
    isAdmin,
    refetch: fetchDoctors,
    pinnedStates,
    lastFetchedAt
  }), [doctors, addDoctor, updateDoctor, removeDoctor, loading, isAdmin, fetchDoctors]);
  
  return <DoctorsCtx.Provider value={value}>{children}</DoctorsCtx.Provider>;
}

export function useDoctors(){
  const ctx = useContext(DoctorsCtx);
  if (!ctx) throw new Error('useDoctors must be used within DoctorsProvider');
  return ctx;
}
