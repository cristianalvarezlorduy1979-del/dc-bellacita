#!/bin/sh
set -e

echo "[BellaCita] Sincronizando esquema Prisma con PostgreSQL..."
node ./node_modules/prisma/build/index.js db push --skip-generate

if [ "$SEED_DEMO_DATA" = "true" ]; then
  echo "[BellaCita] Verificando datos semilla iniciales..."
  node ./prisma/seed.mjs
fi

echo "[BellaCita] Iniciando servidor Next.js en puerto ${PORT:-3000}..."
exec node server.js
