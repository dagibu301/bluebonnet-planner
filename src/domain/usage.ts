/** Places in Europe whose time zone doesn't start with "Europe/". */
const ALSO_EUROPE = ["Atlantic/Canary", "Atlantic/Madeira", "Atlantic/Azores", "Atlantic/Reykjavik", "Atlantic/Faroe", "Asia/Nicosia", "Asia/Famagusta"];

/** Whether usage statistics are sent. Until the person decides, yes, except in Europe, where the law asks for permission first. */
export const sharesUsage = (choice: boolean | null, timeZone: string) =>
  choice ?? !(timeZone.startsWith("Europe/") || ALSO_EUROPE.includes(timeZone));
