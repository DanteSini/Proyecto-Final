"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useSession } from "@supabase/auth-helpers-react";

const AuthRoleContext = createContext();

export function AuthRoleProvider({ children }) {
  const session = useSession();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isDoctor, setIsDoctor] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadRole() {
      setLoading(true);

      if (!session?.user?.id) {
        setIsAdmin(false);
        setIsDoctor(false);
        setLoading(false);
        return;
      }

      const userId = session.user.id;

      // 1) verificar si está en tabla admins
      const { data: adminData } = await supabase
        .from("admins")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle();

      if (adminData) {
        setIsAdmin(true);
        setIsDoctor(true); // Un admin también es doctor
        setLoading(false);
        return;
      }

      // 2) verificar si está en doctors
      const { data: doctorData } = await supabase
        .from("doctors")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle();

      if (doctorData) {
        setIsAdmin(false);
        setIsDoctor(true);
      } else {
        setIsAdmin(false);
        setIsDoctor(false);
      }

      setLoading(false);
    }

    loadRole();
  }, [session]);

  return (
    <AuthRoleContext.Provider value={{ isAdmin, isDoctor, loading }}>
      {children}
    </AuthRoleContext.Provider>
  );
}

export function useAuthRole() {
  return useContext(AuthRoleContext);
}
