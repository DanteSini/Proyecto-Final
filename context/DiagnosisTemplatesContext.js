"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { useAdmin } from "./AdminContext";

const DiagnosisTemplatesContext = createContext();

export function DiagnosisTemplatesProvider({ children }) {
  const { user, isAdmin, loadingAdmin } = useAdmin();

  const [templates, setTemplates] = useState([]);
  const [loadingTemplates, setLoadingTemplates] = useState(true);

  const loadTemplates = useCallback(async () => {
    try {
      if (!user || loadingAdmin) return;

      setLoadingTemplates(true);

      let query = supabase.from("diagnosis_templates").select("*");

      if (!isAdmin) {
        query = query.or(`created_by.is.null,created_by.eq.${user.id}`);
      }

      const { data, error } = await query.order("created_at", { ascending: false });

      if (error) {
        console.error("Error loading templates:", error);
        return;
      }

      setTemplates(data || []);
    } catch (e) {
      console.error("Unexpected error loading templates:", e);
    } finally {
      setLoadingTemplates(false);
    }
  }, [user, isAdmin, loadingAdmin]);

  useEffect(() => {
    loadTemplates();
  }, [loadTemplates]);

  const createTemplate = async (template) => {
    if (!user) return { error: "No authenticated user" };

    const newData = {
      ...template,
      created_by: user.id,
    };

    const { data, error } = await supabase
      .from("diagnosis_templates")
      .insert([newData])
      .select("*")
      .single();

    if (!error) {
      setTemplates((prev) => [data, ...prev]);
    }

    return { data, error };
  };

  const updateTemplate = async (id, fields) => {
    if (!user) return { error: "No authenticated user" };

    const { data, error } = await supabase
      .from("diagnosis_templates")
      .update(fields)
      .eq("id", id)
      .select("*")
      .single();

    if (!error) {
      setTemplates((prev) =>
        prev.map((tpl) => (tpl.id === id ? { ...tpl, ...data } : tpl))
      );
    }

    return { data, error };
  };

  const deleteTemplate = async (id) => {
    if (!user) return { error: "No authenticated user" };

    const { error } = await supabase
      .from("diagnosis_templates")
      .delete()
      .eq("id", id);

    if (!error) {
      setTemplates((prev) => prev.filter((tpl) => tpl.id !== id));
    }

    return { error };
  };

  return (
    <DiagnosisTemplatesContext.Provider
      value={{
        templates,
        loadingTemplates,
        createTemplate,
        updateTemplate,
        deleteTemplate,
        reloadTemplates: loadTemplates,
      }}
    >
      {children}
    </DiagnosisTemplatesContext.Provider>
  );
}

export const useDiagnosisTemplates = () => useContext(DiagnosisTemplatesContext);
