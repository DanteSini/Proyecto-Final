# Sistema de Diagnóstico Médico - Next.js + Supabase

## 🚀 Configuración de Supabase

### 1. Crear cuenta en Supabase
1. Ve a [https://supabase.com](https://supabase.com)
2. Crea una cuenta gratuita
3. Crea un nuevo proyecto

### 2. Configurar la Base de Datos

1. En tu proyecto de Supabase, ve a **SQL Editor**
2. Ejecuta las consultas SQL documentadas en `docs/sprints/` (Sprint 3 y 4) — pégalas en el **SQL Editor** y ejecútalas en orden.
3. Esto creará/actualizará:
   - Tabla `patients` con todos los campos necesarios
   - Políticas de seguridad (RLS) para proteger los datos
   - Índices para mejorar el rendimiento
   - Triggers para actualizar timestamps automáticamente

### 3. Obtener las Credenciales

1. Ve a **Settings** > **API** en tu proyecto de Supabase
2. Copia los siguientes valores:
   - **Project URL** (ejemplo: `https://tuproyecto.supabase.co`)
   - **anon/public key** (una clave larga que empieza con `eyJ...`)

### 4. Configurar Variables de Entorno

1. Abre el archivo `.env.local` en la raíz del proyecto
2. Reemplaza los valores de ejemplo con tus credenciales reales:

```env
NEXT_PUBLIC_SUPABASE_URL=https://tuproyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 5. Reiniciar el Servidor de Desarrollo

Después de configurar las variables de entorno:

```bash
# Detén el servidor actual (Ctrl+C)
# Luego reinícialo:
npm run dev
```

## 📋 Flujo de Uso

### Registro de Nuevo Usuario
1. Accede a `/register`
2. Crea una cuenta con email y contraseña
3. Supabase enviará un email de confirmación (revisa tu bandeja de entrada)
4. Confirma tu email haciendo clic en el enlace
5. Vuelve a `/login` e inicia sesión

### Agregar Pacientes
1. Inicia sesión con tu cuenta
2. Ve a **Gestión de Pacientes**
3. Haz clic en **Agregar Paciente**
4. Completa el formulario y guarda

### Seguridad de Datos
- Cada usuario solo puede ver sus propios pacientes
- La autenticación está manejada por Supabase Auth
- Las políticas RLS protegen los datos a nivel de base de datos

## 🛠️ Tecnologías

- **Frontend**: Next.js 14 (App Router)
- **Backend**: Supabase (PostgreSQL + Auth)
- **Autenticación**: Supabase Auth
- **Base de Datos**: PostgreSQL con Row Level Security (RLS)
- **Estilos**: CSS con Glassmorphism

## 📝 Estructura de la Base de Datos

### Tabla `patients`
- `id` - UUID (Primary Key)
- `user_id` - UUID (Foreign Key a auth.users)
- `nombre` - VARCHAR(255)
- `fecha_nacimiento` - DATE
- `email` - VARCHAR(255) UNIQUE
- `telefono` - VARCHAR(20)
- `estado` - VARCHAR(50) ['activo', 'tratamiento', 'inactivo']
- `created_at` - TIMESTAMP
- `updated_at` - TIMESTAMP

## ⚠️ Solución de Problemas

### Error: "Falta configurar las variables de entorno"
- Asegúrate de haber configurado `.env.local` correctamente
- Reinicia el servidor de desarrollo después de modificar `.env.local`

### Error al iniciar sesión: "Invalid login credentials"
- Verifica que el email esté confirmado
- Asegúrate de usar la contraseña correcta
- Si es un usuario nuevo, regístrate primero en `/register`

### No se muestran los pacientes
- Verifica que las políticas RLS estén configuradas correctamente
- Asegúrate de haber aplicado las migraciones documentadas en `docs/sprints/`
- Revisa la consola del navegador para ver errores

### ¿Cómo asigno administradores manualmente?
Consulta la guía: `docs/howto/administradores.md`. Ahí verás cómo insertar/eliminar usuarios en `public.admins` usando el `user_id` de `auth.users`.

## 📧 Confirmación de Email

Supabase envía emails de confirmación por defecto. Para desarrollo local:

1. Ve a **Authentication** > **URL Configuration** en Supabase
2. Agrega `http://localhost:3000` a las URLs permitidas
3. O desactiva la confirmación por email en **Authentication** > **Settings**

## 🎯 Próximos Pasos

- [ ] Agregar recuperación de contraseña
- [ ] Migrar búsqueda/filtros a server-side si el dataset crece
- [x] Agregar paginación en la lista de pacientes
- [ ] Crear sistema de notificaciones con toast
- [x] Agregar perfil de usuario editable (básico)
