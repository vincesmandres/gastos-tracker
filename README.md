# Gastos — Control de gastos

App web + PWA para registrar gastos **diarios, semanales y mensuales**, con
importación automática de **notificaciones bancarias desde Gmail**. Minimalista,
instalable en el teléfono y **sin base de datos**: tus datos viven en tu propio
dispositivo (IndexedDB) y puedes respaldarlos en JSON/CSV.

## Stack

- **React + Vite + TypeScript**
- **PWA** (`vite-plugin-pwa`) — instalable y offline
- **Tailwind CSS + componentes estilo shadcn/ui**
- **Recharts** — gráficas por categoría y tendencia
- **Dexie.js (IndexedDB)** — almacenamiento local, sin servidor de BD
- **Funciones serverless en Vercel + Gmail API** — leer correos del banco sin guardar estado

## Desarrollo

```bash
npm install
npm run dev        # solo frontend (sin funciones de Gmail)
```

Para probar también las funciones serverless de Gmail localmente:

```bash
npm i -g vercel
vercel dev         # sirve el frontend y /api en http://localhost:3000
```

Scripts:

- `npm run build` — typecheck + build de producción
- `npm run typecheck` — TypeScript del frontend y de `api/`
- `npm run lint` — oxlint

## Conexión con Gmail (opcional)

1. En [Google Cloud Console](https://console.cloud.google.com): crea un proyecto,
   habilita la **Gmail API** y crea credenciales **OAuth client ID → Web application**.
2. En *Authorized redirect URIs* agrega:
   - `http://localhost:3000/api/gmail/callback` (desarrollo)
   - `https://TU-DOMINIO.vercel.app/api/gmail/callback` (producción)
3. Copia `.env.example` a `.env` y completa `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET`
   (en Vercel, agrégalas como *Environment Variables*).
4. En la app: **Ajustes → Conectar Gmail**, autoriza y luego **Sincronizar**.
   Ajusta el *filtro de búsqueda* para apuntar al remitente de tu banco, por ejemplo:
   `from:notificaciones@tubanco.com newer_than:30d`.

El token de acceso se guarda solo en tu dispositivo (IndexedDB); el servidor no
persiste nada.

## Despliegue

Conecta el repo a **Vercel** e importa el proyecto (framework Vite detectado
automáticamente). Define las variables `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`.

## Privacidad

Todos los gastos se guardan localmente en tu navegador/teléfono. Usa
**Ajustes → Respaldos** para exportar/importar tus datos (JSON o CSV).
