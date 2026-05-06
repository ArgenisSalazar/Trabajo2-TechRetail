# ============================================================
#  TechRetail — Frontend Dockerfile
#  Nginx Alpine sirviendo la tienda web
# ============================================================

FROM nginx:alpine

# Instalar wget para health check
RUN apk add --no-cache wget

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY html/ /usr/share/nginx/html/

EXPOSE 80

HEALTHCHECK --interval=15s --timeout=5s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost:80 || exit 1
