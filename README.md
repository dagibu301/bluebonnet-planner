<div align="center">

<img src="src/app/icon.svg" width="72" alt="">

# Bluebonnet

**A calm planner where your habits grow into a landscape.**

[Open the app](https://bluebonnetplanner.netlify.app) &nbsp;|&nbsp; [Run it locally](#run-it-locally) &nbsp;|&nbsp; [Buy me a coffee](https://buymeacoffee.com/spritetowndev)

<img src="docs/images/home.webp" alt="The home screen split into sunrise, day, sunset and night, with six habits in bloom">

</div>

Each habit is a seed. Do it today and it blooms in the scenery, which follows the time of day. The rest of your
week lives there too, without accounts or setup.

- **Habits** for every day, chosen days or a number of times per week, with streaks
- **Calendar** by day, week or month, with drag and drop, repeating tasks and your Google Calendar events
- **Goals** measured in steps or numbers, some of which move on their own
- **Books** with a bookmark, and **notes** to get things off your mind
- **Yours:** what you write stays in your browser, and you can download a copy
- **English and Spanish**, on phones and computers

## Eight ways to see it

Choose one in Settings. Each has its own sunrise, day, sunset and night, and its own kind of habit.

<table>
  <tr>
    <td width="25%" align="center"><img src="public/art/soft-light/preview/day-640.webp" alt="Soft light"><br><b>Soft light</b><br>plants</td>
    <td width="25%" align="center"><img src="public/art/painted-meadow/preview/day-640.webp" alt="Painted meadow"><br><b>Painted meadow</b><br>plants</td>
    <td width="25%" align="center"><img src="public/art/grid-city/preview/sunset-640.webp" alt="Grid City"><br><b>Grid City</b><br>machines</td>
    <td width="25%" align="center"><img src="public/art/paper-valley/preview/day-640.webp" alt="Paper Valley"><br><b>Paper Valley</b><br>origami</td>
  </tr>
  <tr>
    <td width="25%" align="center"><img src="public/art/deep-reef/preview/day-640.webp" alt="Deep Reef"><br><b>Deep Reef</b><br>sea creatures</td>
    <td width="25%" align="center"><img src="public/art/little-cosmos/preview/night-640.webp" alt="Little Cosmos"><br><b>Little Cosmos</b><br>planets</td>
    <td width="25%" align="center"><img src="public/art/lantern-alley/preview/day-640.webp" alt="Lantern Alley"><br><b>Lantern Alley</b><br>little shops</td>
    <td width="25%" align="center"><img src="public/art/gion-street/preview/day-640.webp" alt="Gion Street"><br><b>Gion Street</b><br>Japanese wonders</td>
  </tr>
</table>

## A look inside

<table>
  <tr>
    <td width="50%"><img src="docs/images/calendar.webp" alt="Month calendar"></td>
    <td width="50%"><img src="docs/images/habits.webp" alt="Weekly habit table with streaks"></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/images/books.webp" alt="Books with a reading bookmark"></td>
    <td width="50%"><img src="docs/images/goals.webp" alt="Goals with their progress"></td>
  </tr>
</table>

## Run it locally

Requires Node 20.9 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. It works without any configuration.

| Command | What it does |
| --- | --- |
| `npm run build` | Production build |
| `npm test` | Logic and storage tests |
| `npm run lint` | Style and layer boundaries |
| `npm run typecheck` | Types |

### Optional settings

Copy `.env.example` to `.env.local`.

| Variable | What for |
| --- | --- |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | The **Connect Google Calendar** button |
| `NEXT_PUBLIC_GA_ID` | Usage statistics. Set it only on the published site |

## Google Calendar

The owner registers the app with Google once; after that, anyone connects with a button. The steps are in
[docs/google-calendar.md](docs/google-calendar.md).

## How it is built

Next.js 16, React 19, TypeScript and Tailwind 4. There is no database.

```
src/
  domain/          What a habit, a book or a goal is. Pure rules, no React
  application/     In-memory state and hooks. Only knows the contracts
  infrastructure/  Where data is stored, Google Calendar and analytics
  features/        Screens
  components/      Buttons, dialogs and toasts
  i18n/            Texts in English and Spanish
  app/             Routes
public/art/        Scenery and plants
```

Screens never touch `localStorage`: ESLint reports an error if they try.

| Guide | What is in it |
| --- | --- |
| [Storage](docs/storage.md) | Moving the data somewhere else |
| [Google Calendar](docs/google-calendar.md) | Registering the app and how the connection works |
| [Analytics](docs/analytics.md) | What is measured and how to read it |
| [Illustrations](docs/illustrations.md) | Changing or adding a style |

### Good to know

- Code, comments and docs are in English. The only Spanish is the translation in `src/i18n` and the old names
  in `src/domain/legacy.ts` and `src/infrastructure/local-storage/envelope.ts`, needed to open data saved by the
  first versions.
- If a text is missing in Spanish, TypeScript flags it.
- The app's name, the footer's name, the contact email and the Buy Me a Coffee address are in `src/app-info.ts`.
- The privacy policy and the terms are in `src/i18n/legal`. They describe what the code does, so update both languages
  and the date if that changes.

### The public pages

- Newcomers see the landing page at `/` (`/es` in Spanish); whoever already has a planner goes straight in. Its texts
  are in `src/i18n/landing` and its pictures in `public/landing`. The server draws it whole, so search engines and
  assistants can read it.
- Only the landing page, the privacy policy and the terms are listed (`src/app/robots.ts`, `src/app/sitemap.ts`).
- If the site moves to its own domain, change `SITE_URL` in `src/app-info.ts` and the redirect address in Google.
- In Europe, usage statistics are off until the person turns them on (`src/domain/usage.ts`).
- There are no accounts yet. Each visitor only sees the data in their own browser.

---

<div align="center">

© 2026 Sprite Town. All rights reserved.

</div>
