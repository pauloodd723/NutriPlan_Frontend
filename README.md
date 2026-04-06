# 🌿 NutriPlan — Frontend

> Interfaz web para el sistema de planes nutricionales clínicos para prediabetes.  
> Construido con **React 18 + Vite + Axios**. Diseño oscuro, responsivo y orientado a uso clínico.

---

## 📚 Documentación

| Documento | Descripción |
|-----------|-------------|
| 📘 [Manual de Usuario](#) | Guía completa para Admin, Directivo y Doctor |
| 📗 [Manual de Requerimientos](#) | Especificación técnica del sistema |
| 📙 [Manual de Datos](#) | Modelo de base de datos completo |

> ⬆️ Reemplaza los `#` con los enlaces reales a tus documentos una vez los publiques.

---

## 🗂️ Estructura del proyecto

```
src/
├── App.jsx                        ← Rutas y protección por rol
├── main.jsx                       ← Entrada de React
├── styles/
│   └── global.css                 ← Variables CSS, componentes globales
├── context/
│   └── AuthContext.jsx            ← Estado global de autenticación (JWT)
├── services/
│   └── api.js                     ← Cliente Axios con interceptores
├── components/
│   ├── Sidebar.jsx                ← Navegación lateral + botón de perfil
│   └── PerfilPanel.jsx            ← Panel de perfil: nombre, correo, firma digital
└── pages/
    ├── Login.jsx                  ← Pantalla de inicio de sesión
    ├── RegistroToken.jsx          ← Flujo de 3 pasos: token → términos → cuenta
    ├── DashboardAdmin.jsx         ← Panel admin: tokens, instituciones, usuarios
    ├── DashboardDirectivo.jsx     ← Panel directivo: crear y gestionar usuarios
    ├── DashboardDoctor.jsx        ← Lista de pacientes con métricas clínicas
    ├── NuevoPaciente.jsx          ← Formulario multi-paso de registro de paciente
    ├── DetallePaciente.jsx        ← Perfil clínico + generar plan + descargar PDF
    └── Historial.jsx              ← Historial con filtros por cédula y correo
```

---

## ⚙️ Requisitos

- Node.js **18+**
- npm **9+**
- Backend NutriPlan corriendo en `http://localhost:8000`

---

## 🚀 Instalación y ejecución

### 1. Clonar el repositorio

```bash
git clone https://github.com/tu-usuario/nutriplan-frontend.git
cd nutriplan-frontend
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Iniciar en desarrollo

```bash
npm run dev
```

La aplicación estará disponible en: **http://localhost:3000**

### Build para producción

```bash
npm run build
# Archivos estáticos generados en: dist/
```

---

## 🔑 Credenciales iniciales

| Campo | Valor |
|-------|-------|
| Usuario | `admin` |
| Contraseña | `admin123` |

> ⚠️ Cambiar la contraseña inmediatamente. Requiere que el backend esté activo.

---

## 🖥️ Pantallas del sistema

### Por rol

| Rol | Pantallas disponibles |
|-----|-----------------------|
| 👑 Admin | Dashboard con estadísticas, tokens, instituciones, usuarios |
| 🏥 Directivo | Gestión de doctores y directivos, vista de todos los pacientes |
| 🩺 Doctor | Lista de pacientes, nuevo paciente, plan nutricional, historial |

### Flujo de acceso

```
Login normal
└── admin / doctor / directivo → Dashboard según rol

Ingresar token (nuevo directivo)
└── Paso 1: Validar token
└── Paso 2: Aceptar términos y condiciones ← obligatorio
└── Paso 3: Crear usuario y contraseña
```

### Perfil del usuario (barra lateral)

- ✎ Nombre para mostrar en PDF
- ✎ Correo electrónico
- ✎ Cédula
- ✍️ Firma digital (canvas para dibujar con mouse) ← aparece en PDFs

---

## 🏗️ Tecnologías

| Librería | Versión | Uso |
|----------|---------|-----|
| React | 18.3.1 | Librería de UI |
| React Router DOM | 6.27.0 | Enrutamiento SPA |
| Axios | 1.7.7 | Comunicación con la API |
| Vite | 5.4.8 | Bundler y servidor de desarrollo |

---

## 🔗 Repositorio del Backend

➡️ [https://github.com/pauloodd723/NutriPlan_Backend](#) — Python + FastAPI + MySQL

---

## 🌐 Variables de configuración

El frontend apunta al backend en `http://localhost:8000` (definido en `src/services/api.js`).

Para cambiar la URL del backend en producción, editar:

```js
// src/services/api.js
const api = axios.create({
  baseURL: 'https://tu-dominio.com',  // ← cambiar aquí
  ...
})
```

---

## 📄 Licencia

Proyecto académico / institucional. Ver términos con el administrador del sistema.
