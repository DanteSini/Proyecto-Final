# RLS para permitir que Admins gestionen pacientes

Este documento contiene los pasos SQL para actualizar las políticas RLS de la tabla `public.patients` y permitir que los administradores (filtrados en `public.admins`) puedan ver, editar y eliminar pacientes de cualquier usuario.

Ejecútalo desde el SQL editor de Supabase (usa la clave de servicio si necesitas cambiar políticas que el usuario actual no puede modificar).

-- Habilitar RLS si no está habilitado
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;

-- 1) Permitir SELECT a admins
CREATE POLICY "Admins can select any patient" ON public.patients
  FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.admins a WHERE a.user_id = auth.uid()));

-- 2) Permitir UPDATE/DELETE tanto al owner como al admin
-- Usamos una política FOR ALL para cubrir SELECT/INSERT/UPDATE/DELETE de forma clara.
CREATE POLICY "Owners or admins can modify patients" ON public.patients
  FOR ALL
  USING (
    user_id = auth.uid() OR EXISTS (SELECT 1 FROM public.admins a WHERE a.user_id = auth.uid())
  )
  WITH CHECK (
    user_id = auth.uid() OR EXISTS (SELECT 1 FROM public.admins a WHERE a.user_id = auth.uid())
  );

-- Notas
-- - `auth.uid()` es la función que devuelve el id del usuario autenticado en Supabase.
-- - Si prefieres políticas separadas para SELECT/UPDATE/DELETE las puedes crear individualmente en lugar de FOR ALL.
-- - Si tu flujo obliga a que las modificaciones de admins se hagan desde el backend (por ejemplo para auditar con la clave de servicio), puedes crear endpoints server-side en Next.js usando la SERVICE_ROLE_KEY.

Prueba básica después de aplicar:
- Conecta con tu cuenta admin (user_id que está en `public.admins`) y ejecuta:
  select count(*) from public.patients;
  select * from public.patients limit 5;
- Intenta desde la app la edición y eliminación de un paciente de otro usuario.

Si quieres, aplico estas políticas por ti (creando un archivo SQL en `docs/sprints` o `migrations/`) o lo dejamos como guía para ejecutar en Supabase.