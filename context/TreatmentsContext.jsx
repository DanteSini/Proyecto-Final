"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";

const TreatmentsContext = createContext();

export function TreatmentsProvider({ children }) {
  const [treatments, setTreatments] = useState([]);
  const [loadingTreatments, setLoadingTreatments] = useState(true);

  const fetchTreatments = useCallback(async () => {
    setLoadingTreatments(true);
    const { data, error } = await supabase
      .from("treatments")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching treatments:", error);
    } else {
      setTreatments(data || []);
    }

    setLoadingTreatments(false);
  }, []);

  useEffect(() => {
    fetchTreatments();
  }, [fetchTreatments]);

  const createTreatment = async (newTreatment) => {
    const { data, error } = await supabase
      .from("treatments")
      .insert(newTreatment)
      .select()
      .single();

    if (error) {
      console.error("Error creating treatment:", error);
      return null;
    }

    setTreatments((prev) => [data, ...prev]);
    return data;
  };

  const deleteTreatment = async (id) => {
    const { error } = await supabase.from("treatments").delete().eq("id", id);

    if (error) {
      console.error("Error deleting treatment:", error);
      return false;
    }

    setTreatments((prev) => prev.filter((t) => t.id !== id));
    return true;
  };

  return (
    <TreatmentsContext.Provider
      value={{
        treatments,
        loadingTreatments,
        fetchTreatments,
        createTreatment,
        deleteTreatment,
      }}
    >
      {children}
    </TreatmentsContext.Provider>
  );
}

export const useTreatments = () => useContext(TreatmentsContext);
