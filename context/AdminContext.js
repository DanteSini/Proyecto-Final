"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

const AdminContext = createContext();

export function AdminProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loadingAdmin, setLoadingAdmin] = useState(true);

  useEffect(() => {
    const loadUserAndRole = async () => {
      try {
        setLoadingAdmin(true);

        // Obtener usuario autenticado
        const { data: auth } = await supabase.auth.getUser();
        const currentUser = auth?.user || null;
        setUser(currentUser);

        // Si hay usuario, verificar si es admin
        if (currentUser) {
          const { data: adminRow, error } = await supabase
            .from("admins")
            .select("id")
            .eq("user_id", currentUser.id)
            .maybeSingle();

          if (error) {
            console.error("Error checking admin:", error);
            setIsAdmin(false);
          } else {
            setIsAdmin(!!adminRow);
          }
        } else {
          setIsAdmin(false);
        }
      } catch (err) {
        console.error("AdminContext error:", err);
        setIsAdmin(false);
      } finally {
        setLoadingAdmin(false);
      }
    };

    loadUserAndRole();
  }, []);

  return (
    <AdminContext.Provider value={{ user, isAdmin, loadingAdmin }}>
      {children}
    </AdminContext.Provider>
  );
}

export const useAdmin = () => useContext(AdminContext);
