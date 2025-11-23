# 🏥 Sistema de Diagnóstico Médico - Sprint 3# Sistema de Diagnóstico Médico (Next.js)



**Sistema completo de gestión médica con autenticación, base de datos y CRUD completo.**Migración del prototipo (Sprint 2) a una aplicación Next.js 14 con App Router.



Proyecto Final - Módulo 3 SIBACO  ## Requisitos

Desarrollado por: Dante Romo Gutiérrez  - Node.js 18+

Tecnologías: Next.js 14, Supabase, React 18- npm 9+



---## Instalación

```powershell

## 📋 Características Implementadascd "c:\Users\StarB\Proyecto Final\next-app"

npm install

### ✅ **Sprint 3 - Base de Datos y Funcionalidades Completas**```



- ✅ **Autenticación completa** con Supabase Auth## Desarrollo

  - Registro de usuarios```powershell

  - Login/Logoutnpm run dev

  - Sesiones persistentes```

  - Cambio de contraseñaAbrir: http://localhost:3000



- ✅ **Módulo de Pacientes**## Estructura

  - CRUD completo (Crear, Leer, Actualizar, Eliminar)```

  - Búsqueda en tiempo realnext-app/

  - Filtros por estado  app/

  - Validaciones de formulario    (auth)/login/page.jsx     # Login sin sidebar

    (auth)/layout.jsx

- ✅ **Módulo de Médicos**    (protected)/layout.jsx    # Layout con sidebar (rutas protegidas)

  - CRUD completo    (protected)/dashboard/page.jsx

  - Filtros por especialidad    (protected)/gestion/page.jsx

  - Búsqueda por nombre/cédula    (protected)/formulario/page.jsx

    globals.css               # Estilos globales

- ✅ **Dashboard Dinámico**    layout.jsx                # Root layout + Providers

  - Estadísticas en tiempo real    page.jsx                  # Redirección a /login

  - Contadores de pacientes por estado  components/

  - Total de médicos activos    Sidebar.jsx

    Providers.jsx

- ✅ **Perfil de Usuario**  context/

  - Ver información de la cuenta    AuthContext.jsx           # Login/logout en memoria

  - Cambiar contraseña    PatientsContext.jsx       # CRUD en memoria

  - Gestión de sesión```



- ✅ **Seguridad**## Notas

  - Row Level Security (RLS)- Autenticación en memoria (no persistente).

  - Cada usuario solo ve sus datos- CRUD de pacientes en memoria con edición por índice (query `?id=`).

  - Protección de rutas- Sidebar oculto en login y visible sólo en rutas protegidas.

- Estilos portados desde el prototipo (glassmorphism y gradientes).

---

## 🚀 Instalación y Configuración

### **1. Instalar Dependencias**
```bash
npm install
```

### **2. Configurar Supabase**

#### **A. Crear proyecto:**
1. Ve a https://supabase.com
2. Crea una cuenta gratis
3. Crea un nuevo proyecto
4. Espera 1-2 minutos

#### **B. Obtener credenciales:**
- En Supabase: **Settings** > **API**
- Copia: **Project URL** y **anon/public key**

#### **C. Configurar `.env.local`:**
```env
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_clave_aqui
```

#### **D. Ejecutar SQL:**
1. En Supabase: **SQL Editor**
2. Copia todo el contenido de `supabase-schema.sql`
3. Pégalo y haz clic en **Run**

### **3. Iniciar el Servidor**
```bash
npm run dev
```

Abre: **http://localhost:3000**

---

## 📖 Guía de Uso

### **Registro e Inicio de Sesión**
1. Regístrate con email y contraseña (mín. 6 caracteres)
2. Confirma tu email
3. Inicia sesión

### **Gestión de Pacientes**
- **Ver:** Click en "👥 Pacientes"
- **Buscar:** Por nombre o email
- **Filtrar:** Por estado (activo/tratamiento/inactivo)
- **Agregar:** Botón "Agregar Paciente"
- **Editar/Eliminar:** Botones en cada fila

### **Gestión de Médicos**
- **Ver:** Click en "👨‍⚕️ Médicos"
- **Filtrar:** Por especialidad
- **CRUD:** Similar a pacientes

### **Mi Perfil**
- Ver información de cuenta
- Cambiar contraseña
- Cerrar sesión

---

## 🗄️ Base de Datos

### **Tabla: patients**
- id, user_id, nombre, fecha_nacimiento
- email, telefono, estado
- created_at, updated_at

### **Tabla: doctors**
- id, user_id, nombre, especialidad
- cedula, email, telefono, estado
- created_at, updated_at

**RLS activo:** Cada usuario solo ve sus datos

---

## 📁 Estructura del Proyecto

```
next-app/
├── app/
│   ├── (auth)/           # Login, Register
│   ├── (protected)/      # Dashboard, Pacientes, Médicos, Perfil
│   └── globals.css       # Estilos
├── components/           # Sidebar, Providers
├── context/             # Auth, Patients, Doctors
├── lib/                 # Supabase client
├── .env.local           # Credenciales
└── supabase-schema.sql  # Script SQL
```

---

## 🔧 Tecnologías

- **Next.js 14** - Framework React
- **Supabase** - PostgreSQL + Auth
- **React 18** - UI Library
- **PostCSS** - CSS Processing

---

## 🐛 Problemas Comunes

**No puedo iniciar sesión:**
- Confirma tu email
- Verifica `.env.local`
- Ejecuta el SQL correctamente

**No se muestran datos:**
- Abre consola del navegador (F12)
- Verifica RLS en Supabase

**Puerto ocupado:**
```bash
npm run dev -- -p 3001
```

---

## 👨‍💻 Autor

**Dante Romo Gutiérrez**  
Proyecto Final SIBACO - Octubre 2025

---

**¡Sprint 3 Completado! 🎉**
