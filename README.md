# Bluebonnet

Personal planner: habits, calendar, goals, books and notes over scenery that changes with the time of day.
Next.js 16, React 19, TypeScript and Tailwind 4. No backend: the data is stored in the browser.
English by default; Spanish can be chosen in Settings.

## Running it

Requires Node 20.9 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

| Command | What it does |
| --- | --- |
| `npm run build` | Production build |
| `npm test` | Logic and storage tests |
| `npm run lint` | Style and layer boundaries |
| `npm run typecheck` | Types |

## How it is organized

```
src/
  domain/          What a habit, a book or a goal is. Pure rules, no React.
    ports.ts       Storage contracts (Repository, PlannerRepositories)
    legacy.ts      Names used by version 1 of the data
  application/     In-memory state and hooks. Only knows the contracts.
  infrastructure/  Where the data is actually stored.
    repositories.ts   <- the only place that chooses
    local-storage/    What is used today
    memory/           For tests or a demo
    external-calendar.ts  <- where external events come from
    analytics.ts      <- where usage statistics go
    google-analytics/ Google Analytics 4
    google-calendar/  Google: client.ts in the browser, server/ on the server
  features/        Screens: home, calendar, habits, goals, books, notes, settings, scene
  components/      Buttons, dialogs and toasts
  i18n/            Texts in English (en.ts) and Spanish (es.ts)
  app/             Routes
public/art/        Scenery and plants
```

Screens never touch `localStorage`: ESLint reports an error if they try.

Code, comments and docs are in English. The only Spanish is the translation in `src/i18n/es.ts` and the
old names listed in `src/domain/legacy.ts` and `src/infrastructure/local-storage/envelope.ts`, which are
needed to open data saved by the first versions.

## Changing where the data is stored

1. Create a folder in `src/infrastructure/`, for example `supabase/`.
2. Implement `PlannerRepositories` there (it is in `src/domain/ports.ts`).
3. Return it in `src/infrastructure/repositories.ts`.
4. Run it through `testRepositoryContract` to confirm it behaves like the others.

To bring the current data along: download a copy in Settings before the change and restore it afterwards.

If the shape of the stored data ever changes, bump `SCHEMA_VERSION` and add the step in
`src/infrastructure/local-storage/envelope.ts`. Backups have their own version in `src/application/backup.ts`.

## Google Calendar

People using the app only see the **Connect Google Calendar** button. For it to work, the owner registers
the app with Google **once**:

1. Go to https://console.cloud.google.com and create a project.
2. In **APIs & Services > Library**, find **Google Calendar API** and enable it.
3. In **Google Auth Platform**, set up the app with the **External** user type, then click **Publish app**.
   In Testing mode the connection expires every 7 days. Don't choose **Personal**: it only lets in the
   account that created the project and can't be changed later.
4. In **Clients**, create one of type **Web application** and add this address under **Authorized redirect URIs**:
   `http://localhost:3000/api/google/callback`
   Once the app is published, also add the site's: `https://YOUR-SITE/api/google/callback`
5. Copy the Client ID and Client secret into `.env.local` (the template is `.env.example`) and restart `npm run dev`.

On the published site, the same two values go in the host's environment variables (Netlify, Vercel…),
never in the code.

When connecting, Google warns that the app isn't verified; people can continue anyway. Without verification
the limit is 100 users. Opening it to everyone requires Google's verification.

- The app only asks for read permission.
- The grant is stored encrypted in a cookie that only the server can read. There is no database.
- If you change the Client secret, everyone has to connect again.
- Events are not stored in the browser or in backups.
- While the app is visible, it updates every 2 minutes (`SYNC_EVERY` in `src/application/external-calendar-store.ts`).

## Analytics

Usage is measured with Google Analytics 4, only if `NEXT_PUBLIC_GA_ID` exists when building.

