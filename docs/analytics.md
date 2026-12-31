# Analytics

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

## What is measured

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

## Asking questions from Claude

Google's official [Analytics MCP server](https://github.com/googleanalytics/google-analytics-mcp) can run reports
and, with write access, create the custom dimensions. Its README has the current setup steps.
