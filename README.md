# Project Tracker - Sistema de Seguimiento de Proyectos

Sistema web completo para gestión y seguimiento de proyectos con autenticación multiusuario, alertas de vencimiento, KPIs automáticos, y gestión de tareas jerárquicas.

## ✨ Características

- 🔐 **Autenticación JWT** - Sistema seguro de login y registro
- 👥 **Multiusuario** - Soporte para múltiples usuarios con roles (usuario/admin)
- 📊 **KPIs Automáticos** - Cálculo en tiempo real de métricas del proyecto
- ⚠️ **Sistema de Alertas** - Notificaciones de proyectos y tareas próximos a vencer
- 📝 **Gestión de Tareas** - Tareas y subtareas con seguimiento de progreso
- 🎨 **UI Moderna** - Diseño dark mode con glassmorphism y animaciones
- 📱 **Responsive** - Funciona perfectamente en móviles y tablets
- 🔧 **Panel Admin** - Gestión completa de usuarios y visualización global

## 🚀 Stack Tecnológico

### Backend
- **FastAPI** - Framework web de alto rendimiento
- **SQLAlchemy** - ORM para PostgreSQL/SQLite
- **JWT** - Autenticación con tokens
- **Pydantic** - Validación de datos

### Frontend
- **React 18** - Librería UI
- **Vite** - Build tool ultrarrápida
- **React Router** - Navegación
- **Recharts** - Visualización de datos
- **Axios** - Cliente HTTP

## 📦 Instalación Local

### Prerrequisitos
- Python 3.11+
- Node.js 18+
- npm o yarn

### Backend

```bash
cd backend

# Crear ambiente virtual
python -m venv venv
source venv/bin/activate  # En Windows: venv\Scripts\activate

# Instalar dependencias
pip install -r requirements.txt

# Crear archivo .env
cp .env.example .env

# Iniciar servidor
uvicorn app.main:app --reload
```

El backend estará disponible en `http://localhost:8000`
Documentación API: `http://localhost:8000/docs`

### Frontend

```bash
cd frontend

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

El frontend estará disponible en `http://localhost:5173`

## 🔑 Credenciales Iniciales

### Administrador
- **Email:** admin@admin.com
- **Password:** admin123

⚠️ **IMPORTANTE:** Cambia estas credenciales tras el primer login

## 🌐 Deployment en Railway (Gratis)

### 1. Preparación

1. Crea una cuenta en [Railway](https://railway.app/)
2. Instala Railway CLI (opcional):
   ```bash
   npm install -g @railway/cli
   ```

### 2. Deploy Backend

1. En Railway, crea un nuevo proyecto
2. Agrega un servicio PostgreSQL
3. Agrega un nuevo servicio desde GitHub (o CLI)
4. Configura las siguientes variables de entorno:
   ```
   DATABASE_URL=postgresql://user:pass@host:port/dbname (copiar de PostgreSQL)
   SECRET_KEY=tu-clave-secreta-muy-segura-cambiala
   ALGORITHM=HS256
   ACCESS_TOKEN_EXPIRE_MINUTES=10080
   ```
5. Railway detectará automáticamente el `requirements.txt`
6. El deployment se ejecutará automáticamente

### 3. Deploy Frontend

1. En el mismo proyecto de Railway, agrega otro servicio
2. Configura la variable de entorno:
   ```
   VITE_API_URL=https://tu-backend.railway.app/api
   ```
3. Railway detectará el `package.json`
4. El frontend se desplegará automáticamente

### 4. URLs Públicas

Railway te proporcionará URLs públicas como:
- Backend: `https://project-tracker-backend.railway.app`
- Frontend: `https://project-tracker-frontend.railway.app`

## 📖 Uso de la Aplicación

### Para Usuarios Regulares

1. **Registro/Login** - Crea una cuenta o inicia sesión
2. **Dashboard** - Visualiza estadísticas y alertas
3. **Crear Proyecto** - Define nombre, fechas, descripción
4. **Gestionar Tareas** - Agrega tareas con prioridades y fechas
5. **Ver KPIs** - Monitorea el progreso automáticamente
6. **Alertas** - Recibe notificaciones de vencimientos

### Para Administradores

1. **Panel Admin** - Accede desde el menú superior
2. **Gestionar Usuarios** - Promover admins, eliminar usuarios
3. **Ver Todos los Proyectos** - Visualización global del sistema
4. **Estadísticas** - Métricas completas del sistema

## 🗂️ Estructura del Proyecto

```
project-tracker/
├── backend/
│   ├── app/
│   │   ├── routes/          # Endpoints API
│   │   ├── models.py        # Modelos SQLAlchemy
│   │   ├── schemas.py       # Schemas Pydantic
│   │   ├── database.py      # Configuración DB
│   │   ├── auth.py          # Autenticación JWT
│   │   └── main.py          # App principal
│   └── requirements.txt
│
└── frontend/
    ├── src/
    │   ├── components/       # Componentes React
    │   ├── pages/            # Páginas principales
    │   ├── context/          # Context API
    │   ├── api/              # Cliente Axios
    │   └── index.css         # Estilos globales
    └── package.json
```

## 🔧 Configuración Avanzada

### Variables de Entorno Backend (.env)

```env
DATABASE_URL=sqlite:///./project_tracker.db
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=10080
```

### Variables de Entorno Frontend

Crea un archivo `.env` en `/frontend`:

```env
VITE_API_URL=http://localhost:8000/api
```

## 📊 API Endpoints

### Autenticación
- `POST /api/auth/register` - Registro de usuario
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Usuario actual

### Proyectos
- `GET /api/projects` - Listar proyectos
- `POST /api/projects` - Crear proyecto
- `GET /api/projects/{id}` - Obtener proyecto
- `PUT /api/projects/{id}` - Actualizar proyecto
- `DELETE /api/projects/{id}` - Eliminar proyecto
- `GET /api/projects/{id}/kpis` - Obtener KPIs

### Tareas
- `GET /api/projects/{id}/tasks` - Listar tareas
- `POST /api/projects/{id}/tasks` - Crear tarea
- `PUT /api/tasks/{id}` - Actualizar tarea
- `DELETE /api/tasks/{id}` - Eliminar tarea
- `POST /api/tasks/{id}/subtasks` - Crear subtarea

### Alertas
- `GET /api/alerts` - Obtener todas las alertas

### Usuarios (Admin)
- `GET /api/users` - Listar usuarios
- `PUT /api/users/{id}/admin` - Cambiar rol admin
- `DELETE /api/users/{id}` - Eliminar usuario

## 🤝 Soporte

Si encuentras algún problema:

1. Verifica que las variables de entorno estén correctamente configuradas
2. Asegúrate de que el backend esté corriendo antes del frontend
3. Revisa los logs de Railway para errores de deployment
4. Verifica que PostgreSQL esté correctamente conectado

## 📄 Licencia

Este proyecto es de código abierto y está disponible para uso personal y comercial.

## 🎉 ¡Listo!

Tu aplicación de seguimiento de proyectos está lista para usar. Disfruta gestionando tus proyectos de manera profesional y eficiente.
