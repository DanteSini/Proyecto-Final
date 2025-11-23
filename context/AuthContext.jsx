"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

const AuthCtx = createContext(null);

export function AuthProvider({ children }){
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  // Evita crear el perfil de doctor múltiples veces
  const [ensuredUserId, setEnsuredUserId] = useState(null);
  const router = useRouter();

  // Verificar sesión al cargar
  useEffect(() => {
    console.debug('[Auth] effect start: verificar sesión al cargar');
    // Intentamos obtener la sesión primero; si no hay sesión, intentamos getUser() como fallback
    (async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        console.debug('[Auth] getSession result -> has session:', !!session, 'userId:', session?.user?.id);
        // Debug: comprobar si hay token en localStorage (no logueamos tokens completos)
        try {
          const raw = localStorage.getItem('supabase.auth.token');
          console.debug('[Auth] localStorage supabase.auth.token present:', !!raw);
        } catch (e) {
          console.debug('[Auth] localStorage access error:', e && e.message);
        }
        if (session?.user) {
          setUser(session.user);
          setLoading(false);
          return;
        }
        // Fallback: getUser puede devolver el usuario si existe una sesión en storage
        const { data: userData } = await supabase.auth.getUser();
        console.debug('[Auth] getUser() result -> has user:', !!userData?.user, 'userId:', userData?.user?.id);
        if (userData?.user) {
          console.debug('[Auth] getUser() returned user:', userData.user.id);
          setUser(userData.user);
        } else {
          console.debug('[Auth] getUser() returned no user');
          // Intentar rehidratar la sesión leyendo el token desde localStorage y usar setSession
          let rehydrated = false;
          try {
            const raw = localStorage.getItem('supabase.auth.token');
            if (raw) {
              const parsed = JSON.parse(raw);
              // parsed may contain currentSession or similar shape
              const refresh = parsed?.currentSession?.refresh_token || parsed?.refresh_token || parsed?.refreshToken;
              if (refresh) {
                console.debug('[Auth] intentando setSession() desde refresh_token (hay refresh token)');
                const { data: setRes, error: setErr } = await supabase.auth.setSession({ refresh_token: refresh });
                if (setErr) {
                  console.warn('[Auth] setSession failed:', setErr.message || setErr);
                } else if (setRes?.data?.user) {
                  console.debug('[Auth] setSession rehidrató usuario:', setRes.data.user.id);
                  setUser(setRes.data.user);
                  rehydrated = true;
                } else {
                  console.debug('[Auth] setSession response had no user');
                }
              } else {
                console.debug('[Auth] no se encontró refresh token en storage para rehidratar');
              }
            }
          } catch (e2) {
            console.debug('[Auth] fallo al intentar rehidratar sesión desde storage:', e2 && e2.message);
          }
          if (!rehydrated) setUser(null);
        }
      } catch (e) {
        console.warn('Auth getSession/getUser fallback error:', e);
        setUser(null);
      } finally {
        setLoading(false);
      }
    })();

    // Escuchar cambios en la autenticación
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      console.debug('[Auth] onAuthStateChange', event, session?.user?.id);
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Crea el registro en doctors si no existe
  const ensureDoctorProfile = useCallback(async (currentUser) => {
    if (!currentUser) return;
    try {
      // ¿Ya existe el doctor?
      const { data: existing, error: selectErr } = await supabase
        .from('doctors')
        .select('id')
        .eq('user_id', currentUser.id)
        .maybeSingle();

      if (selectErr) throw selectErr;
      // Si ya existe, nada que hacer. Importante: NO crear/activar automáticamente
      // el perfil desde el cliente porque RLS puede ocultar filas (p. ej. estado='inactivo')
      // y eso conduciría a inserciones/reencripciones no deseadas. La creación/reactivación
      // debe hacerse explícitamente por un administrador (server-side) o desde el perfil
      // del usuario mediante una acción intencional.
      if (existing) return;
    } catch (err) {
      console.error('ensureDoctorProfile error:', err);
    }
  }, []);

  // Cada vez que cambie el usuario autenticado, garantizamos su perfil en "doctors"
  useEffect(() => {
    if (user && user.id && ensuredUserId !== user.id) {
      ensureDoctorProfile(user).finally(() => setEnsuredUserId(user.id));
    }
  }, [user, ensuredUserId, ensureDoctorProfile]);

  // Login con email y password
  const login = useCallback(async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    
    if (error) throw error;
    setUser(data.user);
    // Asegurar perfil de doctor tras iniciar sesión
    try {
      await ensureDoctorProfile(data.user);
    } catch (e) {
      console.warn('No se pudo asegurar el perfil de doctor en login:', e);
    }
    return data;
  }, [ensureDoctorProfile]);

  // Registro de nuevo usuario
  const register = useCallback(async (email, password, profile = {}) => {
    // Definir URL absoluta para redirección de confirmación de correo
    const emailRedirectTo = typeof window !== 'undefined'
      ? `${window.location.origin}/login`
      : undefined;

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { 
        emailRedirectTo,
        data: {
          nombre: profile.nombre || '',
          apellido: profile.apellido || '',
          fecha_nacimiento: profile.fecha_nacimiento || '',
          telefono: profile.telefono || ''
        }
      },
    });

    if (error) throw error;
    // La creación en doctors se asegura al iniciar sesión (cuando ya hay sesión RLS)
    return data;
  }, []);

  // Logout
  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    router.replace('/login');
  }, [router]);

  const value = useMemo(()=>({ user, login, logout, register, loading }), [user, login, logout, register, loading]);
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth(){
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
