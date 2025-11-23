-- Crea la tabla admin_audit para registrar acciones realizadas por admins vía endpoints server
-- Requiere extensión para gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS pgcrypto;
 
CREATE TABLE IF NOT EXISTS public.admin_audit (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  action text NOT NULL,
  target_id uuid,
  actor_id uuid,
  details jsonb,
  created_at timestamptz DEFAULT now()
);

-- Índice por actor y por tiempo
CREATE INDEX IF NOT EXISTS idx_admin_audit_actor ON public.admin_audit(actor_id);
CREATE INDEX IF NOT EXISTS idx_admin_audit_created_at ON public.admin_audit(created_at);
