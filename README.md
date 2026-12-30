# Bluebonnet

Planeador personal: hábitos, calendario, metas, libros y notas sobre un paisaje que cambia con la hora.
Next.js 16, React 19, TypeScript y Tailwind 4. Sin backend: los datos se guardan en el navegador.
En inglés por defecto; el español se elige en Settings.

## Usarlo

Necesita Node 20.9 o más nuevo.

```bash
npm install
npm run dev
```

Abre http://localhost:3000.

| Comando | Qué hace |
| --- | --- |
| `npm run build` | Versión de producción |
| `npm test` | Pruebas de lógica y guardado |
| `npm run lint` | Estilo y límites entre capas |
| `npm run typecheck` | Tipos |

## Cómo está organizado

```
src/
  domain/          Qué es un hábito, un libro, una meta. Reglas puras, sin React.
    ports.ts       Contratos de guardado (Repository, PlannerRepositories)
  application/     Estado en memoria y hooks. Solo conoce los contratos.
  infrastructure/  Dónde se guardan los datos de verdad.
    repositories.ts   <- el único lugar que elige
    local-storage/    Lo que se usa hoy
    memory/           Para pruebas o una demo
    external-calendar.ts  <- de dónde vienen los eventos de afuera
    google-calendar/  Google: client.ts en el navegador, server/ en el servidor
  features/        Pantallas: home, calendar, habits, goals, books, notes, settings, scene
  components/      Botones, diálogos y avisos
  i18n/            Textos en inglés (en.ts) y español (es.ts)
  app/             Rutas
public/art/        Paisajes y plantas
```

Las pantallas nunca tocan `localStorage`: ESLint marca error si lo intentan.

## Cambiar dónde se guardan los datos

1. Crea una carpeta en `src/infrastructure/`, por ejemplo `supabase/`.
2. Implementa ahí `PlannerRepositories` (está en `src/domain/ports.ts`).
3. Devuélvela en `src/infrastructure/repositories.ts`.
4. Pásala por `testRepositoryContract` para confirmar que cumple lo mismo que las demás.

Para llevar los datos actuales: descarga una copia en Settings antes del cambio y restáurala después.

Si algún día cambia la forma de los datos guardados, sube `SCHEMA_VERSION` y agrega el paso en
`src/infrastructure/local-storage/envelope.ts`.

## Google Calendar

Quien usa la app solo ve el botón **Connect Google Calendar**. Para que funcione, el dueño registra la
app en Google **una sola vez**:

1. Entra a https://console.cloud.google.com con la cuenta de Google cuyo calendario quieres ver y crea un proyecto.
2. En **APIs & Services > Library**, busca **Google Calendar API** y actívala.
3. En **Google Auth Platform**, configura la app con el tipo de usuario **External** y después pulsa
   **Publish app**. En modo Testing la conexión vence cada 7 días. No elijas **Personal**: solo deja
   entrar a la cuenta que creó el proyecto y no se puede cambiar después.
4. En **Clients**, crea uno de tipo **Web application** y agrega esta dirección en **Authorized redirect URIs**:
   `http://localhost:3000/api/google/callback`
   Al publicar la app, agrega también la del sitio: `https://TU-SITIO/api/google/callback`
5. Copia el Client ID y el Client secret en `.env.local` (la plantilla es `.env.example`) y reinicia `npm run dev`.

En el sitio publicado, los mismos dos valores van en las variables de entorno del servicio (Netlify,
Vercel…), nunca en el código.

Al conectar, Google avisa que la app no está verificada; se puede continuar. Sin verificación el tope
es de 100 usuarios. Para abrirla a cualquiera hay que pedir la verificación de Google.

- La app pide permiso solo de lectura.
- El permiso se guarda cifrado en una cookie que solo lee el servidor. No hay base de datos.
- Si cambias el Client secret, hay que conectar de nuevo.
- Los eventos no se guardan en el navegador ni en la copia de seguridad.
- Con la app a la vista, se actualiza cada 2 minutos (`SYNC_EVERY` en `src/application/external-calendar-store.ts`).

## Textos y nombre

- Los textos están en `src/i18n/en.ts` y `src/i18n/es.ts`. Si falta uno en español, TypeScript lo marca.
- El nombre de la app está solo en `src/app-info.ts`.

## Ilustraciones

- `public/art/<momento>-1600.webp` y `-2400.webp`: el paisaje sin flores al amanecer, de día, al atardecer y de noche.
- `public/art/bloom/<momento>-<especie>-*.webp`: las flores de cada especie, transparentes. Se abren sobre el paisaje al cumplir un hábito.
- `public/art/plants/<especie>-<0..3>.webp`: brote, planta joven, botón y flor.

Para cambiar una, reemplaza el archivo con el mismo nombre y las mismas proporciones.

## Abrirlo al público

- Quita `robots` de `src/app/layout.tsx`: hoy pide a los buscadores que no lo muestren.
- Hoy no hay cuentas. Cada visitante vería solo los datos de su propio navegador.
