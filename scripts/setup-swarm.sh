#!/bin/bash
# ============================================================
#  TechRetail — Script de configuración Docker Swarm
#  Ejecutar en el nodo MANAGER de Play with Docker
#  Desarrollo de Soluciones en la Nube | TECSUP 2025
# ============================================================

set -e

echo "=================================================="
echo "  TechRetail — Setup Docker Swarm"
echo "  TECSUP 2025 | Argenis Salazar Sihuay"
echo "=================================================="
echo ""

# ── 1. Verificar que estamos en el Manager ─────────────────
ROLE=$(docker info --format '{{.Swarm.LocalNodeState}}' 2>/dev/null || echo "inactive")

if [ "$ROLE" = "inactive" ]; then
  echo "⚙️  Inicializando Docker Swarm..."
  MANAGER_IP=$(hostname -I | awk '{print $1}')
  docker swarm init --advertise-addr "$MANAGER_IP"
  echo "✅ Swarm iniciado. IP del Manager: $MANAGER_IP"
  echo ""
  echo "📋 Token para unir Workers:"
  docker swarm join-token worker
else
  echo "✅ Este nodo ya es parte de un Swarm (estado: $ROLE)"
fi

echo ""

# ── 2. Crear Docker Secret ─────────────────────────────────
if ! docker secret inspect db_password >/dev/null 2>&1; then
  echo "🔐 Creando Docker Secret 'db_password'..."
  echo "TechRetail2025!" | docker secret create db_password -
  echo "✅ Secret creado."
else
  echo "✅ Secret 'db_password' ya existe."
fi

echo ""

# ── 3. Crear Docker Config con el script SQL ───────────────
if ! docker config inspect mysql_init >/dev/null 2>&1; then
  echo "📄 Creando Docker Config 'mysql_init'..."
  docker config create mysql_init ./mysql/init.sql
  echo "✅ Config creado."
else
  echo "✅ Config 'mysql_init' ya existe."
fi

echo ""

# ── 4. Construir y publicar imágenes ──────────────────────
echo "🐳 Construyendo imágenes Docker..."

echo "  → Frontend..."
docker build -t argenis2025/techretail-frontend:latest ./frontend/
echo "  ✅ Frontend OK"

echo "  → Backend..."
docker build -t argenis2025/techretail-backend:latest ./backend/
echo "  ✅ Backend OK"

echo ""

# ── 5. Desplegar el Stack ──────────────────────────────────
echo "🚀 Desplegando stack TechRetail en Swarm..."
docker stack deploy -c docker-compose.yml techretail
echo ""

# ── 6. Esperar y verificar ─────────────────────────────────
echo "⏳ Esperando que los servicios inicien (30s)..."
sleep 30

echo ""
echo "📊 Estado de los servicios:"
docker stack services techretail

echo ""
echo "🔍 Réplicas del frontend:"
docker service ps techretail_frontend

echo ""
echo "=================================================="
echo "  ✅ TechRetail desplegado correctamente"
echo ""
echo "  🌐 Frontend:     http://localhost:80"
echo "  🔧 Backend API:  http://localhost (vía proxy)"
echo "  📊 Visualizador: http://localhost:8080"
echo "=================================================="
