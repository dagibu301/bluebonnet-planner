import type { ExternalCalendarSource } from "@/domain/external-calendar";
import { googleCalendar } from "./google-calendar/client";

/** El único lugar que decide de dónde vienen los eventos de afuera. */
export const externalCalendar: ExternalCalendarSource = googleCalendar;
