# 🛒 TechRetail — Despliegue con Docker Swarm

**Curso:** Desarrollo de Soluciones en la Nube | TECSUP 2025
**Alumno:** Argenis Salazar Sihuay | argenis.salazar.sihuay@gmail.com
**GitHub:** [ArgenisSalazar](https://github.com/ArgenisSalazar)

---

## 📌 Descripción del Proyecto

**TechRetail** es una empresa peruana de comercio electrónico que sufría caídas frecuentes durante campañas como Cyber Days, con pérdidas de **S/. 15,000 por hora** y tiempos de respuesta de más de 8 segundos. La causa: un único servidor sin capacidad de escalar.

Este proyecto migra la plataforma a una **arquitectura de microservicios contenerizada** usando **Docker Swarm**, logrando:

- Escalado horizontal automático ante picos de demanda
- Alta disponibilidad con reinicio automático de réplicas fallidas
- Actualizaciones sin downtime mediante rolling updates
- Gestión segura de credenciales con Docker Secrets
- Caché de consultas con Redis para reducir la carga en MySQL

---

## 🛠️ Tecnologías Utilizadas

| Tecnología | Versión | Rol |
|------------|---------|-----|
| Docker Swarm | 24+ | Orquestador del clúster |
| Docker Stack | — | Despliegue declarativo de servicios |
| Nginx | alpine | Frontend — servidor web de la tienda |
| Node.js / Express | 18-alpine / 4.19 | Backend — API REST |
| MySQL | 8.0 | Base de datos relacional |
| Redis | 7-alpine | Caché de consultas (TTL 5 min) |
| dockersamples/visualizer | stable | Panel visual del estado del Swarm |
| Docker Secrets | — | Gestión segura de credenciales |
| Docker Configs | — | Gestión de archivos de configuración |
| Docker Desktop | 4.x | Entorno local con Swarm habilitado (single-node) |

---

## 📁 Estructura del Proyecto

```
Trabajo2-TechRetail/
├── docker-compose.yml          # Stack Swarm: 5 servicios
├── .env.example                # Plantilla de variables de entorno
├── .gitignore
├── README.md
│
├── frontend/                   # Servicio Nginx — Tienda TechRetail
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── nginx.conf              # Proxy inverso hacia el backend
│   └── html/
│       ├── index.html          # Página principal (home público)
│       ├── products.html       # Catálogo de productos (requiere login)
│       ├── cart.html           # Carrito y checkout (requiere login)
│       ├── login.html          # Inicio de sesión / Registro
│       ├── css/
│       │   └── style.css       # Estilos globales compartidos
│       └── js/
│           ├── api.js          # Cliente API — llama al backend
│           ├── auth.js         # Módulo de autenticación (sessionStorage)
│           └── cart.js         # Gestión del carrito (sessionStorage)
│
├── backend/                    # Servicio Node.js — API REST
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── package.json
│   └── server.js               # Express: /products /orders /health /metrics
│
├── mysql/
│   └── init.sql                # 15 productos + 5 órdenes de ejemplo
│
└── scripts/
    └── setup-swarm.sh          # Script automatizado de configuración
```

---

## 📐 Arquitectura del Clúster

```
┌──────────────────────────────────────────────────────┐
│                 DOCKER SWARM CLUSTER                 │
│                                                      │
│  ┌───────────┐    ┌───────────┐    ┌───────────┐     │
│  │  Manager  │    │ Worker 1  │    │ Worker 2  │     │
│  │  (node1)  │    │  (node2)  │    │  (node3)  │     │
│  └─────┬─────┘    └─────┬─────┘    └─────┬─────┘     │
│        └────────────────┴────────────────┘           │
│                  Red Overlay                         │
│           techretail_net (cifrada)                   │
│    │            │            │            │          │
│ [frontend]  [backend]  [database]      [cache]       │
│ 3 réplicas  2 réplicas  1 réplica     1 réplica      │
│ Nginx:80    Node.js     MySQL 8.0     Redis 7        │
│ +health     +secrets    +secrets      +health        │
│ +limits     +limits     +config       +limits        │
│                                                      │
│ [visualizer] :8080  (solo Manager)                   │
└──────────────────────────────────────────────────────┘
```

---

## ✅ Pre-requisitos

- Cuenta en [Docker Hub](https://hub.docker.com/) (gratuita)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado y en ejecución (Windows / macOS / Linux)
- Git instalado para clonar el repositorio

---

## 🚀 Despliegue Paso a Paso

### 1. Habilitar Docker Swarm en Docker Desktop

Abre una terminal (PowerShell o CMD) e inicializa el Swarm en modo single-node local:

```bash
docker swarm init
```

Verifica que el nodo está activo:

```bash
docker node ls
```

Salida esperada:
```
ID            HOSTNAME         STATUS  AVAILABILITY  MANAGER STATUS
abc123 *      docker-desktop   Ready   Active        Leader
```

### 2. Clonar el repositorio

```bash
MANAGER_IP=$(hostname -I | awk '{print $1}')
docker swarm init --advertise-addr $MANAGER_IP
```

Copia el comando `docker swarm join ...` que aparece.

### 3. Obtener los archivos del proyecto

```bash
git clone https://github.com/ArgenisSalazar/techretail-swarm.git
cd techretail-swarm
```

### 4. Crear Docker Secret y Config

```bash
# Secret: contraseña de MySQL (gestionada de forma segura)
echo "TechRetail2025!" | docker secret create db_password -

# Config: script SQL de inicialización de la base de datos
docker config create mysql_init ./mysql/init.sql

# Verificar
docker secret ls
docker config ls
```

### 5. Construir las imágenes Docker

```bash
# Frontend (Nginx + tienda TechRetail)
docker build -t argenis2025/techretail-frontend:latest ./frontend/

# Backend (Node.js + Express + API REST)
docker build -t argenis2025/techretail-backend:latest ./backend/
```

### 6. Desplegar el Stack

```bash
docker stack deploy -c docker-compose.yml techretail
```

Esperar ~60 segundos y verificar:

```bash
docker stack services techretail
```

Salida esperada (todos deben mostrar X/X en REPLICAS):
```
ID       NAME                    MODE        REPLICAS  IMAGE
aaa      techretail_frontend     replicated  3/3       argenis2025/techretail-frontend:latest
bbb      techretail_backend      replicated  2/2       argenis2025/techretail-backend:latest
ccc      techretail_database     replicated  1/1       mysql:8.0
ddd      techretail_cache        replicated  1/1       redis:7-alpine
eee      techretail_visualizer   replicated  1/1       dockersamples/visualizer:stable
```

### 7. Verificar los servicios

```bash
# Distribución de réplicas del frontend entre nodos
docker service ps techretail_frontend

# Logs del backend (verifica conexión a MySQL y Redis)
docker service logs techretail_backend

# Health check del backend
curl http://localhost/api/health
```

### 8. Acceder a los servicios

| Servicio | URL | Descripción |
|----------|-----|-------------|
| Tienda TechRetail | `http://localhost:80` | Frontend con catálogo de productos |
| API Health | `http://localhost/api/health` | Estado de DB, Redis y réplicas |
| API Productos | `http://localhost/api/products` | Lista desde MySQL (cacheada en Redis) |
| Visualizador Swarm | `http://localhost:8080` | Panel gráfico de nodos y contenedores |

---

## ⚡ Escalar Servicios

```bash
# Escalar frontend a 5 réplicas (demostración de escalado dinámico)
docker service scale techretail_frontend=5

# Verificar distribución entre nodos
docker service ps techretail_frontend
```

---

## 🔄 Rolling Update (sin downtime)

```bash
# Actualizar imagen del backend sin interrumpir el servicio
docker service update \
  --image argenis2025/techretail-backend:v2 \
  --update-parallelism 1 \
  --update-delay 10s \
  techretail_backend

# Si algo falla, revertir automáticamente
docker service rollback techretail_backend
```

---

## 🛡️ Comandos de Administración

```bash
# Ver todos los nodos del clúster
docker node ls

# Ver servicios del stack
docker stack services techretail

# Ver todas las réplicas individuales
docker stack ps techretail

# Ver logs de un servicio
docker service logs techretail_backend

# Promover un Worker a Manager (para alta disponibilidad)
docker node promote node2

# Eliminar el stack
docker stack rm techretail

# Salir del Swarm (en el nodo a eliminar)
docker swarm leave --force
```

---

## 🌟 Mejoras de Valor Agregado

| Mejora | Descripción Técnica | Valor para TechRetail |
|--------|--------------------|-----------------------|
| Backend API real (Node.js) | Express con /products, /orders, /health, /metrics + MySQL + Redis | Sistema funcional, no solo imágenes vacías |
| Frontend multi-página | 4 páginas HTML (home, catálogo, carrito, login) + CSS compartido + módulos JS (auth, api, cart) | Demo profesional con flujo real: registro → login → productos → carrito → checkout |
| MySQL con datos reales | init.sql: 15 productos + 5 órdenes vía Docker Config | Sin carga manual. Funciona desde el primer deploy |
| Redis cache | TTL 5 min, invalida cache al crear órdenes, métricas cache hits/misses | Reduce carga en MySQL hasta 90% en picos. Resuelve los 8s de respuesta |
| Resource limits | CPU y RAM limitados por servicio (frontend 128MB, backend 256MB, MySQL 512MB) | Previene que un servicio derribe a los demás en el mismo nodo |
| Rolling Update + Rollback | parallelism 1, delay 10s, failure_action rollback, order start-first | Actualizaciones en producción sin downtime |
| Docker Config para SQL | init.sql como Config de Swarm (no como volumen bind) | Uso correcto de la API de Configs para datos no sensibles |
| Health checks en todos | HEALTHCHECK en los 5 servicios con start_period ajustado | Swarm reinicia réplicas fallidas automáticamente 24/7 |

---

## 📤 Subir a GitHub

```bash
git init
git remote add origin https://github.com/ArgenisSalazar/techretail-swarm.git
git add .
git commit -m "feat: TechRetail - cluster Docker Swarm 3 nodos, Node.js, MySQL, Redis, Docker Secrets"
git branch -M main
git push -u origin main
```