1. In https://analytics.google.com create a property and a **Web** data stream with the site's address.
2. In that stream, turn **Enhanced measurement off**. The app reports page changes itself; with it on they count
   twice, and the address of every outside link (Google Calendar events included) would be sent.
3. Put the measurement ID (`G-XXXXXXXXXX`) in the host's environment variables as `NEXT_PUBLIC_GA_ID` and deploy again.
4. In **Admin > Custom definitions**, register these dimensions. Without this, the events are counted but their
   details don't show in reports. They only apply from that moment on.

| Scope | Names |
| --- | --- |
| Event | `button`, `style`, `scene`, `item`, `result` |
| User | `art_style`, `app_language` |

What is measured:

| Question | Where to look |
| --- | --- |
| How many people use each illustration style? | Active users by `art_style` |
| Which styles do people try, and which do they keep? | `style_previewed` and `style_chosen` by `style` |
| Which buttons get clicked? | `button_click` by `button` |
| What do people create and finish? | `item_created` and `item_completed` by `item` |
| Which scenery do people choose? | `scene_chosen` by `scene` |
| Does connecting Google work? | `google_connect_result` by `result` |
| Which pages are visited? | `page_view` by page path |

To measure another button, add `data-track="a_fixed_name"` to it. For anything else, add the event to
`src/domain/analytics.ts` and call `useAnalytics().track`. Never send what a person wrote, not even a button's
visible label: many contain the name of a habit or a book.

Everyone can turn it off in **Settings > Your data**; the choice also deletes the Analytics cookies. Advertising
features are off. Another service can be used by changing `src/infrastructure/analytics.ts`.

### Asking questions from Claude

Google's official [Analytics MCP server](https://github.com/googleanalytics/google-analytics-mcp) can run reports
and, with write access, create the custom dimensions. Its README has the current setup steps.

## Texts and name

- Texts are in `src/i18n/en.ts` and `src/i18n/es.ts`. If one is missing in Spanish, TypeScript flags it.
- The app's name is only in `src/app-info.ts`.

## Tips

The coffee cup in the header and the footer opens the Buy Me a Coffee page. The address and the name in the footer
are in `src/app-info.ts`. It is only a link: nothing in the app depends on it.

## Illustrations

Styles are chosen in Settings. In some of them habits aren't plants. Each folder in `public/art` has the same files:

| Style | Folder | Habits are |
| --- | --- | --- |
| Soft light (default) | `soft-light` | plants |
| Painted meadow | `painted-meadow` | plants |
| Grid City | `grid-city` | machines |
| Paper Valley | `paper-valley` | origami figures |
| Deep Reef | `deep-reef` | sea creatures |
| Little Cosmos | `little-cosmos` | planets |
| Lantern Alley | `lantern-alley` | little shops |
| Gion Street | `gion-street` | small Japanese wonders |

- `<scene>-<width>.webp`: the scenery without flowers at sunrise, day, sunset and night.
- `bloom/<scene>-<species>-<width>.webp`: each species' flowers, transparent. They open over the scenery when a habit is done.
- `plants/<species>-<0..3>.webp`: sprout, young plant, bud and bloom.
- `preview/<scene>-<width>.webp`: the pictures shown in Settings, in full bloom and with no text.
- `edge.svg`: the shape that joins the meadow to the page.

To change one, replace the file keeping the same name and proportions. To add a style, add its name to
`ART_STYLES` in `src/domain/entities.ts`, its folder and widths to `src/features/scene/art.ts`, and its
name to both languages. Optionally, it can have its own colors, corners and title font in a file in
`src/app/styles`, and its own words in `src/i18n/style-words.ts`.

## Opening it to the public

- Remove `robots` from `src/app/layout.tsx`: today it asks search engines not to list the app.
- If it is offered in Europe, ask for consent before measuring: today statistics are on until someone turns them off
  (`shareUsage` in `src/domain/entities.ts`).
- There are no accounts yet. Each visitor only sees the data in their own browser.
