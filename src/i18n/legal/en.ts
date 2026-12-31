import { APP_NAME, CONTACT_EMAIL, MAKER } from "@/app-info";
import type { LegalTexts } from "./types";

/** They describe what the code really does. If that changes, change them, es.ts and the dates. */
export const en: LegalTexts = {
  back: `Back to ${APP_NAME}`,
  otherLanguage: "Leer en español",
  privacy: {
    title: "Privacy Policy",
    updated: "Last updated: December 31, 2026",
    intro: `${APP_NAME} is a personal planner made by ${MAKER}. This page explains what information it uses, where it is kept and what you can do about it.`,
    sections: [
      {
        title: "In short",
        body: [
          [
            "What you write in the planner stays in your browser.",
            "There are no accounts, and we don't have a database with your information.",
            "Connecting Google Calendar is optional, and the app can only read it.",
            "Usage statistics never include what you write, and you can turn them off.",
            "We don't sell your information or show ads.",
          ],
        ],
      },
      {
        title: "What you write",
        body: [
          "Your name, habits, tasks, goals, books, notes and settings are saved in your browser's storage, on your device. They are not sent to us, so we can't see them or recover them.",
          "If you choose “Add to Google Calendar” on a task, your browser opens Google with the details of that task so you can save it there.",
          "Clearing your browser's data deletes them. In Settings you can download a copy, restore it, or delete everything.",
        ],
      },
      {
        title: "Google Calendar",
        body: [
          "If you choose to connect Google Calendar, the app asks Google for permission to read:",
          [
            "The list of your calendars, with their names and colors.",
            "Their events: title, date, time, place, link and whether you declined them.",
          ],
          `We use this only to show your events inside your planner. ${APP_NAME} can't create, change or delete anything in your Google Calendar.`,
          "Our server asks Google for the events and passes them to your browser. It doesn't save them. Which calendars you choose to show is saved in your browser.",
          "The permission Google gives us is kept encrypted in a cookie in your browser that only our server can read. It lasts up to 400 days since you last used it. Our server also keeps a temporary pass in memory for about an hour at most.",
          "We don't share your Google information with anyone, use it for ads, sell it or use it to train artificial intelligence models, and nobody reads it.",
          "You can disconnect at any time in Settings. That deletes the cookie and asks Google to cancel the permission. You can also remove it from your Google account: https://myaccount.google.com/connections",
          `${APP_NAME}'s use and transfer of information received from Google APIs adheres to the Google API Services User Data Policy, including the Limited Use requirements: https://developers.google.com/terms/api-services-user-data-policy`,
        ],
      },
      {
        title: "Usage statistics",
        body: [
          "We use Google Analytics to understand how the app is used. It receives:",
          [
            "Which pages you visit and which buttons you use.",
            "The illustration style, scenery and language you choose.",
            "What kind of thing you create or complete, such as a habit or a book, but not its name.",
            "Whether connecting Google Calendar worked.",
            "Technical details such as your type of device, browser and approximate location.",
          ],
          "It uses cookies to tell one visit from another. It never receives your name, what you write or your calendar events, and its advertising features are off.",
          "In Europe it stays off until you turn it on.",
          "You can turn it on or off in Settings, under “Your data”. Turning it off also deletes its cookies. More about how Google uses this information: https://policies.google.com/technologies/partner-sites",
        ],
      },
      {
        title: "Other services",
        body: [
          "The site is hosted by Netlify. Like any host, it processes technical information such as your IP address to deliver the pages and keep them secure: https://www.netlify.com/privacy/",
          "The “Buy me a coffee” links open another site, with its own privacy policy. We only receive what you decide to share there.",
        ],
      },
      { title: "Children", body: [`${APP_NAME} is not directed at children under 13, and we don't knowingly collect their information.`] },
      {
        title: "Changes",
        body: [
          "If this policy changes, we will update this page and its date. Before using your Google information in a different way, we will tell you and ask for your permission.",
        ],
      },
      { title: "Contact", body: [`Questions or requests about your privacy: ${CONTACT_EMAIL}`] },
    ],
  },
  terms: {
    title: "Terms of Service",
    updated: "Last updated: December 31, 2026",
    intro: `These are the terms for using ${APP_NAME}, a personal planner made by ${MAKER}. By using it, you accept them.`,
    sections: [
      {
        title: "Using the app",
        body: [
          `You can use ${APP_NAME} for free for your personal planning. Please don't use it to break the law, try to get into other people's information, or interfere with how it works.`,
        ],
      },
      {
        title: "Your information",
        body: [
          "What you write is yours. It is saved only in your browser, so keeping it safe is up to you: download a copy now and then. If you clear your browser's data or lose your device, we can't recover it.",
          "The Privacy Policy explains what information the app uses.",
        ],
      },
      {
        title: "Google Calendar",
        body: [
          "Connecting Google Calendar is optional. Your use of Google is subject to Google's own terms. The events you see may take a few minutes to update, so check Google Calendar for anything important.",
        ],
      },
      {
        title: "Tips",
        body: [
          "Tips through Buy Me a Coffee are voluntary. They don't unlock anything or change how the app works for you. Payments are handled by Buy Me a Coffee under its own terms.",
        ],
      },
      {
        title: "Who owns what",
        body: [
          `The app, its name, its design and its illustrations belong to ${MAKER}. Please don't copy or sell them without permission. Some parts, such as fonts, belong to others and are used under their licenses.`,
        ],
      },
      {
        title: "No guarantees",
        body: [
          `${APP_NAME} is offered as it is. We take care of it, but we can't promise that it will always be available, free of errors or right for every purpose. Don't rely on it as the only reminder for something important, such as medicine or an emergency.`,
          `To the extent the law allows, ${MAKER} is not responsible for losses that come from using the app or not being able to use it, including lost information. Nothing here limits rights that the law doesn't allow to be limited.`,
        ],
      },
      {
        title: "Changes",
        body: [
          "We may change or stop offering the app, or update these terms. When the terms change, we will update this page and its date. If you keep using the app, the new terms apply.",
        ],
      },
      { title: "Contact", body: [`Questions about these terms: ${CONTACT_EMAIL}`] },
    ],
  },
};
