# Cómo asignar administradores (manual en Supabase)

Esta guía explica cómo marcar usuarios como administradores insertándolos en la tabla `public.admins`. El criterio es simple: estar en `admins` = ser admin.

## 1) Verificar el user_id correcto (el de autenticación)

En Supabase SQL Editor:

```sql
select id, email, created_at
from auth.users
where email in ('<correo1@dominio.com>', '<correo2@dominio.com>');
```

Copia el `id` de `auth.users` (ese es el que debes usar como `admins.user_id`).

## 2) Insertar administradores

Opción A — Insertar por user_id (recomendado si ya lo tienes):
```sql
insert into public.admins (user_id)
values
  ('<USER_ID_AUTH_1>'),
  ('<USER_ID_AUTH_2>')
on conflict (user_id) do nothing;
```

Opción B — Insertar por email (resuelve el id automáticamente):
```sql
insert into public.admins (user_id)
select u.id
from auth.users u
where u.email in (
  '<correo1@dominio.com>',
  '<correo2@dominio.com>'
)
on conflict (user_id) do nothing;
```

## 3) Verificar admins insertados

```sql
select a.user_id, u.email, a.created_at
from public.admins a
join auth.users u on u.id = a.user_id
order by a.created_at desc;
```

## 4) Quitar un admin (revertir)

```sql
delete from public.admins
where user_id = '<USER_ID_A_REMOVER>';
```

## Notas
- Usa siempre el `id` de `auth.users` (no el `id` de otras tablas).
- La app solo verifica la existencia en `admins` para mostrar el badge y el enlace “🛡️ Admin”.
- Las políticas RLS pueden dejarse mínimas (solo SELECT del propio registro) si la asignación será siempre manual por SQL.
