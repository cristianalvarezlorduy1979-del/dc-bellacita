# BellaCita — Plataforma de Citas para Salones de Belleza, Peluquerías y Estéticas

Plataforma web multi-salón (SaaS) con soporte **PWA (Aplicación Web Progresiva)** optimizada para celular, que permite a los salones recibir reservas online 24/7, controlar citas pendientes y consultar el historial completo de cada cliente desde el teléfono.

## Funcionalidades principales

- **Multi-salón (SaaS):** Cada salón se registra, personaliza su horario y servicios, y obtiene su propio enlace público (`/reservar/[slug]`) para compartir por WhatsApp o Instagram.
- **Reserva online en 4 pasos (`/reservar/[slug]`):** Elección de servicio, especialista (o cualquier disponible), fecha y horario disponible real sin solapamientos, y datos del cliente con código de confirmación (`BC-XXXX`) y envío por WhatsApp.
- **Consulta de citas para clientes (`/mis-citas`):** Los clientes pueden consultar el estado de sus citas por código de reserva o número de celular.
- **Panel móvil-first para encargados (`/panel`):**
  - **Agenda:** Resumen de citas de hoy, pendientes por confirmar, confirmadas hoy y completadas del mes; cambio de estado en un toque (Confirmar, Completar, No asistió, Cancelar), llamada o WhatsApp directo al cliente, notas internas y registro manual de citas.
  - **Clientes e Historial:** Directorio con búsqueda, ficha editable de preferencias/alergias, estadísticas (total citas, completadas, próximas, inversión acumulada) e historial cronológico completo de visitas.
  - **Servicios y Equipo:** Gestión de catálogo de servicios (duración, precio, categoría, activo/pausado) y especialistas.
  - **Mi Salón:** Horarios de apertura/cierre, intervalo de citas, días laborales, color de marca y enlace público copiable.
- **PWA para celular:** Incluye `manifest.json` y service worker (`sw.js`) para instalar el panel en la pantalla de inicio de Android o iPhone.

## Despliegue en Coolify (Netcup) + PostgreSQL + Cloudflare

### 1. Registro DNS en Cloudflare (`dcasesoriaslatam.com`)
Crea un registro **A**:
- **Tipo:** `A`
- **Nombre:** `dcbellacita`
- **IPv4:** `159.195.210.174`
- **Estado del proxy:** **Solo DNS (nube gris)** mientras Coolify genera el certificado SSL Let's Encrypt *(luego puedes dejarlo así o activar la nube naranja con SSL/TLS en modo **Full (Strict)**)*.

### 2. Despliegue en Coolify con Docker Compose (recomendado)
Este repositorio incluye `Dockerfile` y `docker-compose.yml` listos para Coolify (levanta **Next.js + PostgreSQL 16** automáticamente con volumen persistente y migración automática al arrancar):

1. En Coolify → **New Resource** → **Git Repository (Public/Private)** → selecciona el repositorio `dc-bellacita`.
2. **Build Pack:** elige **Docker Compose**.
3. En la configuración del servicio `app`, asigna el dominio:
   - `https://dcbellacita.dcasesoriaslatam.com:3000`
4. En **Environment Variables**, define:
   - `POSTGRES_USER=bellacita`
   - `POSTGRES_PASSWORD=<clave_fuerte>`
   - `POSTGRES_DB=bellacita`
   - `SESSION_SECRET=<clave_larga_aleatoria>`
   - `SEED_DEMO_DATA=true` *(siembra los 2 salones de ejemplo solo si la base de datos está vacía)*
   - `COOKIE_SECURE=true`
5. Haz clic en **Deploy**.

### Alternativa: Coolify con Dockerfile + PostgreSQL administrado de Coolify
1. Crea una base de datos **PostgreSQL** en Coolify y copia su `DATABASE_URL` interna.
2. Crea una aplicación desde GitHub con **Build Pack: Dockerfile**, puerto expuesto `3000`, dominio `https://dcbellacita.dcasesoriaslatam.com`, healthcheck `/api/health`.
3. Define `DATABASE_URL`, `SESSION_SECRET` y `SEED_DEMO_DATA=true`.

## Cuentas demo iniciales (si `SEED_DEMO_DATA=true`)

| Salón | Correo | Contraseña | Enlace de reservas |
| :--- | :--- | :--- | :--- |
| Aura Estética & Salón | `admin@auraestetica.com` | `demo1234` | `/reservar/aura-estetica` |
| Urbano Barber & Peluquería | `admin@urbanobarber.com` | `demo1234` | `/reservar/urbano-barberia` |
