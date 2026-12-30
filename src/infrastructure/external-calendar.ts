import type { ExternalCalendarSource } from "@/domain/external-calendar";
import { googleCalendar } from "./google-calendar/client";

/** The only place that decides where external events come from. */
export const externalCalendar: ExternalCalendarSource = googleCalendar;
