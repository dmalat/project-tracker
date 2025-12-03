# Guía Rápida de Deployment en Railway

## Opción A: Deploy Directo (Sin Git)

### 1. Instalar Railway CLI

```bash
# macOS
brew install railway

# O con npm
npm install -g @railway/cli
```

### 2. Login en Railway

```bash
railway login
```

### 3. Deploy Backend

```bash
cd project-tracker/backend
railway init
# Selecciona "Create new project"
# Nombre: project-tracker-backend

# Agregar PostgreSQL
railway add --plugin postgresql

# Set variables de entorno
railway variables set SECRET_KEY=tu-clave-super-secreta-cambiar-esto
railway variables set ALGORITHM=HS256
railway variables set ACCESS_TOKEN_EXPIRE_MINUTES=10080

# Deploy
railway up
```

### 4. Obtener URL del Backend

```bash
railway domain
# Copia la URL, ejemplo: https://project-tracker-backend.railway.app
```

### 5. Deploy Frontend

```bash
cd ../frontend
railway init
# Selecciona "Create new project"
# Nombre: project-tracker-frontend

# Set variable de entorno con URL del backend
railway variables set VITE_API_URL=https://TU-BACKEND-URL.railway.app/api

# Deploy
railway up
```

### 6. Obtener URL del Frontend

```bash
railway domain
# Tu app estará en: https://project-tracker-frontend.railway.app
```

---

## Opción B: Deploy desde GitHub (Recomendado)

### 1. Crear repositorio en GitHub

1. Ve a https://github.com/new
2. Nombre: `project-tracker`
3. Crea el repositorio

### 2. Subir código a GitHub

```bash
cd project-tracker
git init
git add .
git commit -m "Initial commit - Project Tracker"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/project-tracker.git
git push -u origin main
```

### 3. Conectar Railway con GitHub

1. Ve a https://railway.app
2. Click "Start a New Project"
3. Click "Deploy from GitHub repo"
4. Autoriza Railway a acceder a tus repos
5. Selecciona `project-tracker`

### 4. Configurar Backend Service

Railway detectará automáticamente el backend.

**Variables de entorno a configurar:**

```
DATABASE_URL=<automático desde PostgreSQL>
SECRET_KEY=genera-una-clave-aleatoria-segura-aqui
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=10080
```

**Agregar PostgreSQL:**
- En el proyecto Railway, click "New"
- Selecciona "Database" → "PostgreSQL"
- Railway automáticamente conectará DATABASE_URL

### 5. Configurar Frontend Service

1. En el mismo proyecto, click "New" → "GitHub Repo"
2. Selecciona el mismo repositorio
3. Railway preguntará qué servicio desplegar
4. Configura el Root Directory como `/frontend`

**Variables de entorno:**

```
VITE_API_URL=https://TU-BACKEND-URL.railway.app/api
```

### 6. Configurar Custom Domains (Opcional)

Railway te da URLs automáticas tipo:
- `https://project-tracker-backend-production.up.railway.app`
- `https://project-tracker-frontend-production.up.railway.app`

Puedes personalizar estos dominios en Settings → Networking.

---

## Post-Deployment Checklist

- [ ] Verificar que el backend responde: `https://TU-BACKEND.railway.app/health`
- [ ] Verificar API docs: `https://TU-BACKEND.railway.app/docs`
- [ ] Abrir frontend en navegador
- [ ] Login con admin@admin.com / admin123
- [ ] Cambiar contraseña de admin
- [ ] Crear un proyecto de prueba
- [ ] Verificar KPIs y alertas
- [ ] Probar desde móvil

---

## Solución de Problemas

### Backend no inicia

```bash
# Ver logs
railway logs

# Verifica que DATABASE_URL esté configurado
railway variables
```

### Frontend no conecta con Backend

1. Verifica VITE_API_URL en variables del frontend
2. Debe incluir `/api` al final
3. Debe usar HTTPS, no HTTP
4. Verifica CORS en backend/app/main.py

### Base de datos no conecta

1. Asegúrate de haber agregado el plugin PostgreSQL
2. Railway automáticamente inyecta DATABASE_URL
3. Verifica en variables que existe

---

## Alternativa: Render.com

Si prefieres Render en lugar de Railway:

1. Ve a https://render.com
2. "New" → "Web Service"
3. Conecta GitHub
4. Configura:
   - Backend: `backend`
   - Build: `pip install -r requirements.txt`
   - Start: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - Variables de entorno (igual que Railway)

---

## URLs de Producción

Una vez desplegado, guarda tus URLs:

- **Backend**: _______________________________
- **Frontend**: _______________________________
- **Admin Email**: admin@admin.com
- **Cambiar Password**: ☐ Pendiente / ☑ Completado
