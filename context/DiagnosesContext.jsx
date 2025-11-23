"use client";

import { createContext, useContext, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { useAdmin } from "./AdminContext";

const DiagnosesContext = createContext();

export function DiagnosesProvider({ children }) {
  const { user, isAdmin } = useAdmin();

  const [diagnoses, setDiagnoses] = useState([]);
  const [loading, setLoading] = useState(false);

  // =============================
  // 🔵 OBTENER DIAGNÓSTICOS DEL PACIENTE
  // =============================
  const getDiagnosesByPatient = useCallback(async (patientId) => {
    setLoading(true);

    const { data, error } = await supabase
      .from("diagnoses")
      .select("*")
      .eq("patient_id", patientId)
      .order("created_at", { ascending: false });

    if (!error) {
      setDiagnoses(data);
    }

    setLoading(false);
    return data;
  }, []);

  // =============================
  // 🟢 CREAR DIAGNÓSTICO
  // =============================
  const createDiagnosis = async (data) => {
    const payload = {
      ...data,
      doctor_id: user?.id,
      user_id: user?.id,
    };

    const { data: saved, error } = await supabase
      .from("diagnoses")
      .insert(payload)
      .select()
      .single();

    if (error) {
      console.error("Error creando diagnóstico:", error);
      return null;
    }

    setDiagnoses((prev) => [saved, ...prev]);
    return saved;
  };

  // =============================
  // 🟡 ACTUALIZAR DIAGNÓSTICO
  // =============================
  const updateDiagnosis = async (id, updates) => {
    const { data, error } = await supabase
      .from("diagnoses")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (!error) {
      setDiagnoses((prev) =>
        prev.map((d) => (d.id === id ? data : d))
      );
    }

    return data;
  };

  // =============================
  // 🔴 ELIMINAR DIAGNÓSTICO
  // =============================
  const deleteDiagnosis = async (id, ownerId) => {
    if (!isAdmin && user?.id !== ownerId) {
      alert("No tienes permiso para eliminar este diagnóstico.");
      return false;
    }

    const { error } = await supabase.from("diagnoses").delete().eq("id", id);

    if (!error) {
      setDiagnoses((prev) => prev.filter((d) => d.id !== id));
      return true;
    }

    return false;
  };

  // =============================
  // 🔄 RECARGAR TODO
  // =============================
  const reloadDiagnoses = async (patientId) => {
    return await getDiagnosesByPatient(patientId);
  };

  return (
    <DiagnosesContext.Provider
      value={{
        diagnoses,
        loading,
        getDiagnosesByPatient,
        createDiagnosis,
        updateDiagnosis,
        deleteDiagnosis,
        reloadDiagnoses,
      }}
    >
      {children}
    </DiagnosesContext.Provider>
  );
}

export function useDiagnoses() {
  return useContext(DiagnosesContext);
}
