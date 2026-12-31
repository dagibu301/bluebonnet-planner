import { SITE_NAME } from "@/app-info";
import type { LandingTexts } from "./types";

/** What newcomers, search engines and assistants read. It has to stay true: if a feature changes, change it here and in es.ts. */
export const en: LandingTexts = {
  metaTitle: `${SITE_NAME}: a free planner where habits grow into a landscape`,
  metaDescription:
    "A free online planner with habits, calendar, goals and books inside illustrated worlds that change with the time of day. No account, and it can show your Google Calendar.",
  title: "A calm planner where your habits grow into a landscape",
  subtitle: "Habits, calendar, goals and books in one place. Free, with no account.",
  start: "Start here",
  nav: { styles: "Styles", questions: "Questions", otherLanguage: "Español" },
  haveCopy: "I already have a copy to restore",
  inside: {
    title: "A look inside",
    text: "Each habit is a seed. Do it today and it blooms in the scenery. The rest of your week lives there too.",
    calendar: {
      title: "A calendar you can move around",
      text: "Drag tasks between days and hours, repeat them, and see your Google Calendar events next to them.",
      alt: "Month calendar with colored tasks and a tray for tasks without a date",
    },
    habits: {
      title: "Habits without guilt",
      text: "Every day, only some days, or a number of times per week. Resting on purpose doesn’t break your streak.",
      alt: "Table of the week with six habits, the days they were done and their streaks",
    },
    more: [
      { title: "Goals", text: "Measure them in steps or numbers. Some move on their own with your habits and the books you finish." },
      { title: "Books", text: "Keep a bookmark in what you’re reading and a shelf for what comes next." },
      { title: "Notes", text: "Write something down before you forget it, and pin what matters." },
      { title: "Today", text: "Your tasks, events and habits for the day, over the scenery." },
    ],
  },
  styles: {
    title: "Eight ways to see it",
    text: "Each one has its own sunrise, day, sunset and night, and they follow your clock.",
  },
  questions: {
    title: "Questions",
    items: [
      { question: "Is it free?", answer: "Yes, all of it. If you enjoy it, you can leave a tip, but nothing depends on that." },
      { question: "Do I need an account?", answer: "No. Pick a few habits and start. There is nothing to sign up for." },
      {
        question: "Where is my information kept?",
        answer: "In your browser, on your device. What you write isn’t sent to us. That also means clearing the browser’s data deletes it, so you can download a copy whenever you want.",
      },
      {
        question: "Does it work with Google Calendar?",
        answer: "Yes. You can connect it to see your events next to your tasks, and send a task to Google Calendar with one button. The app can’t change or delete anything there.",
      },
      {
        question: "Can I use it on my phone?",
        answer: "Yes, in the browser, with the same features. Each device keeps its own data; to move it, download a copy on one and restore it on the other.",
      },
      { question: "What languages is it in?", answer: "English and Spanish. You can switch at any time in Settings." },
    ],
  },
  ready: { title: "Your garden is empty for now", action: "Plant your first habit" },
};
