"use client";
import { createContext, useContext, useMemo, useState, useCallback, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from './AuthContext';

const PatientsCtx = createContext(null);

export function PatientsProvider({ children }){
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  // Cargar pacientes del usuario autenticado
  const fetchPatients = useCallback(async () => {
    // Intentar usar el user del contexto; si no está disponible (p. ej. tras reload),
    // probar getUser() como fallback para recuperar el id desde storage.
    let ownerId = user?.id || null;

    if (!ownerId) {
      try {
        const { data: userData } = await supabase.auth.getUser();
        if (userData?.user) ownerId = userData.user.id;
      } catch (e) {
        console.warn('PatientsContext fallback getUser error:', e);
      }
    }

    if (!ownerId) {
      setPatients([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('patients')
        .select('*')
        .eq('user_id', ownerId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPatients(data || []);
    } catch (error) {
      console.error('Error al cargar pacientes:', error.message || error);
      setPatients([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Cargar pacientes cuando el usuario cambie
  useEffect(() => {
    fetchPatients();
  }, [fetchPatients]);

  // Agregar paciente
  const addPatient = useCallback(async (patientData) => {
    if (!user) throw new Error('Usuario no autenticado');

    const { data, error } = await supabase
      .from('patients')
      .insert([{
        user_id: user.id,
        nombre: patientData.name,
        fecha_nacimiento: patientData.dob,
        email: patientData.email,
        telefono: patientData.phone,
        estado: patientData.status
      }])
      .select()
      .single();

    if (error) throw error;
    setPatients(prev => [data, ...prev]);
    return data;
  }, [user]);

  // Actualizar paciente
  const updatePatient = useCallback(async (patientId, patientData) => {
    if (!user) throw new Error('Usuario no autenticado');

    const { data, error } = await supabase
      .from('patients')
      .update({
        nombre: patientData.name,
        fecha_nacimiento: patientData.dob,
        email: patientData.email,
        telefono: patientData.phone,
        estado: patientData.status
      })
      .eq('id', patientId)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error) throw error;
    setPatients(prev => prev.map(p => p.id === patientId ? data : p));
    return data;
  }, [user]);

  // Eliminar paciente
  const removePatient = useCallback(async (patientId) => {
    if (!user) throw new Error('Usuario no autenticado');

    const { error } = await supabase
      .from('patients')
      .delete()
      .eq('id', patientId)
      .eq('user_id', user.id);

    if (error) throw error;
    setPatients(prev => prev.filter(p => p.id !== patientId));
  }, [user]);

  const value = useMemo(()=>({ 
    patients, 
    addPatient, 
    updatePatient, 
    removePatient, 
    loading,
    refetch: fetchPatients 
  }), [patients, addPatient, updatePatient, removePatient, loading, fetchPatients]);
  
  return <PatientsCtx.Provider value={value}>{children}</PatientsCtx.Provider>;
}

export function usePatients(){
  const ctx = useContext(PatientsCtx);
  if (!ctx) throw new Error('usePatients must be used within PatientsProvider');
  return ctx;
}
