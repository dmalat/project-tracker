#!/bin/bash

# Script de deployment automático para Railway
# Uso: ./deploy.sh

echo "🚀 Deployment Script para Project Tracker"
echo "=========================================="
echo ""

# Verificar si Railway CLI está instalado
if ! command -v railway &> /dev/null
then
    echo "❌ Railway CLI no está instalado"
    echo "Instálalo con: npm install -g @railway/cli"
    echo "O con Homebrew: brew install railway"
    exit 1
fi

echo "✅ Railway CLI encontrado"
echo ""

# Login (si no está logueado)
echo "🔐 Verificando autenticación..."
railway whoami &> /dev/null
if [ $? -ne 0 ]; then
    echo "Por favor, inicia sesión en Railway:"
    railway login
fi

echo ""
echo "📦 PASO 1: Desplegando Backend"
echo "================================"
cd backend

# Inicializar proyecto si no existe
if [ ! -f ".railway" ]; then
    echo "Inicializando proyecto backend..."
    railway init
fi

# Set variables
echo "Configurando variables de entorno..."
read -p "¿Quieres configurar una nueva SECRET_KEY? (s/n): " configure_key
if [ "$configure_key" = "s" ]; then
    read -p "Introduce tu SECRET_KEY (o Enter para generar aleatoria): " secret_key
    if [ -z "$secret_key" ]; then
        secret_key=$(openssl rand -hex 32)
        echo "Generada SECRET_KEY aleatoria: $secret_key"
    fi
    railway variables set SECRET_KEY=$secret_key
fi

railway variables set ALGORITHM=HS256
railway variables set ACCESS_TOKEN_EXPIRE_MINUTES=10080

# Deploy backend
echo "Desplegando backend..."
railway up

# Obtener domain
echo ""
echo "Generando dominio público..."
railway domain

cd ..

echo ""
echo "📦 PASO 2: Desplegando Frontend"
echo "================================"
cd frontend

# Inicializar proyecto si no existe
if [ ! -f ".railway" ]; then
    echo "Inicializando proyecto frontend..."
    railway init
fi

# Obtener URL del backend
echo ""
echo "Necesito la URL del backend que acabamos de desplegar."
read -p "Introduce la URL del backend (ej: https://xxx.railway.app): " backend_url

# Configurar variable
railway variables set VITE_API_URL="${backend_url}/api"

# Deploy frontend
echo "Desplegando frontend..."
railway up

# Obtener domain
echo ""
echo "Generando dominio público..."
railway domain

cd ..

echo ""
echo "✅ ¡DEPLOYMENT COMPLETADO!"
echo "=========================="
echo ""
echo "📝 Próximos pasos:"
echo "1. Accede a tu aplicación en la URL del frontend"
echo "2. Login con: admin@admin.com / admin123"
echo "3. ⚠️  IMPORTANTE: Cambia la contraseña inmediatamente"
echo ""
echo "🔍 Para ver logs:"
echo "   Backend: cd backend && railway logs"
echo "   Frontend: cd frontend && railway logs"
echo ""
echo "🎉 ¡Disfruta tu aplicación!"
