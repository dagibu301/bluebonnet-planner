# Google Calendar

People using the app only see the **Connect Google Calendar** button. For it to work, the owner registers
the app with Google **once**:

1. Create a project in the [Google Cloud console](https://console.cloud.google.com).
2. Enable the [Google Calendar API](https://console.cloud.google.com/apis/library/calendar-json.googleapis.com).
3. In **Google Auth Platform**, set up the app with the **External** user type. Don't choose **Personal**: it only
   lets in the account that created the project and can't be changed later.
4. In **Audience > Test users**, add the accounts that will try it.
5. In **Clients**, create one of type **Web application** with these **Authorized redirect URIs**:
   - `http://localhost:3000/api/google/callback`
   - `https://YOUR-SITE/api/google/callback`
6. Locally, copy `.env.example` to `.env.local`, paste the Client ID and the Client secret there, and restart
   `npm run dev`. On the published site, put the same two values in the host's environment variables and deploy
   again. They never go in the code.

## Testing and publishing

While the app is in **Testing**, only the listed accounts can connect, and each connection expires after 7 days.

**Publish app** removes both limits. If the button is disabled, complete the **Branding** page with the home page,
`/privacy` and `/terms`. Until Google verifies the app, people see a warning they can continue past, and the limit
is 100 users.

## How it works

- The app only asks for read permission. **Add to Google Calendar** opens Google with the task filled in, and the
  person saves it there (`src/infrastructure/google-calendar/new-event.ts`). It works without connecting.
- A task and its copy in Google are drawn once if the title, day, time and length match (`joinEntries` in
  `src/domain/external-calendar.ts`).
- The grant is stored encrypted in a cookie that only the server can read. There is no database.
- If you change the Client secret, everyone has to connect again.
- Events are not stored in the browser or in backups.
- While the app is visible, it updates every 2 minutes (`SYNC_EVERY` in `src/application/external-calendar-store.ts`).
