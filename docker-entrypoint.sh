#!/bin/sh
set -e

echo "[BellaCita] Sincronizando esquema Prisma con PostgreSQL..."
ATTEMPT=1
MAX_ATTEMPTS=10
until node ./node_modules/prisma/build/index.js db push --skip-generate; do
  if [ "$ATTEMPT" -ge "$MAX_ATTEMPTS" ]; then
    echo "[BellaCita] Error: no se pudo sincronizar la base de datos tras ${MAX_ATTEMPTS} intentos."
    exit 1
  fi
  echo "[BellaCita] Esperando PostgreSQL... intento ${ATTEMPT}/${MAX_ATTEMPTS}"
  ATTEMPT=$((ATTEMPT + 1))
  sleep 3
done

if [ "$SEED_DEMO_DATA" = "true" ]; then
  echo "[BellaCita] Verificando datos semilla iniciales..."
  node ./prisma/seed.mjs
fi

echo "[BellaCita] Iniciando servidor Next.js en puerto ${PORT:-3000}..."
exec node server.js
