# Datos de prueba (pacientes)

Este documento contiene SQL para poblar y limpiar datos de pacientes con fines de demo. Ejecuta estos bloques en el SQL Editor de Supabase.

## 1) Insertar 20 pacientes demo para un usuario

Reemplaza `<USER_ID>` por el id del dueño (auth.users.id) al que quieras asignar los pacientes.

```sql
-- Inserta 20 pacientes demo para <USER_ID>
-- Emails únicos para que no choquen con la restricción (user_id, email)

do $$
declare
  i int;
  uid uuid := '<USER_ID>'::uuid;
begin
  for i in 1..20 loop
    insert into public.patients (user_id, nombre, fecha_nacimiento, email, telefono, estado)
    values (
      uid,
      'Paciente ' || lpad(i::text, 2, '0'),
      (date '1990-01-01' + (i || ' days')::interval)::date,
      'paciente' || lpad(i::text, 2, '0') || '.demo@example.com',
      '555-01' || lpad(i::text, 2, '0'),
      case when i % 3 = 0 then 'inactivo'
           when i % 2 = 0 then 'tratamiento'
           else 'activo' end
    )
    -- Importante: usa DO NOTHING sin columnas porque tu índice único es parcial
    -- (WHERE email IS NOT NULL) y Postgres no permite ON CONFLICT (cols) con índices parciales.
    on conflict do nothing;
  end loop;
end$$;
```

## 2) Limpiar pacientes demo

Este bloque elimina sólo los correos creados por el script anterior (terminan en `.demo@example.com`). Reemplaza `<USER_ID>` si deseas limpiar los de un usuario específico.

```sql
-- Eliminar pacientes demo de un usuario específico
delete from public.patients
where user_id = '<USER_ID>'
  and email like 'paciente___.demo@example.com'; -- patrón de 3 dígitos

-- O eliminar todos los pacientes demo de todos los usuarios
delete from public.patients
where email like 'paciente___.demo@example.com';
```

## Notas
- Estos inserts se ejecutan como servicio (SQL Editor), por lo que RLS no aplica.
- En la app, los pacientes sólo serán visibles para el dueño (RLS). Asegúrate de usar el `user_id` del usuario con el que harás la demo.
